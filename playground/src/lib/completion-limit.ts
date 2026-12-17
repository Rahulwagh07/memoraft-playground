// Memoraft currently omits the output limit on extraction, classification
// and summaries. OpenRouter reserves the model maximum when it is absent.
export function limitCompletions(transport: typeof fetch, limit: number) {
  return new Proxy(transport, {
    apply(target, receiver, args: Parameters<typeof fetch>) {
      const [url, init] = args;
      if (
        String(url) === "https://openrouter.ai/api/v1/chat/completions" &&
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
