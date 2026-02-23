"use client"

import { useEffect, useState, useRef } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useParams } from "next/navigation"

interface Message {
  id: number
  sender_id: string
  receiver_id: string
  message: string
  created_at: string
}

export default function ChatPage() {
  const { user } = useAuth()
  const params = useParams()
  const friendIdParam = params.friendId
  const friendId = Array.isArray(friendIdParam) ? friendIdParam[0] : friendIdParam

  // ✅ Hooks always at the top
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  // Early return handled in JSX
  const canRender = !!user && !!friendId

  // Fetch messages & setup realtime subscription
useEffect(() => {
  if (!user || !friendId) return

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true })

    if (error) console.log(error)
    else setMessages(data as Message[])
  }

  fetchMessages()

  // ❌ do NOT await subscribe
  const subscription = supabase
    .channel("public:messages")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages" },
      payload => {
        const msg = payload.new as Message
        if (
          (msg.sender_id === user.id && msg.receiver_id === friendId) ||
          (msg.sender_id === friendId && msg.receiver_id === user.id)
        ) {
          setMessages(prev => [...prev, msg])
        }
      }
    )
    .subscribe()  // returns a Promise, but we ignore it

  // ❌ cleanup must be synchronous
  return () => {
    supabase.removeChannel(subscription)
  }
}, [user, friendId])

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Send message with optimistic update
  const handleSend = async () => {
    if (!newMessage.trim() || !user || !friendId) return

    const messageToSend: Partial<Message> = {
      sender_id: user.id,
      receiver_id: friendId,
      message: newMessage,
      created_at: new Date().toISOString()
    }

    setMessages(prev => [...prev, messageToSend as Message])
    setNewMessage("")

    const { data, error } = await supabase
      .from("messages")
      .insert(messageToSend)
      .select()
      .single()

    if (data) {
      setMessages(prev =>
        prev.map(msg =>
          msg === messageToSend ? (data as Message) : msg
        )
      )
    }

    if (error) console.log(error)
  }

  return (
    <>
      {!canRender ? (
        <div className="flex items-center justify-center h-screen">
          Loading chat...
        </div>
      ) : (
        <div className="flex flex-col h-screen p-4">
          <div className="flex-1 overflow-y-auto space-y-2">
            {messages.map((msg, index) => (
              <div
                key={msg.id ?? `${msg.sender_id}-${msg.created_at}-${index}`}
                className={`p-2 rounded ${
                  msg.sender_id === user.id ? "bg-blue-200 ml-auto" : "bg-gray-200"
                } max-w-xs`}
              >
                {msg.message}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="flex space-x-2 mt-2">
            <Input
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              placeholder="Type a message..."
            />
            <Button onClick={handleSend}>Send</Button>
          </div>
        </div>
      )}
    </>
  )
}