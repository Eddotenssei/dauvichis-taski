"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"

interface Friend {
  id: string
  email: string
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
        .select("friend_id")
        .eq("user_id", user.id)

      if (error) {
        console.log(error)
        setLoading(false)
        return
      }

      // Now get emails from public.users view
      const friendIds = data.map((f: any) => f.friend_id)

      if (friendIds.length === 0) {
        setFriends([])
        setLoading(false)
        return
      }

      const { data: usersData, error: usersError } = await supabase
        .from("users")
        .select("id, email")
        .in("id", friendIds)

      if (usersError) console.log(usersError)
      else setFriends(usersData as Friend[])

      setLoading(false)
    }

    fetchFriends()
  }, [user])

  if (loading) return <div>Loading friends...</div>

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-2xl font-bold mb-4">My Friends</h1>
      {friends.length === 0 ? (
        <p>You have no friends yet. Add some!</p>
      ) : (
        <ul className="space-y-2">
          {friends.map(f => (
            <li
              key={f.id}
              className="flex justify-between items-center p-2 border rounded"
            >
              {f.email}
              <Button
  onClick={() => window.location.href = `/dashboard/chat/${f.id}`}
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