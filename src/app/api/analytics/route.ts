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
    const period = searchParams.get("period") || "7d"

    const { data: profile } = await supabase
      .from("profiles")
      .select("team_id")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profile not found" }, { status: 404 })
    }

    // Calculate date range
    const now = new Date()
    let startDate: Date
    switch (period) {
      case "30d": startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break
      case "90d": startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000); break
      default: startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    }

    // Get daily stats
    const { data: dailyStats } = await supabase
      .from("daily_stats")
      .select("*")
      .eq("team_id", profile.team_id)
      .gte("date", startDate.toISOString().split("T")[0])
      .order("date", { ascending: true })

    // Get aggregate stats
    const { data: totalConversations } = await supabase
      .from("conversations")
      .select("id", { count: "exact" })
      .eq("team_id", profile.team_id)
      .gte("created_at", startDate.toISOString())

    const { data: resolvedConversations } = await supabase
      .from("conversations")
      .select("id", { count: "exact" })
      .eq("team_id", profile.team_id)
      .eq("status", "resolved")
      .gte("created_at", startDate.toISOString())

    const { data: aiMessages } = await supabase
      .from("messages")
      .select("id", { count: "exact" })
      .eq("role", "assistant")
      .in("conversation_id", 
        supabase.from("conversations").select("id").eq("team_id", profile.team_id) as any
      )
      .gte("created_at", startDate.toISOString())

    const { data: topFAQs } = await supabase
      .from("faqs")
      .select("question, times_used")
      .eq("team_id", profile.team_id)
      .order("times_used", { ascending: false })
      .limit(5)

    const { data: platformDistribution } = await supabase
      .from("conversations")
      .select("platform")
      .eq("team_id", profile.team_id)
      .gte("created_at", startDate.toISOString())

    const platformCounts: Record<string, number> = {}
    platformDistribution?.forEach((c: any) => {
      platformCounts[c.platform] = (platformCounts[c.platform] || 0) + 1
    })

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalConversations: totalConversations?.length || 0,
          resolvedConversations: resolvedConversations?.length || 0,
          aiMessages: aiMessages?.length || 0,
          resolutionRate: totalConversations?.length
            ? Math.round(((resolvedConversations?.length || 0) / totalConversations.length) * 100)
            : 0,
        },
        dailyStats: dailyStats || [],
        topFAQs: topFAQs || [],
        platformDistribution: Object.entries(platformCounts).map(([platform, count]) => ({
          platform,
          count,
          percentage: platformDistribution?.length
            ? Math.round((count / platformDistribution.length) * 100)
            : 0,
        })),
      },
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
