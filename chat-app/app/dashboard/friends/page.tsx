"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"

interface User {
  id: string
  email: string
}

export default function FriendsPage() {
  const { user } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const fetchUsers = async () => {
      // Supabase Auth table is called 'auth.users'
const { data, error } = await supabase
  .from("users") // ← this is your public view
  .select("id, email")
  .neq("id", user.id)
      if (error) console.log(error)
      else setUsers(data as User[])
      setLoading(false)
    }

    fetchUsers()
  }, [user])

  const handleAddFriend = async (friendId: string) => {
    const { error } = await supabase.from("friends").insert({
      user_id: user?.id,
      friend_id: friendId
    })

    if (error) console.log(error)
    else alert("Friend added!")
  }

  if (loading) return <div>Loading users...</div>

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-2xl font-bold mb-4">All Users</h1>
      <ul className="space-y-2">
        {users.map(u => (
          <li
            key={u.id}
            className="flex justify-between items-center p-2 border rounded"
          >
            {u.email}
            <Button onClick={() => handleAddFriend(u.id)}>Add Friend</Button>
          </li>
        ))}
      </ul>
      <Link href="/dashboard/my-friends">
        <button className="px-4 py-2 bg-black text-white rounded">
          Go to my friends
        </button>
      </Link>
    </div>
  )
}