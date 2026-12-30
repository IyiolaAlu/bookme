"use client"

import Image from "next/image"
import { useState } from "react"
import axios from "axios"
import { MapPin, Scissors } from "lucide-react"

interface ServiceType {
    _id: string
    name: string
    duration: number
    price: string
}

export interface StylistTypes {
    _id: string
    userId: string
    businessName: string
    bio?: string
    location: string
    photos: string[]
    businessType: string
}

interface BookingPageProps {
    stylistId: string
    services: ServiceType[]
    stylistData: StylistTypes
}

const emptyForm = { serviceId: "", appointmentDate: "", startTime: "", notes: "" }

const fieldClass =
    "w-full rounded-xl border border-[#2A2A2A] bg-[#111111] px-4 py-3 text-white outline-none transition [color-scheme:dark] focus:border-[#D6A84F]"

const formatPrice = (price: string | number) =>
    `₦${Number(price).toLocaleString("en-NG")}`

export default function BookingPage({ stylistData, stylistId, services }: BookingPageProps) {
    const [form, setForm] = useState(emptyForm)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const selected = services.find((s) => s._id === form.serviceId)
    const photo = stylistData.photos?.[0]
    // today's date in Lagos, as yyyy-MM-dd
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date())

    const update = (field: keyof typeof emptyForm, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }))
        setError("")
        setSuccess("")
    }

    const bookAppointment = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError("")
        setSuccess("")

        if (!form.serviceId || !form.appointmentDate || !form.startTime) {
            setError("Please select a service, date and start time.")
            return
        }

        setLoading(true)
        try {
            await axios.post("/api/bookings", { stylistId, ...form })
            setSuccess("Your booking was successfully created!")
            setForm(emptyForm)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const data = error.response?.data as {
                    message?: string
                    errors?: { message?: string }[]
                }
                const validationErrors = data?.errors
                    ?.map((issue) => issue.message)
                    .filter((message): message is string => Boolean(message))

                setError(
                    validationErrors?.length
                        ? validationErrors.join(", ")
                        : data?.message || "Something went wrong. Please try again."
                )
            } else {
                setError("An unexpected error occurred.")
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="mx-auto max-w-5xl px-5 py-10 text-white">
            <header className="flex items-center gap-4 border-b border-[#2A2A2A] pb-6">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#161616]">
                    {photo ? (
                        <Image src={photo} alt={stylistData.businessName} fill sizes="80px" className="object-cover" />
                    ) : (
                        <Scissors className="h-6 w-6 text-[#D6A84F]" />
                    )}
                </div>
                <div className="min-w-0">
                    <h1 className="font-serif text-2xl font-semibold sm:text-3xl">
                        Book {stylistData.businessName}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-400">
                        <MapPin className="h-4 w-4 shrink-0 text-[#D6A84F]" />
                        {stylistData.location}
                    </p>
                </div>
            </header>

            <form onSubmit={bookAppointment} className="grid gap-10 pt-8 lg:grid-cols-[1fr_320px]">
                <div className="min-w-0 space-y-10">
                    <fieldset>
                        <legend className="mb-4 font-serif text-xl font-semibold">Choose a service</legend>
                        {services.length === 0 && (
                            <p className="text-sm text-neutral-400">No services are available to book yet.</p>
                        )}
                        <div className="space-y-3">
                            {services.map((service) => (
                                <label
                                    key={service._id}
                                    className="flex cursor-pointer items-center gap-4 rounded-xl border border-[#2A2A2A] bg-[#161616] p-4 transition hover:border-neutral-600 has-[:checked]:border-[#D6A84F] has-[:checked]:bg-[#D6A84F]/10"
                                >
                                    <input
                                        required
                                        type="radio"
                                        name="service"
                                        value={service._id}
                                        checked={form.serviceId === service._id}
                                        onChange={(e) => update("serviceId", e.target.value)}
                                        className="h-4 w-4 accent-[#E5A83B]"
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-medium">{service.name}</span>
                                        <span className="text-xs text-neutral-400">{service.duration} minutes</span>
                                    </span>
                                    <span className="font-semibold text-[#D6A84F]">{formatPrice(service.price)}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <fieldset>
                        <legend className="mb-4 font-serif text-xl font-semibold">Pick a date and time</legend>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-2 text-sm text-neutral-300">
                                <span>Date</span>
                                <input required type="date" min={today} value={form.appointmentDate}
                                    onChange={(e) => update("appointmentDate", e.target.value)} className={fieldClass} />
                            </label>
                            <label className="space-y-2 text-sm text-neutral-300">
                                <span>Start time</span>
                                <input required type="time" value={form.startTime}
                                    onChange={(e) => update("startTime", e.target.value)} className={fieldClass} />
                            </label>
                        </div>
                    </fieldset>

                    <label className="block space-y-2 text-sm text-neutral-300">
                        <span>Notes (optional)</span>
                        <textarea rows={3} value={form.notes} placeholder="Anything your stylist should know?"
                            onChange={(e) => update("notes", e.target.value)} className={fieldClass} />
                    </label>
                </div>

                <aside className="h-fit rounded-2xl border border-[#2A2A2A] bg-[#161616] p-6 lg:sticky lg:top-24">
                    <h2 className="font-serif text-xl font-semibold">Your booking</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        {[
                            ["Service", selected?.name],
                            ["Date", form.appointmentDate],
                            ["Time", form.startTime],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4">
                                <dt className="text-neutral-400">{label}</dt>
                                <dd className="text-right">{value || "Not chosen"}</dd>
                            </div>
                        ))}
                        <div className="flex justify-between gap-4 border-t border-[#2A2A2A] pt-3 text-base font-semibold">
                            <dt>Price</dt>
                            <dd className="text-[#D6A84F]">{selected ? formatPrice(selected.price) : "—"}</dd>
                        </div>
                    </dl>

                    {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
                    {success && <p role="status" className="mt-4 text-sm text-green-400">{success}</p>}

                    <button
                        type="submit"
                        disabled={loading || services.length === 0}
                        className="mt-6 h-12 w-full rounded-full bg-[#E5A83B] text-sm font-semibold text-[#0A0A0A] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Confirming..." : "Confirm booking"}
                    </button>
                </aside>
            </form>
        </div>
    )
}