"use client"

import { ReactNode, useState } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"

interface Item {
    id: string
    searchText: string
    card: ReactNode
}

export default function StylistSearch({ items }: { items: Item[] }) {
    const [query, setQuery] = useState("")

    // every word typed must appear somewhere in the stylist's details
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const results = items.filter((item) =>
        words.every((word) => item.searchText.includes(word))
    )

    return (
        <div>
            <div role="search" className="relative max-w-2xl">
                <Search
                    aria-hidden
                    className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#D6A84F]"
                />
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search stylist, service, or location"
                    placeholder="Search stylist, service, or location"
                    className="h-14 rounded-full border-[#2A2A2A] bg-[#161616] pl-14 pr-14 text-base text-white placeholder:text-neutral-500 focus-visible:border-[#D6A84F] focus-visible:ring-[#D6A84F]/30"
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 hover:bg-[#2A2A2A] hover:text-white focus-visible:outline-2 focus-visible:outline-[#D6A84F]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            <p aria-live="polite" className="mt-4 text-sm text-neutral-400">
                {results.length} {results.length === 1 ? "stylist" : "stylists"}
                {words.length > 0 && ` matching "${query.trim()}"`}
            </p>

            {results.length > 0 ? (
                <div className="mt-8 flex flex-wrap justify-center gap-6 sm:justify-start">
                    {results.map((item) => (
                        <div key={item.id}>{item.card}</div>
                    ))}
                </div>
            ) : (
                <div className="mt-8 rounded-xl border border-dashed border-[#2A2A2A] px-6 py-16 text-center">
                    <p className="font-serif text-xl text-white">
                        {items.length === 0 ? "No stylists yet" : "No stylists found"}
                    </p>
                    <p className="mt-2 text-sm text-neutral-400">
                        {items.length === 0
                            ? "Check back soon."
                            : "Try a different name, service, or area."}
                    </p>
                </div>
            )}
        </div>
    )
}