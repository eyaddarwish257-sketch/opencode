import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const type = searchParams.get("type") || "documents"

    const { data: profile } = await supabase
      .from("profiles")
      .select("team_id")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 })
    }

    let data: any[] = []

    if (type === "documents") {
      let query = supabase
        .from("knowledge_documents")
        .select("*")
        .eq("team_id", profile.team_id)
        .order("created_at", { ascending: false })

      if (category) query = query.eq("category", category)

      const result = await query
      data = result.data || []
    } else if (type === "faqs") {
      let query = supabase
        .from("faqs")
        .select("*")
        .eq("team_id", profile.team_id)
        .order("times_used", { ascending: false })

      if (category) query = query.eq("category", category)

      const result = await query
      data = result.data || []
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { data: profile } = await supabase
      .from("profiles")
      .select("team_id")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 })
    }

    let result: any
    if (body.type === "faq") {
      result = await supabase
        .from("faqs")
        .insert({ team_id: profile.team_id, question: body.question, answer: body.answer, category: body.category })
        .select()
        .single()
    } else {
      result = await supabase
        .from("knowledge_documents")
        .insert({ team_id: profile.team_id, title: body.title, content: body.content, category: body.category, content_type: body.content_type || "text" })
        .select()
        .single()
    }
    const { data, error } = result

    if (error) throw error

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
