import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { isValidObjectId } from "mongoose"
import { connection } from "next/server"
import { Suspense } from "react"

import Spinner from "@/components/Spinner"
import StylistProfileCard from "@/components/StylistProfileCard"
import connectDB from "@/lib/db"
import { Service, Stylist } from "@/models"

type Props = { params: Promise<{ id: string }> }

async function StylistData({ params }: Props) {
    await connection()
    const { id } = await params
    await connectDB()

    // an invalid id would otherwise make findById throw
    const stylistData = isValidObjectId(id)
        ? await Stylist.findById(id).lean()
        : null

    if (!stylistData) {
        return (
            <div className="rounded-xl border border-dashed border-[#2A2A2A] px-6 py-16 text-center">
                <h1 className="font-serif text-2xl font-semibold">Stylist not found</h1>
                <p className="mt-2 text-sm text-neutral-400">
                    This profile may have been removed. Choose another stylist from the list.
                </p>
            </div>
        )
    }

    const serviceData = await Service.find({ stylistId: id }).lean()
    const stylist = JSON.parse(JSON.stringify(stylistData))
    const services = JSON.parse(JSON.stringify(serviceData))

    return (
        <StylistProfileCard
            key={stylist._id}
            stylistId={stylist._id}
            photos={stylist.photos}
            location={stylist.location}
            businessName={stylist.businessName}
            workingHours={stylist.workingHours}
            services={services}
        />
    )
}

export default function StylistProfile({ params }: Props) {
    return (
        <main className="min-h-screen bg-[#0A0A0A] text-white">
            <div className="mx-auto max-w-5xl px-5 pb-24 pt-28">
                <Link
                    href="/stylists"
                    className="mb-8 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-[#D6A84F]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    All stylists
                </Link>

                <Suspense fallback={<Spinner label="Loading stylist..." />}>
                    <StylistData params={params} />
                </Suspense>
            </div>
        </main>
    )
}