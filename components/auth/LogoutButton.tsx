'use client'

import { useRouter } from "next/navigation"

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    window.dispatchEvent(new Event("dna:logout-start"))

    const result = await fetch("/api/auth/logout", { method: "POST" })
    const data = await result.json()
    if (data.ok) {
      router.push("/")
      router.refresh()
    } else {
      // Logout failed - stay on page, could show alert
      console.log('Logout failed:', data)
      window.location.reload()

    }
  }

  return (
    <button
      onClick={handleLogout}
      className="w-full text-left text-xs text-stone-400 hover:text-red-600 transition px-1 py-1"
    >
      ออกจากระบบ
    </button>
  )
}