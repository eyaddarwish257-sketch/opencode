import OpenAI from "openai"

export interface AIConfig {
  model?: string
  temperature?: number
  maxTokens?: number
  systemPrompt?: string
}

export interface ChatMessage {
  role: "user" | "assistant" | "system"
  content: string
}

const defaultConfig: AIConfig = {
  model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: "You are a helpful customer support assistant.",
}

export function createAIProvider(config?: Partial<AIConfig>) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not configured")

  return new OpenAI({
    apiKey,
    baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": process.env.NEXT_PUBLIC_APP_NAME || "SupportAI",
    },
  })
}

export async function generateAIResponse(
  messages: ChatMessage[],
  knowledgeContext: string = "",
  config?: Partial<AIConfig>
): Promise<string> {
  const openai = createAIProvider(config)
  const cfg = { ...defaultConfig, ...config }

  let systemMsg = cfg.systemPrompt || defaultConfig.systemPrompt!

  if (knowledgeContext) {
    systemMsg += `\n\nUse the following business knowledge to answer:\n\n${knowledgeContext}`
  }

  const allMessages: ChatMessage[] = [
    { role: "system", content: systemMsg },
    ...messages,
  ]

  try {
    const completion = await openai.chat.completions.create({
      model: cfg.model!,
      temperature: cfg.temperature,
      max_tokens: cfg.maxTokens,
      messages: allMessages,
    })

    return completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that request."
  } catch (error) {
    console.error("AI generation error:", error)
    throw error
  }
}

export async function* streamAIResponse(
  messages: ChatMessage[],
  knowledgeContext: string = "",
  config?: Partial<AIConfig>
): AsyncGenerator<string> {
  const openai = createAIProvider(config)
  const cfg = { ...defaultConfig, ...config }

  let systemMsg = cfg.systemPrompt || defaultConfig.systemPrompt!

  if (knowledgeContext) {
    systemMsg += `\n\nUse the following business knowledge to answer:\n\n${knowledgeContext}`
  }

  const allMessages: ChatMessage[] = [
    { role: "system", content: systemMsg },
    ...messages,
  ]

  try {
    const stream = await openai.chat.completions.create({
      model: cfg.model!,
      temperature: cfg.temperature,
      max_tokens: cfg.maxTokens,
      messages: allMessages,
      stream: true,
    })

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content
      if (content) yield content
    }
  } catch (error) {
    console.error("AI streaming error:", error)
    throw error
  }
}
