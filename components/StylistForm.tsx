"use client"
import axios from "axios"
import { useState } from "react"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Button } from "./ui/button"
import dynamic from "next/dynamic"
import Image from "next/image"

const CldUploadWidget = dynamic(
    () => import("next-cloudinary").then((mod) => mod.CldUploadWidget),
    { ssr: false }
)

const fieldClass =
    "h-11 border-[#2A2A2A] bg-[#111111] text-white placeholder:text-neutral-500 focus-visible:border-[#D6A84F] focus-visible:ring-[#D6A84F]/30"

export default function StylistForm() {

    const [form, setForm] = useState({
        businessType: "",
        businessName: "",
        bio: "",
        location: "",
        photos: [] as string[],
        workingHours: {
            monday: { open: "09:00", close: "17:00", isOpen: true },
            tuesday: { open: "09:00", close: "17:00", isOpen: true },
            wednesday: { open: "09:00", close: "17:00", isOpen: true },
            thursday: { open: "09:00", close: "17:00", isOpen: true },
            friday: { open: "09:00", close: "17:00", isOpen: true },
            saturday: { open: "09:00", close: "17:00", isOpen: true },
            sunday: { open: "09:00", close: "17:00", isOpen: false },
        }
    })
    const [error, setError] = useState("")
    const [isUploading, setIsUploading] = useState(false)
    const [loading, setLoading] = useState(false)
    const createStylist = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await axios.post("/api/stylists", {
                ...form
            })

            if (!res.data) {
                setError("Error creating sylist profile")
            }
        } catch (error) {
            setError("Error creating sylist profile")
        } finally {
            setLoading(false)
        }
        setForm({
            businessType: "",
            businessName: "",
            bio: "",
            location: "",
            photos: [] as string[],
            workingHours: {
                monday: { open: "09:00", close: "17:00", isOpen: true },
                tuesday: { open: "09:00", close: "17:00", isOpen: true },
                wednesday: { open: "09:00", close: "17:00", isOpen: true },
                thursday: { open: "09:00", close: "17:00", isOpen: true },
                friday: { open: "09:00", close: "17:00", isOpen: true },
                saturday: { open: "09:00", close: "17:00", isOpen: true },
                sunday: { open: "09:00", close: "17:00", isOpen: false },
            }
        })
    }

    const handleHoursChange = (day: string, field: "open" | "close" | "isOpen", value: string | boolean) => {
        setForm({
            ...form,
            workingHours: {
                ...form.workingHours,
                [day]: {
                    ...form.workingHours[day as keyof typeof form.workingHours],
                    [field]: value
                }
            }
        })
    }
    return (
        <div className="mx-auto w-full max-w-lg rounded-xl border border-[#2A2A2A] bg-[#161616] p-6 sm:p-8">
            <div className="mb-6">
                <h2 className="font-serif text-2xl font-bold text-white">Create your stylist profile</h2>
                <p className="mt-1 text-sm text-neutral-400">Clients see this when they browse and book.</p>
            </div>

            <form onSubmit={createStylist} className="space-y-6">
                <div className="space-y-2">
                    <Label className="text-neutral-300">Photos</Label>
                    <CldUploadWidget
                        uploadPreset="ecommerce_uploads"
                        onSuccess={(result) => {
                            const url = (result.info as { secure_url: string }).secure_url
                            if (url) {
                                setForm((prev) => ({ ...prev, photos: [...prev.photos, url] }))
                                setIsUploading(false)
                            }
                        }}
                        onQueuesStart={() => setIsUploading(true)}
                        onQueuesEnd={() => setIsUploading(false)}
                    >
                        {({ open }) => {
                            return (
                                <div className="space-y-4">
                                    <button
                                        type="button"
                                        onClick={() => open()}
                                        className="w-full rounded-xl border-2 border-dashed border-[#2A2A2A] bg-[#111111] p-6 text-sm text-neutral-400 transition hover:border-[#D6A84F] hover:text-[#D6A84F] disabled:opacity-60"
                                        disabled={isUploading}
                                    >
                                        {isUploading ? (
                                            "Uploading..."
                                        ) : form.photos.length > 0 ? (
                                            "Add another Image"
                                        ) : (
                                            "Click to Upload Image"
                                        )}
                                    </button>

                                    {form.photos.length > 0 && (
                                        <div className="flex flex-wrap gap-3">
                                            {form.photos.map((url, index) => (
                                                <div key={url} className="relative h-16 w-16">
                                                    <Image
                                                        src={url}
                                                        alt={`Photo ${index + 1}`}
                                                        fill
                                                        sizes="64px"
                                                        className="rounded-lg border border-[#2A2A2A] object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove photo ${index + 1}`}
                                                        onClick={() =>
                                                            setForm((prev) => ({
                                                                ...prev,
                                                                photos: prev.photos.filter((p) => p !== url),
                                                            }))
                                                        }
                                                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#E5A83B] text-xs leading-none text-[#0A0A0A]"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )
                        }}
                    </CldUploadWidget>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="businessName" className="text-neutral-300">Business name</Label>
                    <Input
                        id="businessName"
                        className={fieldClass}
                        placeholder="e.g. Wiz Cut"
                        value={form.businessName}
                        onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="businessType" className="text-neutral-300">Business type</Label>
                    <select
                        id="businessType"
                        className="flex h-11 w-full rounded-md border border-[#2A2A2A] bg-[#111111] px-3 py-2 text-sm text-white focus:border-[#D6A84F] focus:outline-none focus:ring-2 focus:ring-[#D6A84F]/30"
                        value={form.businessType}
                        onChange={(e) => setForm({ ...form, businessType: e.target.value })}>
                        <option value="" disabled>
                            Business Type
                        </option>
                        <option value="barber">Barber</option>
                        <option value="hairstylist">Hair Stylist</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="location" className="text-neutral-300">Location</Label>
                    <Input
                        id="location"
                        className={fieldClass}
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        placeholder="e.g. Lagos" />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="bio" className="text-neutral-300">Bio</Label>
                    <Input
                        id="bio"
                        className={fieldClass}
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        placeholder="Tell clients what you do best" />
                </div>

                <div className="space-y-2">
                    <Label className="text-neutral-300">Working hours</Label>
                    <div className="divide-y divide-[#2A2A2A] rounded-lg border border-[#2A2A2A] bg-[#111111]">
                        {Object.entries(form.workingHours).map(([day, config]) => (
                            <div
                                key={day}
                                className="grid grid-cols-[auto_5.5rem_1fr_auto_1fr] items-center gap-2 px-3 py-2"
                            >
                                <input
                                    type="checkbox"
                                    aria-label={`${day} open`}
                                    className="h-4 w-4 accent-[#D6A84F]"
                                    checked={config.isOpen}
                                    onChange={(e) => handleHoursChange(day, "isOpen", e.target.checked)}
                                />

                                <span className={`capitalize text-sm ${config.isOpen ? "text-white" : "text-neutral-500"}`}>
                                    {day}
                                </span>

                                <Input
                                    type="time"
                                    value={config.open}
                                    onChange={(e) => handleHoursChange(day, "open", e.target.value)}
                                    disabled={!config.isOpen}
                                    className="h-9 min-w-0 border-[#2A2A2A] bg-[#161616] px-2 text-white [color-scheme:dark] disabled:opacity-40"
                                />
                                <span className="text-neutral-500">-</span>
                                <Input
                                    type="time"
                                    value={config.close}
                                    onChange={(e) => handleHoursChange(day, "close", e.target.value)}
                                    disabled={!config.isOpen}
                                    className="h-9 min-w-0 border-[#2A2A2A] bg-[#161616] px-2 text-white [color-scheme:dark] disabled:opacity-40"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-400">{error}</p>
                )}

                <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full rounded-full bg-[#E5A83B] font-semibold text-[#0A0A0A] hover:bg-[#d49a30] disabled:opacity-60"
                >{loading ? "Creating profile..." : "Create Profile"}</Button>
            </form>
        </div>
    )
}