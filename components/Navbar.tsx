"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"
import { useState } from "react"
import { signOut, useSession } from "@/lib/auth/auth-client"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Stylists", href: "/stylists" },
    // { name: "About", href: "/about" },
    { name: "Dashboard", href: "/dashboard" },
]

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()
    const router = useRouter()
    const { data: session, isPending } = useSession()

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href)

    const handleSignOut = async () => {
        const result = await signOut()
        if (result.error) {
            alert("Failed to sign out")
            return
        }
        setIsOpen(false)
        router.push("/")
        router.refresh() // re-run server components so they see the signed-out session
    }

    const initial = session?.user.name?.[0]?.toUpperCase() ?? "?"

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-[#2A2A2A] bg-[#0A0A0A]/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">

                <Link href="/" className="flex shrink-0 items-center">
                    <Image
                        src="/images/logo.svg"
                        alt="Home"
                        width={180}
                        height={60}
                        priority
                        className="h-8 w-auto object-contain"
                    />
                </Link>

                {/* Desktop links */}
                <div className="hidden items-center gap-9 md:flex">
                    {navLinks.map((link) => {
                        const active = isActive(link.href)
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                aria-current={active ? "page" : undefined}
                                className={`relative py-1 text-sm transition-colors ${
                                    active
                                        ? "text-white after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-[#D6A84F]"
                                        : "text-neutral-400 hover:text-white"
                                }`}
                            >
                                {link.name}
                            </Link>
                        )
                    })}
                </div>

                {/* Desktop auth */}
                <div className="hidden items-center gap-3 md:flex">
                    {isPending ? (
                        <div className="h-9 w-36 animate-pulse rounded-full bg-[#161616]" />
                    ) : session ? (
                        <>
                            <Link
                                href="/my-bookings"
                                className="rounded-full border border-[#D6A84F] px-5 py-2 text-sm font-semibold text-[#D6A84F] transition hover:bg-[#D6A84F] hover:text-[#0A0A0A]"
                            >
                                My Bookings
                            </Link>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    aria-label="Account menu"
                                    className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#E5A83B]"
                                >
                                    <Avatar>
                                        <AvatarFallback className="bg-[#D6A84F] font-semibold text-[#0A0A0A]">
                                            {initial}
                                        </AvatarFallback>
                                    </Avatar>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-56 border border-[#2A2A2A] bg-[#161616] text-white"
                                >
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel>
                                            <span className="block text-sm font-medium text-white">
                                                {session.user.name}
                                            </span>
                                            <span className="block text-xs font-normal text-neutral-400">
                                                {session.user.email}
                                            </span>
                                        </DropdownMenuLabel>
                                    </DropdownMenuGroup>
                                    <DropdownMenuSeparator className="bg-[#2A2A2A]" />
                                    <DropdownMenuItem onClick={handleSignOut}>
                                        <LogOut className="h-4 w-4" />
                                        Sign out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="px-3 py-2 text-sm text-neutral-300 transition-colors hover:text-white"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/sign-up"
                                className="rounded-full bg-[#E5A83B] px-5 py-2 text-sm font-semibold text-[#0A0A0A] transition hover:brightness-110"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="text-white md:hidden"
                    aria-label="Toggle navigation menu"
                    aria-expanded={isOpen}
                >
                    {isOpen ? <X size={26} /> : <Menu size={26} />}
                </button>
            </div>

            {/* Mobile menu */}
            {isOpen && (
                <div className="border-t border-[#2A2A2A] bg-[#0A0A0A] px-6 py-5 md:hidden">
                    <div className="flex flex-col">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                aria-current={isActive(link.href) ? "page" : undefined}
                                className={`border-b border-[#2A2A2A] py-3 text-sm ${
                                    isActive(link.href) ? "font-medium text-[#D6A84F]" : "text-neutral-300"
                                }`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {!isPending && (
                        <div className="mt-5 space-y-3">
                            {session ? (
                                <>
                                    <p className="text-sm text-neutral-400">
                                        Signed in as <span className="text-white">{session.user.name}</span>
                                    </p>
                                    <Link
                                        href="/my-bookings"
                                        onClick={() => setIsOpen(false)}
                                        className="block rounded-full bg-[#E5A83B] py-3 text-center text-sm font-semibold text-[#0A0A0A]"
                                    >
                                        My Bookings
                                    </Link>
                                    <button
                                        onClick={handleSignOut}
                                        className="w-full rounded-full border border-[#2A2A2A] py-3 text-sm text-neutral-300"
                                    >
                                        Sign out
                                    </button>
                                </>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    <Link
                                        href="/login"
                                        onClick={() => setIsOpen(false)}
                                        className="rounded-full border border-[#2A2A2A] py-3 text-center text-sm text-white"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/sign-up"
                                        onClick={() => setIsOpen(false)}
                                        className="rounded-full bg-[#E5A83B] py-3 text-center text-sm font-semibold text-[#0A0A0A]"
                                    >
                                        Sign up
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </nav>
    )
}