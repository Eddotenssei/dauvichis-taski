import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-bold">My Chat App</h1>

      <Link href="/login">
        <button className="px-4 py-2 bg-black text-white rounded">
          Go to Login
        </button>
      </Link>
      <Link href="/register">
        <button className="px-4 py-2 bg-black text-white rounded">
          Go to register
        </button>
      </Link>
    </div>
  )
}