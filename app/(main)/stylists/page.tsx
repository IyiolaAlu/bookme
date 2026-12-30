import StylistCard from "@/components/StylistCard"
import Spinner from "@/components/Spinner"
import StylistSearch from "@/components/StylistSearch"
import connectDB from "@/lib/db"
import { Service, Stylist } from "@/models"
import { StylistTypes } from "@/models/ModelTypes"
import { connection } from "next/server"
import { Suspense } from "react"

// pulls the text out of strings, arrays and nested objects
const toText = (value: unknown): string =>
    value && typeof value === "object"
        ? Object.values(value).map(toText).join(" ")
        : String(value ?? "")

async function StylistList() {
    await connection()
    await connectDB()

    const [stylistsData, servicesData] = await Promise.all([
        Stylist.find().lean(),
        Service.find().select("name stylistId").lean(),
    ])

    const stylists = JSON.parse(JSON.stringify(stylistsData))
    const services = JSON.parse(JSON.stringify(servicesData))

    const items = stylists.map((stylist: StylistTypes) => {
        const { businessName, businessType, location } =
            stylist as unknown as Record<string, unknown>
        const serviceNames = services
            .filter((s: { stylistId: string }) => s.stylistId === String(stylist._id))
            .map((s: { name: string }) => s.name)

        return {
            id: String(stylist._id),
            searchText: toText([businessName, businessType, location, serviceNames]).toLowerCase(),
            card: <StylistCard {...stylist} />,
        }
    })

    return <StylistSearch items={items} />
}

export default function Stylists() {
    return (
        <main className="min-h-screen bg-[#0A0A0A] text-white">
            <div className="mx-auto max-w-7xl px-5 pb-24 pt-28">
                <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
                    Find your stylist
                </h1>
                <p className="mb-8 mt-3 max-w-xl text-neutral-400">
                    Browse barbers and hairstylists, then book a time that suits you.
                </p>

                <Suspense fallback={<Spinner label="Loading stylists..." />}>
                    <StylistList />
                </Suspense>
            </div>
        </main>
    )
}