import { StylistTypes } from "@/models/ModelTypes"
import Image from "next/image"
import { formatInTimeZone } from "date-fns-tz"
import Link from "next/link"
import { MapPin } from "lucide-react"

export default function StylistCard({ _id, businessName, businessType, location, workingHours, photos, bio }: StylistTypes) {
    const now = new Date();
    const timeZone = "Africa/Lagos";

    const todayName = formatInTimeZone(
        now,
        timeZone,
        "EEEE"
    ).toLowerCase() as keyof typeof workingHours;

    const currentTime = formatInTimeZone(now, timeZone, "HH:mm");

    const todayConfig = workingHours?.[todayName];

    const isOpen = todayConfig?.isOpen
        ? currentTime >= todayConfig.open && currentTime < todayConfig.close
        : false;

    return (
        <Link
            href={`/stylists/${_id}`}
            className="group block w-1/4 min-w-65 grow overflow-hidden rounded-2xl bg-[#161616] transition-colors hover:border-[#D6A84F]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A83B]"
        >
            <div className="relative h-56 w-full bg-[#111111] sm:h-64">
                {photos && photos.length > 0 ? (
                    <Image
                        unoptimized={true}
                        src={photos[0]}
                        alt={businessName}
                        fill
                        sizes="20vw"
                        className="object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-base text-neutral-500">No Image</div>
                )}

                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A]/80 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
                    <span
                        aria-hidden
                        className={`h-2 w-2 rounded-full ${isOpen ? "bg-green-400" : "bg-red-400"}`}
                    />
                    {isOpen ? "Open now" : "Closed"}
                </span>

                {photos && photos.length > 1 && (
                    <span className="absolute bottom-4 right-4 rounded-full bg-[#0A0A0A]/80 px-3.5 py-1.5 text-sm text-white backdrop-blur-sm">
                        +{photos.length - 1} more
                    </span>
                )}
            </div>

            <div className="space-y-3 p-6">
                <div className="flex items-baseline justify-between gap-3">
                    <h4 className="font-serif text-xl font-semibold text-white sm:text-2xl">{businessName}</h4>
                    <span className="shrink-0 text-sm capitalize text-[#D6A84F]">{businessType}</span>
                </div>
                <p className="flex items-center gap-2 text-base text-neutral-400">
                    <MapPin className="h-4 w-4 shrink-0" />
                    {location}
                </p>
                <p className="line-clamp-2 text-base text-neutral-500">{bio || "No bio provided."}</p>
            </div>
        </Link>
    )
}