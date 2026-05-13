"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { UserProfile, Team } from "@/types"
import { useAuthStore, useSettingsStore } from "@/lib/store"

type SupabaseContext = {
  supabase: SupabaseClient
  user: UserProfile | null
  team: Team | null
  isLoading: boolean
  signOut: () => Promise<void>
}

const Context = createContext<SupabaseContext | undefined>(undefined)

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const router = useRouter()
  const { user, team, isLoading, setUser, setTeam, setLoading } = useAuthStore()
  const { setTheme } = useSettingsStore()

  useEffect(() => {
    const loadUser = async () => {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single()

        if (profile) {
          setUser(profile as UserProfile)

          const { data: teamData } = await supabase
            .from("teams")
            .select("*")
            .eq("id", profile.team_id)
            .single()

          if (teamData) {
            setTeam(teamData as Team)
          }
        }
      }

      setLoading(false)
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          router.refresh()
          loadUser()
        } else if (event === "SIGNED_OUT") {
          setUser(null)
          setTeam(null)
          router.push("/login")
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setTeam(null)
    router.push("/login")
  }

  return (
    <Context.Provider value={{ supabase, user, team, isLoading, signOut }}>
      {children}
    </Context.Provider>
  )
}

export function useSupabase() {
  const context = useContext(Context)
  if (!context) throw new Error("useSupabase must be used within SupabaseProvider")
  return context
}
