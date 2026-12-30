
import Link from "next/link"
import { Plus, Scissors } from "lucide-react"
import connectDB from "@/lib/db"
import { Service, Stylist } from "@/models"
import { getSession } from "@/lib/auth/auth"
import { Suspense } from "react"
import Spinner from "@/components/Spinner"
import { redirect } from "next/navigation"

interface ServiceType {
    _id: string
    name: string
    duration: number
    price: number
}

const addButtonClass =
    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#E5A83B] px-6 text-sm font-semibold text-[#0A0A0A] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

async function ServicesPageSus() {
    await connectDB()
    const session = await getSession()
        if (!session) {
            redirect('/login')
        }
    const stylist = await Stylist.findOne({ userId: session?.user.id }).lean()
    if (!stylist) {
        return <div>You are not a Stylist</div>
    }
    const serviceData = await Service.find({ stylistId: stylist._id }).lean()
    const services = JSON.parse(JSON.stringify(serviceData))


    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-neutral-400">
                    These are the services clients can book with you.
                </p>
                {services.length > 0 && (
                    <Link href="/dashboard/services/new" className={addButtonClass}>
                        <Plus className="h-4 w-4" />
                        Add service
                    </Link>
                )}
            </div>

            {services.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-[#2A2A2A] bg-[#111111] px-6 py-14 text-center">
                    <Scissors className="h-6 w-6 text-[#D6A84F]" />
                    <p className="mt-4 font-serif text-xl font-semibold text-white">No services yet</p>
                    <p className="mt-1 max-w-sm text-sm text-neutral-400">
                        Add your first service so clients can start booking you.
                    </p>
                    <Link href="/dashboard/services/new" className={`${addButtonClass} mt-6`}>
                        <Plus className="h-4 w-4" />
                        Add service
                    </Link>
                </div>
            ) : (
                <ul className="divide-y divide-[#2A2A2A] rounded-xl border border-[#2A2A2A] bg-[#161616] px-5">
                    {services.map((service: ServiceType) => (
                        <li key={service._id} className="flex items-end gap-3 py-4">
                            <div className="min-w-0">
                                <p className="font-medium text-white">{service.name}</p>
                                <p className="text-xs text-neutral-400">{service.duration} minutes</p>
                            </div>
                            <span
                                aria-hidden
                                className="mb-1.5 flex-1 border-b border-dotted border-neutral-700"
                            />
                            <p className="font-semibold text-[#D6A84F]">
                                ₦{service.price.toLocaleString("en-NG")}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
export default async function ServicesPage() {
return(
    <Suspense fallback={<Spinner label="Loading profile..." />}>
    <ServicesPageSus/>
</Suspense>
)
    
}