"use client"

import { useAuth } from "@/lib/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading || !user) return <div>Loading...</div>

  return (
    <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
      <h1 className="text-3xl font-bold mb-4">Welcome, {user.email}</h1>
      
      <Button onClick={signOut}>Sign Out</Button>

      {/* Friends button */}
      <Button onClick={() => router.push("/dashboard/friends")}>
        Friends
      </Button>
    </div>
  )
}