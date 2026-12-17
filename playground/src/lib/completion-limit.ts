import { OPENROUTER_BASE_URL } from "../../../src/llm";

const CHAT_COMPLETIONS_URL = OPENROUTER_BASE_URL + "/chat/completions";

// Memoraft currently omits the output limit on extraction, classification
// and summaries.
export function limitCompletions(transport: typeof fetch, limit: number) {
  return new Proxy(transport, {
    apply(target, receiver, args: Parameters<typeof fetch>) {
      const [url, init] = args;
      if (
        String(url) === CHAT_COMPLETIONS_URL &&
        typeof init?.body === "string"
      ) {
        const body = JSON.parse(init.body);
        if (body.max_tokens == null && body.max_completion_tokens == null) {
          body.max_tokens = limit;
          args[1] = { ...init, body: JSON.stringify(body) };
        }
      }
      return Reflect.apply(target, receiver, args);
    },
  });
}
