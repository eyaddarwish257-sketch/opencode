import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 })
    }

    const { data: aiSettings } = await supabase
      .from("ai_settings")
      .select("*")
      .eq("team_id", profile.team_id)
      .single()

    const { data: team } = await supabase
      .from("teams")
      .select("*")
      .eq("id", profile.team_id)
      .single()

    return NextResponse.json({
      success: true,
      data: {
        aiSettings,
        team,
        profile: {
          full_name: profile.full_name,
          email: profile.email,
          avatar_url: profile.avatar_url,
        },
      },
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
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

    // Update AI settings
    if (body.aiSettings) {
      await supabase
        .from("ai_settings")
        .update(body.aiSettings)
        .eq("team_id", profile.team_id)
    }

    // Update team settings
    if (body.team) {
      await supabase
        .from("teams")
        .update(body.team)
        .eq("id", profile.team_id)
    }

    // Update profile
    if (body.profile) {
      await supabase
        .from("profiles")
        .update(body.profile)
        .eq("id", user.id)
    }

    return NextResponse.json({ success: true, message: "Settings updated" })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
