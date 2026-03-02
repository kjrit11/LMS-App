import { useState, useCallback, useRef } from "react";

interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

interface ClaudeOptions {
  system?: string;
  history?: ClaudeMessage[];
  model?: string;
  maxTokens?: number;
}

interface UseClaudeReturn {
  sendMessage: (message: string, options?: ClaudeOptions) => Promise<string>;
  streamMessage: (
    message: string,
    onChunk: (text: string) => void,
    options?: ClaudeOptions
  ) => Promise<string>;
  response: string;
  isLoading: boolean;
  error: string | null;
}

function buildMessages(
  message: string,
  history?: ClaudeMessage[]
): ClaudeMessage[] {
  const messages: ClaudeMessage[] = history ? [...history] : [];
  messages.push({ role: "user", content: message });
  return messages;
}

export function useClaude(): UseClaudeReturn {
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (message: string, options?: ClaudeOptions): Promise<string> => {
      setIsLoading(true);
      setError(null);
      setResponse("");

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: buildMessages(message, options?.history),
            system: options?.system,
            model: options?.model,
            max_tokens: options?.maxTokens,
            stream: false,
          }),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => null);
          const errMsg =
            errBody?.error || `API error: ${res.status} ${res.statusText}`;
          setError(errMsg);
          throw new Error(errMsg);
        }

        const data = await res.json();
        const text = data.content
          ?.filter(
            (block: { type: string; text?: string }) => block.type === "text"
          )
          .map((block: { text: string }) => block.text)
          .join("") ?? "";

        setResponse(text);
        return text;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const streamMessage = useCallback(
    async (
      message: string,
      onChunk: (text: string) => void,
      options?: ClaudeOptions
    ): Promise<string> => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setResponse("");

      let accumulated = "";

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: buildMessages(message, options?.history),
            system: options?.system,
            model: options?.model,
            max_tokens: options?.maxTokens,
            stream: true,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => null);
          const errMsg =
            errBody?.error || `API error: ${res.status} ${res.statusText}`;
          setError(errMsg);
          throw new Error(errMsg);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6).trim();
            if (payload === "[DONE]") continue;

            try {
              const event = JSON.parse(payload);
              if (
                event.type === "content_block_delta" &&
                event.delta?.type === "text_delta"
              ) {
                accumulated += event.delta.text;
                setResponse(accumulated);
                onChunk(accumulated);
              }
            } catch {
              // Skip malformed SSE lines
            }
          }
        }

        return accumulated;
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          return accumulated;
        }
        const msg = err instanceof Error ? err.message : "Unknown error";
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    []
  );

  return { sendMessage, streamMessage, response, isLoading, error };
}
