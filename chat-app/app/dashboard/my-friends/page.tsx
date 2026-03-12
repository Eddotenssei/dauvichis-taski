"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js"

interface Friend {
  id: string
  email: string
  is_online: boolean
}

export default function MyFriendsPage() {
  const { user } = useAuth()
  const [friends, setFriends] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const fetchFriends = async () => {
      const { data, error } = await supabase
        .from("friends")
        .select("friends_id")
        .eq("user_id", user.id)

      if (error) {
        console.log(error)
        setLoading(false)
        return
      }

      const friendIds = data.map((f: any) => f.friends_id)
      if (friendIds.length === 0) {
        setFriends([])
        setLoading(false)
        return
      }

      const { data: usersData, error: usersError } = await supabase
        .from("profiles")
        .select("id, email, is_online")
        .in("id", friendIds)

      if (usersError) console.log(usersError)
      else setFriends(usersData as Friend[])

      setLoading(false)
    }

    fetchFriends()

    // Realtime subscription
    const subscription = supabase
      .channel("online-status")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "profiles" },
        (payload: RealtimePostgresChangesPayload<Friend>) => {
          const updated = payload.new
          setFriends((prev) =>
            prev.map((f) =>
              f.id === updated.id ? { ...f, is_online: updated.is_online } : f
            )
          )
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [user])

  if (loading) return <div>Loading friends...</div>

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-2xl font-bold mb-4">My Friends</h1>
      {friends.length === 0 ? (
        <p>You have no friends yet. Add some!</p>
      ) : (
        <ul className="space-y-2">
          {friends.map((f) => (
            <li
              key={f.id}
              className="flex justify-between items-center p-2 border rounded"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full ${
                    f.is_online ? "bg-green-500" : "bg-gray-400"
                  }`}
                ></span>
                {f.email}
              </div>
              <Button
                onClick={() => (window.location.href = `/dashboard/chat/${f.id}`)}
              >
                Chat
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}