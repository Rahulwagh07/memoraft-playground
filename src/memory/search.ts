import type { SqliteDatabase } from '../storage/sqlite.js'
import { LlmClient } from '../llm.js'
import type { MemoryRecord, SearchResponse, SearchResult } from '../types.js'
import { cosineSimilarity, getConnections, parseEmbedding } from './utils.js'

const MS_PER_DAY = 86_400_000
const EPISODIC_DECAY_PER_DAY = 0.05
const MAX_CONNECTED_RESULTS = 3
const CONNECTIONS_PER_RESULT = 2

export async function searchMemories(
  db: SqliteDatabase,
  llm: LlmClient,
  query: string,
  conversationId: string,
  limit: number,
  includeConnections: boolean
): Promise<SearchResponse> {
  const queryEmbedding = await llm.embed(query)
  const rows = db
    .prepare(
      `
    SELECT id, conversation_id, memory_text, embedding, is_episodic, occurred_at,
           importance, is_active, memory_metadata
    FROM memories WHERE conversation_id = ? AND is_active = 1
  `
    )
    .all(conversationId) as MemoryRecord[]
  const now = Date.now()
  const scored = rows
    .map(row => {
      const similarity = cosineSimilarity(
        queryEmbedding,
        parseEmbedding(row.embedding)
      )
      const ageDays = row.occurred_at
        ? Math.max(0, (now - Date.parse(row.occurred_at)) / MS_PER_DAY)
        : 0
      const recency = row.is_episodic
        ? Math.exp(-EPISODIC_DECAY_PER_DAY * ageDays)
        : 1
      return { row, score: similarity * (row.importance || 0.5) * recency }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(0, limit))

  const results: SearchResult[] = scored.map(({ row, score }) => ({
    memory_id: row.id,
    memory: row.memory_text,
    type: row.is_episodic ? 'bubble' : 'semantic',
    occurred_at: row.occurred_at,
    score: Number(score.toFixed(4)),
    connections: getConnections(row.memory_metadata),
  }))

  if (includeConnections) {
    const resultIds = new Set(results.map(result => result.memory_id))
    const connectedIds = scored
      .flatMap(({ row }) =>
        getConnections(row.memory_metadata).slice(0, CONNECTIONS_PER_RESULT)
      )
      .filter(memoryId => !resultIds.has(memoryId))
    for (const memoryId of connectedIds) {
      if (
        results.filter(result => result.type === 'connected').length >=
        MAX_CONNECTED_RESULTS
      )
        break
      const row = db
        .prepare(
          `
        SELECT id, conversation_id, memory_text, embedding, is_episodic, occurred_at,
               importance, is_active, memory_metadata
        FROM memories WHERE id = ? AND conversation_id = ? AND is_active = 1
      `
        )
        .get(memoryId, conversationId) as MemoryRecord | undefined
      if (row && !resultIds.has(row.id)) {
        results.push({
          memory_id: row.id,
          memory: row.memory_text,
          type: 'connected',
          occurred_at: row.occurred_at,
          score: 0,
          connections: [],
        })
        resultIds.add(row.id)
      }
    }
  }

  return { query, total: results.length, results }
}
