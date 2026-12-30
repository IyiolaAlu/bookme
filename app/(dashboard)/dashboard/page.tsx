import Link from "next/link"
import mongoose from "mongoose"
import { redirect } from "next/navigation"
import { formatInTimeZone, fromZonedTime } from "date-fns-tz"
import { Suspense } from "react"

import Spinner from "@/components/Spinner"
import connectDB from "@/lib/db"
import { getSession } from "@/lib/auth/auth"
import { Booking, Service, Stylist } from "@/models"

const TIME_ZONE = "Africa/Lagos"

const formatMoney = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
    }).format(amount)

const statusStyles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-300",
    confirmed: "bg-blue-500/10 text-blue-300",
    completed: "bg-green-500/10 text-green-300",
    cancelled: "bg-red-500/10 text-red-300",
}

const panel = "rounded-2xl border border-[#2A2A2A] bg-[#161616]"
const goldButton = "inline-flex rounded-full bg-[#E5A83B] px-6 py-3 text-sm font-semibold text-[#0A0A0A] hover:brightness-110"
const plainButton = "inline-flex rounded-full border border-[#2A2A2A] px-6 py-3 text-sm font-medium text-white hover:bg-[#161616]"

async function DashOverview() {
    await connectDB()
    const session = await getSession()
    if (!session) redirect("/login")

    const stylist = await Stylist.findOne({ userId: session.user.id }).lean()

    if (!stylist) {
        return (
            <div className={`${panel} mx-auto max-w-xl p-8 text-center`}>
                <h1 className="font-serif text-2xl font-semibold text-white">Set up your business profile</h1>
                <p className="mt-2 text-sm text-neutral-400">
                    Create your stylist profile to start managing bookings and services.
                </p>
                <Link href="/dashboard/profile" className={`${goldButton} mt-6`}>Create profile</Link>
            </div>
        )
    }

    const stylistId = stylist._id

    const now = new Date()
    const today = formatInTimeZone(now, TIME_ZONE, "yyyy-MM-dd")
    const tomorrow = formatInTimeZone(new Date(now.getTime() + 24 * 60 * 60 * 1000), TIME_ZONE, "yyyy-MM-dd")
    const currentTime = formatInTimeZone(now, TIME_ZONE, "HH:mm")
    const todayStart = fromZonedTime(`${today}T00:00:00`, TIME_ZONE)
    const tomorrowStart = fromZonedTime(`${tomorrow}T00:00:00`, TIME_ZONE)

    const upcomingFilter = {
        stylistId,
        status: { $in: ["pending", "confirmed"] },
        $or: [
            { appointmentDate: { $gte: tomorrowStart } },
            {
                appointmentDate: { $gte: todayStart, $lt: tomorrowStart },
                startTime: { $gte: currentTime },
            },
        ],
    }

    const [totalBookings, totalCustomers, earningsResult, upcomingCount, recentBookings, upcomingBookings] =
        await Promise.all([
            Booking.countDocuments({ stylistId }),
            Booking.distinct("customerId", { stylistId }),
            Booking.aggregate([
                { $match: { stylistId, status: "completed" } },
                { $group: { _id: null, total: { $sum: "$price" } } },
            ]),
            Booking.countDocuments(upcomingFilter),
            Booking.find({ stylistId }).sort({ createdAt: -1 }).limit(5).lean(),
            Booking.find(upcomingFilter).sort({ appointmentDate: 1, startTime: 1 }).limit(5).lean(),
        ])

    const totalEarnings = earningsResult[0]?.total ?? 0
    const allBookings = [...recentBookings, ...upcomingBookings]

    const services = await Service.find({ _id: { $in: allBookings.map((b) => b.serviceId) } })
        .select("name")
        .lean()
    const serviceMap = new Map(services.map((s) => [String(s._id), s.name]))

    const db = mongoose.connection.db
    if (!db) throw new Error("Database connection not available")

    // Better Auth's MongoDB adapter stores the user id as _id
    const customerIds = allBookings
        .map((b) => String(b.customerId))
        .filter((id) => mongoose.isValidObjectId(id))
        .map((id) => new mongoose.Types.ObjectId(id))
    const users = await db.collection("user").find({ _id: { $in: customerIds } }).toArray()
    const customerMap = new Map(users.map((u) => [String(u._id), String(u.name ?? "Customer")]))

    const stats = [
        { title: "Total earnings", value: formatMoney(totalEarnings), note: "From completed bookings" },
        { title: "Upcoming", value: upcomingCount.toLocaleString(), note: "Pending and confirmed" },
        { title: "Total bookings", value: totalBookings.toLocaleString(), note: "All time" },
        { title: "Customers", value: totalCustomers.length.toLocaleString(), note: "Unique customers" },
    ]

    const lists = [
        { title: "Upcoming bookings", items: upcomingBookings, empty: "No upcoming bookings yet." },
        { title: "Recent bookings", items: recentBookings, empty: "No bookings yet." },
    ]

    return (
        <div className="mx-auto w-full max-w-7xl space-y-8 text-white">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-neutral-400">Welcome back,</p>
                    <h1 className="mt-1 font-serif text-3xl font-semibold">{stylist.businessName}</h1>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link href="/dashboard/services/new" className={goldButton}>Add service</Link>
                    <Link href="/dashboard/profile" className={plainButton}>Edit profile</Link>
                </div>
            </div>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#2A2A2A] bg-[#2A2A2A] xl:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.title} className="bg-[#161616] p-5">
                        <dt className="text-sm text-neutral-400">{stat.title}</dt>
                        <dd className="mt-2 break-words text-2xl font-bold">{stat.value}</dd>
                        <dd className="mt-1 text-xs text-neutral-500">{stat.note}</dd>
                    </div>
                ))}
            </dl>

            <div className="grid gap-6 xl:grid-cols-2">
                {lists.map((list) => (
                    <section key={list.title} className={`${panel} p-5`}>
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="font-serif text-xl font-semibold">{list.title}</h2>
                            <Link href="/dashboard/bookings" className="text-sm text-[#D6A84F] hover:underline">View all</Link>
                        </div>

                        {list.items.length === 0 && (
                            <p className="py-10 text-center text-sm text-neutral-400">{list.empty}</p>
                        )}

                        <ul className="mt-3 divide-y divide-[#2A2A2A]">
                            {list.items.map((booking) => (
                                <li key={String(booking._id)} className="flex flex-wrap items-center justify-between gap-3 py-4">
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {customerMap.get(String(booking.customerId)) ?? "Customer"}
                                        </p>
                                        <p className="mt-1 text-sm text-neutral-400">
                                            {serviceMap.get(String(booking.serviceId)) ?? "Service"}
                                        </p>
                                        <p className="mt-1 text-xs text-neutral-500">
                                            {formatInTimeZone(booking.appointmentDate, TIME_ZONE, "d MMM yyyy")}, {booking.startTime}
                                        </p>
                                    </div>
                                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[booking.status] ?? ""}`}>
                                        {booking.status}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    )
}

export default function DashboardOverview() {
    return (
        <Suspense fallback={<Spinner label="Loading your dashboard..." />}>
            <DashOverview />
        </Suspense>
    )
}