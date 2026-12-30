"use client"

import axios from "axios"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSession } from "@/lib/auth/auth-client"

const fieldClass =
    "h-11 border-[#2A2A2A] bg-[#111111] text-white placeholder:text-neutral-500 focus-visible:border-[#D6A84F] focus-visible:ring-[#D6A84F]/30"

export default function AddServicePage() {
    const { data: session, isPending } = useSession()
    const router = useRouter()
    
       useEffect(()=>{
        
         if (!session && !isPending) {
            router.replace('/login')
        }

       }, [session, isPending, router])

    const [form, setForm] = useState({
        name: "",
        duration: "",
        price: ""
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    if (isPending || !session) return null

    const addService = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError("")
        try {
            const res = await axios.post("/api/services", {
                name: form.name,
                price: Number(form.price),
                duration: Number(form.duration)
            })
            if (!res.data) {
                setError("Can't create service")
                setLoading(false)
                return
            }
            // success: go back to the list, which now shows the new service
            router.push("/dashboard/services")
        } catch (error) {
            setError("Can't create service")
            setLoading(false)
        }
    }

    return (
        <div className="mx-auto max-w-lg space-y-5">
            <Link
                href="/dashboard/services"
                className="inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-white"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to services
            </Link>

            <div className="rounded-xl border border-[#2A2A2A] bg-[#161616] p-6 sm:p-8">
                <div className="mb-6">
                    <h2 className="font-serif text-2xl font-bold text-white">Add a service</h2>
                    <p className="mt-1 text-sm text-neutral-400">
                        Clients choose from these when they book.
                    </p>
                </div>

                <form onSubmit={addService} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-neutral-300">Service name</Label>
                        <Input
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            type="text"
                            id="name"
                            required
                            className={fieldClass}
                            placeholder="e.g. Fade haircut" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="price" className="text-neutral-300">Price (₦)</Label>
                            <Input
                                value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                type="number"
                                min={0}
                                id="price"
                                required
                                className={fieldClass}
                                placeholder="e.g. 5000" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="duration" className="text-neutral-300">Duration (minutes)</Label>
                            <Input
                                value={form.duration}
                                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                type="number"
                                min={1}
                                id="duration"
                                required
                                className={fieldClass}
                                placeholder="e.g. 45" />
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-400">{error}</p>
                    )}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="h-12 w-full rounded-full bg-[#E5A83B] font-semibold text-[#0A0A0A] hover:bg-[#d49a30] disabled:opacity-60"
                    >
                        {loading ? "Adding service..." : "Add service"}
                    </Button>
                </form>
            </div>
        </div>
    )
}