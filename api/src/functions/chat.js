const { app } = require("@azure/functions");

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = "claude-sonnet-4-20250514";
const DEFAULT_MAX_TOKENS = 4096;

app.http("chat", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "chat",
  handler: async (request, context) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return {
        status: 500,
        jsonBody: { error: "ANTHROPIC_API_KEY is not configured" },
      };
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return {
        status: 400,
        jsonBody: { error: "Invalid JSON in request body" },
      };
    }

    const { messages, model, system, stream, max_tokens } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return {
        status: 400,
        jsonBody: { error: "messages array is required and must not be empty" },
      };
    }

    const anthropicBody = {
      model: model || DEFAULT_MODEL,
      max_tokens: max_tokens || DEFAULT_MAX_TOKENS,
      messages,
    };

    if (system) {
      anthropicBody.system = system;
    }

    if (stream) {
      anthropicBody.stream = true;
    }

    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(anthropicBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        context.log(`Anthropic API error: ${response.status} ${errorText}`);
        return {
          status: response.status,
          jsonBody: {
            error: "Anthropic API error",
            details: errorText,
          },
        };
      }

      if (stream) {
        return {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
          body: response.body,
        };
      }

      const data = await response.json();
      return {
        status: 200,
        jsonBody: data,
      };
    } catch (err) {
      context.log(`Proxy error: ${err.message}`);
      return {
        status: 502,
        jsonBody: { error: "Failed to reach Anthropic API", details: err.message },
      };
    }
  },
});
