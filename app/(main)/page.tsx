import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { ArrowRight, Scissors } from "lucide-react"

import Spinner from "@/components/Spinner"
import StylistsList from "@/components/StylistLists"

const steps = [
    { title: "Choose a stylist", text: "Compare services, prices, photos and opening hours." },
    { title: "Pick a time", text: "Select a service, date and start time that suit you." },
    { title: "Show up and look good", text: "Keep track of your appointment under My bookings." },
]

export default function Home() {
    return (
        <main className="bg-[#0A0A0A] text-white">
            <section className="relative flex min-h-[80dvh] items-end">
                <Image
                    src="/images/black.jpg"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/70 to-[#0A0A0A]/30" />

                <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-32">
                    <h1 className="max-w-3xl font-serif text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
                        Your next fresh cut in <span className="text-[#D6A84F]">Nigeria</span>
                    </h1>
                    <p className="mt-5 max-w-xl text-lg text-neutral-300">
                        Find barbers and hairstylists, see their prices and book an appointment online.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href="/stylists"
                            className="inline-flex items-center gap-2 rounded-full bg-[#E5A83B] px-6 py-3.5 text-sm font-semibold text-[#0A0A0A] transition hover:brightness-110"
                        >
                            Find a stylist
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/dashboard/profile"
                            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold transition hover:border-[#D6A84F] hover:text-[#D6A84F]"
                        >
                            <Scissors className="h-4 w-4" />
                            Become a stylist
                        </Link>
                    </div>
                </div>
            </section>

            <section className="border-y border-[#2A2A2A] bg-[#111111]">
                <ol className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-3">
                    {steps.map((step, index) => (
                        <li key={step.title} className="flex gap-4">
                            <span aria-hidden className="font-serif text-4xl text-[#D6A84F]">{index + 1}</span>
                            <div>
                                <h2 className="font-semibold">{step.title}</h2>
                                <p className="mt-1 text-sm leading-6 text-neutral-400">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-20">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                    <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Meet the stylists</h2>
                    <Link href="/stylists" className="text-sm text-[#D6A84F] hover:underline">
                        View all
                    </Link>
                </div>
                <Suspense fallback={<Spinner label="Loading stylists..." />}>
                    <StylistsList />
                </Suspense>
            </section>
        </main>
    )
}