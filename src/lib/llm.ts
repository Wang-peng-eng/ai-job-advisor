/**
 * DeepSeek API 调用封装。
 * 使用 OpenAI 兼容的 chat/completions 端点。
 */

interface LLMCallOptions {
  systemPrompt: string;
  userPrompt: string;
  apiKey: string;
  temperature?: number;
  maxTokens?: number;
}

interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

export async function callLLM(options: LLMCallOptions): Promise<LLMResponse> {
  const {
    systemPrompt,
    userPrompt,
    apiKey,
    temperature = 0.7,
    maxTokens = 2048,
  } = options;

  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `DeepSeek API 返回错误 (${response.status}): ${errorBody.slice(0, 200)}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";

  return {
    content,
    usage: data.usage
      ? {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
        }
      : undefined,
  };
}
