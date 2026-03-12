"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"

export default function RegisterPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")


  

  const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault()

  const { data: userData, error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    setMessage(error.message)
    return
  }

  // ✅ Create a profile row
  if (userData?.user) {
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: userData.user.id,       // uuid from Supabase auth
      email: userData.user.email,  // same email
      is_online: true              // mark user as online
    })

    if (profileError) console.log("Profile creation error:", profileError)
  }

  setMessage("Registered successfully!")

  setTimeout(() => {
    router.push("/login")
  }, 1500)
}

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <form onSubmit={handleRegister} className="flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2"
        />

        <button type="submit" className="bg-black text-white p-2">
          Register
        </button>

        {message && <p>{message}</p>}
      </form>
    </div>
  )
}