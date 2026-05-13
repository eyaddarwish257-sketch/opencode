import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { generateAIResponse } from "@/lib/ai/openrouter"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { teamId, message, conversationId, customerEmail, customerName } = body

    if (!teamId || !message) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Get AI settings
    const { data: aiSettings } = await supabase
      .from("ai_settings")
      .select("*")
      .eq("team_id", teamId)
      .single()

    let convId = conversationId

    // Create or get conversation
    if (!convId) {
      const { data: newConv } = await supabase
        .from("conversations")
        .insert({
          team_id: teamId,
          customer_email: customerEmail,
          customer_name: customerName,
          platform: "web",
          status: "active",
        })
        .select()
        .single()

      convId = newConv?.id
    }

    if (!convId) {
      return NextResponse.json({ success: false, error: "Failed to create conversation" }, { status: 500 })
    }

    // Get conversation history
    const { data: messages } = await supabase
      .from("messages")
      .select("role, content")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true })
      .limit(20)

    const history = (messages || []).map((m: any) => ({
      role: m.role === "agent" ? "assistant" : m.role,
      content: m.content,
    }))

    // Get knowledge context
    const { data: faqs } = await supabase
      .from("faqs")
      .select("question, answer")
      .eq("team_id", teamId)
      .eq("is_published", true)
      .limit(5)

    const faqContext = (faqs || []).map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n")

    // Save user message
    await supabase.from("messages").insert({
      conversation_id: convId,
      role: "user",
      content: message,
      platform: "web",
    })

    // Generate AI response
    const response = await generateAIResponse(
      [...history, { role: "user", content: message }],
      faqContext,
      {
        model: aiSettings?.model,
        temperature: aiSettings?.temperature,
        systemPrompt: aiSettings?.system_prompt,
      }
    )

    // Save AI response
    await supabase.from("messages").insert({
      conversation_id: convId,
      role: "assistant",
      content: response,
      platform: "web",
    })

    return NextResponse.json({
      success: true,
      data: {
        message: response,
        conversationId: convId,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
