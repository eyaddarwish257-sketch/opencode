import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { generateAIResponse, streamAIResponse } from "@/lib/ai/openrouter"

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { conversationId, message, stream = false } = await request.json()

    if (!message) {
      return NextResponse.json({ success: false, error: "Message is required" }, { status: 400 })
    }

    // Get user's profile and team
    const { data: profile } = await supabase
      .from("profiles")
      .select("*, teams(*)")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 })
    }

    // Get AI settings
    const { data: aiSettings } = await supabase
      .from("ai_settings")
      .select("*")
      .eq("team_id", profile.team_id)
      .single()

    // Get conversation context
    let conversationHistory: any[] = []

    if (conversationId) {
      const { data: messages } = await supabase
        .from("messages")
        .select("role, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(50)

      if (messages) {
        conversationHistory = messages.map((m: any) => ({
          role: m.role === "agent" ? "assistant" : m.role,
          content: m.content,
        }))
      }

      // Update conversation
      await supabase
        .from("conversations")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", conversationId)
    }

    // Get knowledge context
    const { data: knowledgeDocs } = await supabase
      .from("knowledge_documents")
      .select("content")
      .eq("team_id", profile.team_id)
      .eq("is_published", true)
      .limit(5)

    const knowledgeContext = knowledgeDocs?.map((d: any) => d.content).join("\n\n") || ""

    // Get FAQs as additional context
    const { data: faqs } = await supabase
      .from("faqs")
      .select("question, answer")
      .eq("team_id", profile.team_id)
      .eq("is_published", true)
      .limit(10)

    const faqContext = faqs?.map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n") || ""

    const fullContext = [knowledgeContext, faqContext].filter(Boolean).join("\n\n")

    const messages = [
      ...conversationHistory,
      { role: "user" as const, content: message },
    ]

    if (stream) {
      const aiStream = streamAIResponse(messages, fullContext, {
        model: aiSettings?.model,
        temperature: aiSettings?.temperature,
        maxTokens: aiSettings?.max_tokens,
        systemPrompt: aiSettings?.system_prompt,
      })

      // For streaming, we'll save to DB and return stream
      let fullResponse = ""
      const encoder = new TextEncoder()

      const streamResponse = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of aiStream) {
              fullResponse += chunk
              controller.enqueue(encoder.encode(chunk))
            }

            // Save messages to database
            if (conversationId) {
              await supabase.from("messages").insert([
                { conversation_id: conversationId, role: "user", content: message },
                { conversation_id: conversationId, role: "assistant", content: fullResponse },
              ])
            }

            controller.close()
          } catch (error) {
            controller.error(error)
          }
        },
      })

      return new NextResponse(streamResponse, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      })
    }

    const response = await generateAIResponse(messages, fullContext, {
      model: aiSettings?.model,
      temperature: aiSettings?.temperature,
      maxTokens: aiSettings?.max_tokens,
      systemPrompt: aiSettings?.system_prompt,
    })

    // Save messages
    let conversationIdToUse = conversationId

    if (!conversationIdToUse) {
      const { data: newConv } = await supabase
        .from("conversations")
        .insert({
          team_id: profile.team_id,
          customer_email: user.email,
          customer_name: profile.full_name,
          platform: "web",
        })
        .select()
        .single()

      conversationIdToUse = newConv?.id
    }

    if (conversationIdToUse) {
      await supabase.from("messages").insert([
        { conversation_id: conversationIdToUse, role: "user", content: message },
        { conversation_id: conversationIdToUse, role: "assistant", content: response },
      ])
    }

    return NextResponse.json({
      success: true,
      data: {
        response,
        conversationId: conversationIdToUse,
      },
    })
  } catch (error: any) {
    console.error("Chat API error:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
