
import Spinner from "@/components/Spinner"
import StylistForm from "@/components/StylistForm"
import DashboardProfilePage from "@/components/StylistProfileDash"

import { getSession } from "@/lib/auth/auth"
import connectDB from "@/lib/db"
import { Service, Stylist } from "@/models"
import { redirect } from "next/navigation"
import { Suspense } from "react"


async function StylistP() {
    await connectDB()
    const session = await getSession()
    if (!session) {
        redirect('/login')
    }
    const stylistProfile = await Stylist.findOne({ userId: session?.user.id }).lean()
    const stylist = JSON.parse(JSON.stringify(stylistProfile))
    if (!stylist) return <StylistForm />

    const serviceData = await Service.find({ stylistId: stylist._id }).lean()
    const service = JSON.parse(JSON.stringify(serviceData))
    console.log(service);

    return (
        <div>


            <DashboardProfilePage
                key={stylist._id}
                businessType={stylist.businessType}
                photos={stylist.photos}
                location={stylist.location}
                businessName={stylist.businessName}
                workingHours={stylist.workingHours}

            />





        </div>
    )
}

export default function DashboardProfile() {



    return (
       <section>
            <Suspense fallback={<Spinner label="Loading profile..." />}>
                <StylistP />
            </Suspense>
        </section>
    )
}