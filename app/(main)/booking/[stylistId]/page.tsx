import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { isValidObjectId } from "mongoose"
import { connection } from "next/server"
import { Suspense } from "react"

import BookingPage from "@/components/BookingPage"
import Spinner from "@/components/Spinner"
import { getSession } from "@/lib/auth/auth"
import connectDB from "@/lib/db"
import { Service, Stylist } from "@/models"

type Props = { params: Promise<{ stylistId: string }> }

async function BookingData({ params }: Props) {
    await connection()
    const { stylistId } = await params

    const session = await getSession()
    if (!session) {
        redirect(`/login?callbackUrl=${encodeURIComponent(`/booking/${stylistId}`)}`)
    }

    await connectDB()
    const stylistData = isValidObjectId(stylistId)
        ? await Stylist.findById(stylistId).lean()
        : null

    if (!stylistData) {
        return (
            <div className="px-5 py-16 text-center">
                <h1 className="font-serif text-2xl font-semibold">Stylist not found</h1>
                <p className="mt-2 text-sm text-neutral-400">
                    Go back to the list and choose another stylist.
                </p>
            </div>
        )
    }

    const serviceData = await Service.find({ stylistId }).lean()

    return (
        <BookingPage
            stylistId={stylistId}
            stylistData={JSON.parse(JSON.stringify(stylistData))}
            services={JSON.parse(JSON.stringify(serviceData))}
        />
    )
}

export default function BookAppointment({ params }: Props) {
    return (
        <main className="min-h-screen bg-[#0A0A0A] pt-20 text-white">
            <div className="mx-auto max-w-5xl px-5">
                <Link
                    href="/stylists"
                    className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-[#D6A84F]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    All stylists
                </Link>
            </div>

            <Suspense fallback={<Spinner label="Loading booking page..." />}>
                <BookingData params={params} />
            </Suspense>
        </main>
    )
}