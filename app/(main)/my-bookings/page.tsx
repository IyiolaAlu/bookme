import Link from "next/link"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"
import { formatInTimeZone } from "date-fns-tz"
import { isValidObjectId, Types } from "mongoose"

import Spinner from "@/components/Spinner"
import { getSession } from "@/lib/auth/auth"
import connectDB from "@/lib/db"
import { Booking, Service, Stylist } from "@/models"

const TIME_ZONE = "Africa/Lagos"

interface BookingRow {
    _id: Types.ObjectId
    stylistId: Types.ObjectId
    serviceId: Types.ObjectId
    appointmentDate: Date
    startTime: string
    endTime: string
    status: "pending" | "confirmed" | "cancelled" | "completed"
    price: number
    notes?: string
}

const statusStyles: Record<BookingRow["status"], string> = {
    pending: "bg-amber-500/10 text-amber-300",
    confirmed: "bg-blue-500/10 text-blue-300",
    completed: "bg-green-500/10 text-green-300",
    cancelled: "bg-red-500/10 text-red-300",
}

// "yyyy-MM-dd HH:mm" in Lagos time, so strings can be compared directly
const nowInLagos = () => formatInTimeZone(new Date(), TIME_ZONE, "yyyy-MM-dd HH:mm")
const at = (date: Date, time: string) =>
    `${formatInTimeZone(date, TIME_ZONE, "yyyy-MM-dd")} ${time}`

const canCancel = (b: BookingRow) =>
    (b.status === "pending" || b.status === "confirmed") &&
    at(b.appointmentDate, b.startTime) > nowInLagos()

async function cancelBooking(formData: FormData) {
    "use server"
    const session = await getSession()
    if (!session) redirect("/login")

    const id = String(formData.get("bookingId"))
    if (!isValidObjectId(id)) return

    await connectDB()
    // customerId in the query stops people cancelling other people's bookings
    const booking = await Booking.findOne({ _id: id, customerId: session.user.id })
    if (!booking || !canCancel(booking)) return

    booking.status = "cancelled"
    await booking.save()
    revalidatePath("/my-bookings")
}

async function BookingList() {
    await connection()
    const session = await getSession()
    if (!session) redirect("/login?callbackUrl=/my-bookings")

    await connectDB()
    const bookings = (await Booking.find({ customerId: session.user.id })
        .sort({ appointmentDate: 1, startTime: 1 })
        .lean()) as unknown as BookingRow[]

    if (bookings.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-[#2A2A2A] px-6 py-16 text-center">
                <p className="font-serif text-xl">No bookings yet</p>
                <p className="mt-2 text-sm text-neutral-400">Find a stylist and book your first appointment.</p>
                <Link href="/stylists" className="mt-6 inline-flex rounded-full bg-[#E5A83B] px-6 py-3 text-sm font-semibold text-black">
                    Find a stylist
                </Link>
            </div>
        )
    }

    const [services, stylists] = await Promise.all([
        Service.find({ _id: { $in: bookings.map((b) => b.serviceId) } }).select("name").lean(),
        Stylist.find({ _id: { $in: bookings.map((b) => b.stylistId) } }).select("businessName location").lean(),
    ])
    const serviceMap = new Map(services.map((s) => [String(s._id), s]))
    const stylistMap = new Map(stylists.map((s) => [String(s._id), s]))

    const isUpcoming = (b: BookingRow) =>
        (b.status === "pending" || b.status === "confirmed") &&
        at(b.appointmentDate, b.endTime) > nowInLagos()

    const groups = [
        { title: "Upcoming", items: bookings.filter(isUpcoming), empty: "Nothing coming up." },
        { title: "Past and cancelled", items: bookings.filter((b) => !isUpcoming(b)).reverse(), empty: "Nothing here yet." },
    ]

    return (
        <div className="space-y-12">
            {groups.map((group) => (
                <section key={group.title}>
                    <h2 className="mb-4 font-serif text-2xl font-semibold">{group.title}</h2>
                    {group.items.length === 0 && <p className="text-sm text-neutral-400">{group.empty}</p>}
                    <ul className="space-y-3">
                        {group.items.map((booking) => {
                            const stylist = stylistMap.get(String(booking.stylistId))
                            return (
                                <li key={String(booking._id)} className="rounded-xl border border-[#2A2A2A] bg-[#161616] p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="font-semibold">
                                                {serviceMap.get(String(booking.serviceId))?.name ?? "Service"}
                                            </p>
                                            <p className="mt-1 text-sm text-neutral-400">
                                                {stylist ? `${stylist.businessName}, ${stylist.location}` : "Stylist unavailable"}
                                            </p>
                                        </div>
                                        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[booking.status]}`}>
                                            {booking.status}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                                        <p>
                                            {formatInTimeZone(booking.appointmentDate, TIME_ZONE, "EEE, d MMM yyyy")}, {booking.startTime} – {booking.endTime}
                                        </p>
                                        <p className="font-semibold text-[#D6A84F]">₦{booking.price.toLocaleString("en-NG")}</p>
                                    </div>

                                    {canCancel(booking) && (
                                        <details className="mt-4 border-t border-[#2A2A2A] pt-3 text-sm">
                                            <summary className="cursor-pointer text-neutral-400 hover:text-white">Cancel booking</summary>
                                            <form action={cancelBooking} className="mt-3">
                                                <input type="hidden" name="bookingId" value={String(booking._id)} />
                                                <button className="rounded-full border border-red-500/50 px-4 py-2 text-red-300 hover:bg-red-500/10">
                                                    Yes, cancel it
                                                </button>
                                            </form>
                                        </details>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                </section>
            ))}
        </div>
    )
}

export default function MyBookings() {
    return (
        <main className="min-h-screen bg-[#0A0A0A] text-white">
            <div className="mx-auto max-w-3xl px-5 pb-24 pt-28">
                <h1 className="mb-8 font-serif text-4xl font-semibold">My bookings</h1>
                <Suspense fallback={<Spinner label="Loading your bookings..." />}>
                    <BookingList />
                </Suspense>
            </div>
        </main>
    )
}