"use client"

import Image from "next/image"
import { Pencil, MapPin, Camera } from "lucide-react"

interface DayHours {
    open: string
    close: string
    isOpen: boolean
}

type Day =
    | "monday" | "tuesday" | "wednesday" | "thursday"
    | "friday" | "saturday" | "sunday"

interface StylistProfileProps {
    businessName: string
    location: string
    bio?: string
    photos: string[]
    businessType: string
    workingHours: Record<Day, DayHours>
    onEdit?: () => void
}

const days: Day[] = [
    "monday", "tuesday", "wednesday", "thursday",
    "friday", "saturday", "sunday",
]

const panel = "rounded-2xl border border-[#2A2A2A] bg-[#161616] p-5 sm:p-6"

export default function DashboardProfilePage({
    businessName,
    location,
    bio,
    photos = [],
    businessType,
    workingHours,
    onEdit,
}: StylistProfileProps) {
    return (
        <div className="mx-auto w-full max-w-3xl space-y-6 text-white">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">My profile</h1>
                    <p className="mt-1 text-sm text-neutral-400">How customers see your business.</p>
                </div>
                <button
                    type="button"
                    onClick={onEdit}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E5A83B] px-6 text-sm font-semibold text-[#0A0A0A] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <Pencil className="h-4 w-4" />
                    Edit profile
                </button>
            </header>

            <section className="overflow-hidden rounded-2xl border border-[#2A2A2A] bg-[#161616]">
                {photos[0] ? (
                    <div className="relative h-56 sm:h-72">
                        <Image
                            src={photos[0]}
                            alt={`${businessName} main photo`}
                            fill
                            sizes="(max-width: 768px) 100vw, 768px"
                            className="object-cover"
                        />
                    </div>
                ) : (
                    <div className="flex h-40 flex-col items-center justify-center gap-2 bg-[#111111] text-sm text-neutral-400">
                        <Camera className="h-6 w-6 text-[#D6A84F]" />
                        No photos yet
                    </div>
                )}

                <div className="p-5 sm:p-6">
                    <p className="text-sm capitalize text-[#D6A84F]">{businessType}</p>
                    <h2 className="mt-1 font-serif text-2xl font-semibold">{businessName}</h2>
                    <p className="mt-2 flex items-center gap-2 text-sm text-neutral-400">
                        <MapPin className="h-4 w-4 shrink-0 text-[#D6A84F]" />
                        {location}
                    </p>
                    {bio && <p className="mt-4 leading-7 text-neutral-300">{bio}</p>}
                </div>
            </section>

            {photos.length > 1 && (
                <section className={panel}>
                    <h2 className="mb-4 font-serif text-xl font-semibold">More photos</h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {photos.slice(1).map((photo, index) => (
                            <div key={photo} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#111111]">
                                <Image
                                    src={photo}
                                    alt={`${businessName} photo ${index + 2}`}
                                    fill
                                    sizes="(max-width: 640px) 50vw, 240px"
                                    className="object-cover"
                                />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className={panel}>
                <h2 className="mb-3 font-serif text-xl font-semibold">Working hours</h2>
                <dl className="divide-y divide-[#2A2A2A]">
                    {days.map((day) => {
                        const hours = workingHours?.[day]
                        return (
                            <div key={day} className="flex justify-between gap-4 py-3 text-sm">
                                <dt className="capitalize">{day}</dt>
                                <dd className={hours?.isOpen ? "text-neutral-300" : "text-neutral-500"}>
                                    {hours?.isOpen ? `${hours.open} – ${hours.close}` : "Closed"}
                                </dd>
                            </div>
                        )
                    })}
                </dl>
            </section>
        </div>
    )
}