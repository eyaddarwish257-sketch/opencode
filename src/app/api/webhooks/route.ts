import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const webhookSecret = request.headers.get("x-webhook-secret")

    if (!webhookSecret) {
      return NextResponse.json({ success: false, error: "Missing webhook secret" }, { status: 401 })
    }

    // Verify webhook secret against stored endpoints
    const supabase = createServerSupabaseClient()
    const { data: endpoint } = await supabase
      .from("webhook_endpoints")
      .select("team_id")
      .eq("secret", webhookSecret)
      .eq("is_active", true)
      .single()

    if (!endpoint) {
      return NextResponse.json({ success: false, error: "Invalid webhook secret" }, { status: 401 })
    }

    // Handle different event types
    const { event, data } = body

    switch (event) {
      case "message.incoming": {
        const { data: conversation } = await supabase
          .from("conversations")
          .insert({
            team_id: endpoint.team_id,
            customer_name: data.customer_name,
            customer_email: data.customer_email,
            platform: data.platform || "api",
            status: "active",
          })
          .select()
          .single()

        if (conversation) {
          await supabase.from("messages").insert({
            conversation_id: conversation.id,
            role: "user",
            content: data.message,
            platform: data.platform || "api",
          })
        }

        return NextResponse.json({ success: true, data: { conversation_id: conversation?.id } })
      }

      case "conversation.resolve": {
        await supabase
          .from("conversations")
          .update({ status: "resolved", is_ai_active: false })
          .eq("id", data.conversation_id)

        return NextResponse.json({ success: true })
      }

      default:
        return NextResponse.json({ success: false, error: "Unknown event type" }, { status: 400 })
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
