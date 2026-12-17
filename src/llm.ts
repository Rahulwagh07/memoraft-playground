import "dotenv/config";
import OpenAI from "openai";
import type { LlmProvider, MemoraftOptions } from "./types.js";

export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
export const OPENROUTER_HEADERS = {
  "HTTP-Referer": "https://github.com/rahulwagh07/memoraft",
  "X-Title": "Memoraft",
} as const;
export const DEFAULT_MODELS: Record<LlmProvider, string> = {
  openai: "gpt-4o-mini",
  openrouter: "openai/gpt-4o-mini",
};
export const DEFAULT_EMBEDDING_MODEL = "text-embedding-3-small";

export class LlmClient {
  private readonly provider: LlmProvider;
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private readonly embeddingModel: string;
  private client: OpenAI | undefined;

  constructor(options: MemoraftOptions) {
    this.provider =
      options.provider ??
      (process.env.LLM_PROVIDER === "openrouter" ||
      (!process.env.LLM_PROVIDER && process.env.OPENROUTER_API_KEY)
        ? "openrouter"
        : "openai");
    this.apiKey =
      options.apiKey ??
      options.openaiApiKey ??
      (this.provider === "openrouter"
        ? (options.openrouterApiKey ?? process.env.OPENROUTER_API_KEY)
        : process.env.OPENAI_API_KEY);
    this.model =
      options.model ?? process.env.LLM_MODEL ?? DEFAULT_MODELS[this.provider];
    this.embeddingModel =
      options.embeddingModel ??
      process.env.EMBEDDING_MODEL ??
      DEFAULT_EMBEDDING_MODEL;
  }

  async embed(text: string): Promise<number[]> {
    const model =
      this.provider === "openrouter" &&
      !this.embeddingModel.startsWith("openai/")
        ? `openai/${this.embeddingModel}`
        : this.embeddingModel;
    const response = await this.getClient().embeddings.create({
      model,
      input: text,
    });
    const embedding = response.data[0]?.embedding;
    if (!embedding?.length)
      throw new Error(
        `Embedding request returned no vector for model ${model}`,
      );
    return embedding;
  }

  async complete(
    system: string,
    user: string,
    temperature = 0,
  ): Promise<string> {
    const response = await this.getClient().chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature,
    });
    return response.choices[0]?.message.content ?? "";
  }

  private getClient(): OpenAI {
    if (!this.apiKey) {
      const envName =
        this.provider === "openrouter"
          ? "OPENROUTER_API_KEY"
          : "OPENAI_API_KEY";
      throw new Error(`${envName} is required`);
    }
    this.client ??= new OpenAI({
      apiKey: this.apiKey,
      ...(this.provider === "openrouter"
        ? {
            baseURL: OPENROUTER_BASE_URL,
            defaultHeaders: { ...OPENROUTER_HEADERS },
          }
        : {}),
    });
    return this.client;
  }
}
