import Image from "next/image"
import Link from "next/link"
import { Clock, MapPin } from "lucide-react"
import { formatInTimeZone } from "date-fns-tz"
import { getSession } from "@/lib/auth/auth"

interface ServiceType {
    _id: string
    name: string
    duration: string | number
    price: number
}

interface DayHours {
    open: string
    close: string
    isOpen: boolean
}

type Day =
    | "monday" | "tuesday" | "wednesday" | "thursday"
    | "friday" | "saturday" | "sunday"

type WorkingHours = Record<Day, DayHours>

interface StylistProfileCardProps {
    stylistId: string
    businessName: string
    location: string
    photos: string[]
    bio?: string
    workingHours: WorkingHours
    services: ServiceType[]
}

const days: Day[] = [
    "monday", "tuesday", "wednesday", "thursday",
    "friday", "saturday", "sunday",
]

const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(price)

const buttonClass =
    "flex h-12 w-full items-center justify-center rounded-full bg-[#E5A83B] px-6 text-sm font-semibold text-[#0A0A0A] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

export default async function StylistProfileCard({
    stylistId,
    businessName,
    location,
    photos = [],
    bio,
    workingHours,
    services,
}: StylistProfileCardProps) {
    const session = await getSession()
    const isCustomer = session?.user?.role === "customer"

    const now = new Date()
    const today = formatInTimeZone(now, "Africa/Lagos", "EEEE").toLowerCase() as Day
    const currentTime = formatInTimeZone(now, "Africa/Lagos", "HH:mm")
    const todayHours = workingHours?.[today]
    const isOpenNow =
        !!todayHours?.isOpen &&
        currentTime >= todayHours.open &&
        currentTime < todayHours.close

    const bookingPath = `/booking/${stylistId}`
    const bookingAction = isCustomer ? (
        <Link href={bookingPath} className={buttonClass}>
            Book appointment
        </Link>
    ) : !session ? (
        <Link
            href={`/login?callbackUrl=${encodeURIComponent(bookingPath)}`}
            className={buttonClass}
        >
            Sign in to book
        </Link>
    ) : (
        <p className="text-center text-sm text-neutral-400">
            Booking is available to customer accounts.
        </p>
    )

    const [cover, ...others] = photos

    return (
        <div className="pb-24 text-white lg:pb-0">
            {cover ? (
                <div className="space-y-3">
                    <div className="relative h-72 overflow-hidden rounded-2xl sm:h-96">
                        <Image
                            src={cover}
                            alt={`${businessName} main photo`}
                            fill
                            priority
                            sizes="(max-width: 1024px) 100vw, 1000px"
                            className="object-cover"
                        />
                    </div>
                    {others.length > 0 && (
                        <div className="flex gap-3 overflow-x-auto pb-2">
                            {others.map((photo, index) => (
                                <div
                                    key={`${photo}-${index}`}
                                    className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl sm:h-32 sm:w-44"
                                >
                                    <Image
                                        src={photo}
                                        alt={`${businessName} photo ${index + 2}`}
                                        fill
                                        sizes="176px"
                                        className="object-cover"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-[#2A2A2A] bg-[#111111] text-sm text-neutral-400">
                    No business photos yet
                </div>
            )}

            <header className="border-b border-[#2A2A2A] py-8">
                <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
                    {businessName}
                </h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-400">
                    <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#D6A84F]" />
                        {location}
                    </p>
                    <p className="flex items-center gap-2">
                        <span
                            aria-hidden
                            className={`h-2 w-2 rounded-full ${isOpenNow ? "bg-green-400" : "bg-red-400"}`}
                        />
                        {isOpenNow ? `Open now until ${todayHours.close}` : "Closed now"}
                    </p>
                </div>
                {bio && <p className="mt-5 max-w-2xl leading-7 text-neutral-300">{bio}</p>}
            </header>

            <div className="grid gap-10 pt-8 lg:grid-cols-[1fr_320px]">
                <div className="min-w-0 space-y-12">
                    <section>
                        <h2 className="font-serif text-2xl font-semibold">Services</h2>
                        {services.length > 0 ? (
                            <ul className="mt-3 divide-y divide-[#2A2A2A]">
                                {services.map((service) => (
                                    <li key={service._id} className="flex items-end gap-3 py-5">
                                        <div className="min-w-0">
                                            <h3 className="font-medium">{service.name}</h3>
                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
                                                <Clock className="h-3.5 w-3.5" />
                                                {service.duration} min
                                            </p>
                                        </div>
                                        <span
                                            aria-hidden
                                            className="mb-1.5 flex-1 border-b border-dotted border-neutral-700"
                                        />
                                        <p className="shrink-0 font-semibold text-[#D6A84F]">
                                            {formatPrice(service.price)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-4 text-sm text-neutral-400">
                                No services have been added yet.
                            </p>
                        )}
                    </section>

                    <section>
                        <h2 className="font-serif text-2xl font-semibold">Working hours</h2>
                        <dl className="mt-4 space-y-1">
                            {days.map((day) => {
                                const hours = workingHours?.[day]
                                const isToday = day === today
                                return (
                                    <div
                                        key={day}
                                        className={`flex justify-between gap-4 rounded-lg px-3 py-2.5 text-sm ${isToday ? "bg-[#161616] font-semibold text-[#D6A84F]" : "text-neutral-400"}`}
                                    >
                                        <dt className="capitalize">
                                            {day}
                                            {isToday && <span className="sr-only"> (today)</span>}
                                        </dt>
                                        <dd>
                                            {hours?.isOpen ? `${hours.open} – ${hours.close}` : "Closed"}
                                        </dd>
                                    </div>
                                )
                            })}
                        </dl>
                    </section>
                </div>

                <aside className="hidden h-fit rounded-2xl border border-[#2A2A2A] bg-[#161616] p-6 lg:sticky lg:top-24 lg:block">
                    <h2 className="font-serif text-xl font-semibold">Book an appointment</h2>
                    <p className="mb-6 mt-2 text-sm leading-6 text-neutral-400">
                        Choose a service, date and time. Availability is confirmed during booking.
                    </p>
                    {bookingAction}
                </aside>
            </div>

            {/* mobile: booking button stays within thumb reach */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#2A2A2A] bg-[#111111] px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
                {bookingAction}
            </div>
        </div>
    )
}