"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import {
    ArrowLeft,
    CalendarDays,
    LayoutDashboard,
    LogOut,
    Scissors,
    Settings,
    User,
} from "lucide-react"
import { signOut, useSession } from "@/lib/auth/auth-client"

// "Home" is no longer a menu item: it leaves the dashboard, so it lives in the footer
const items = [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { title: "My Profile", href: `/dashboard/profile`, icon: User },
    { title: "My Services", href: "/dashboard/services", icon: Scissors },
    // { title: "My Bookings", href: "/dashboard/bookings", icon: CalendarDays },
    // { title: "Settings", href: "/dashboard/settings", icon: Settings },
]

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const pathname = usePathname()
    const { data: session } = useSession()

    // The longest matching href wins, so /dashboard/profile highlights
    // "My Profile" only, and "Overview" is active only on /dashboard itself.
    const activeHref = items
        .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
        .sort((a, b) => b.href.length - a.href.length)[0]?.href

    const currentTitle = items.find((item) => item.href === activeHref)?.title ?? "Dashboard"

    const handleSignOut = async () => {
        const result = await signOut()
        if (result.error) {
            alert("Failed to sign out")
            return
        }

        router.push("/")
        router.refresh()
    }

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader className="border-b border-[#2A2A2A] bg-[#111111] px-4 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D6A84F]/15 text-[#D6A84F]">
                            <Scissors className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-white">Dashboard</p>
                            <p className="text-xs text-neutral-400">Manage your business</p>
                        </div>
                    </div>
                </SidebarHeader>

                <SidebarContent className="bg-[#111111] px-2 py-3">
                    <SidebarGroup>
                        <SidebarGroupLabel className="text-neutral-500">Manage</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {items.map((item) => {
                                    const Icon = item.icon
                                    const isActive = item.href === activeHref

                                    return (
                                        <SidebarMenuItem key={item.href}>
                                            <SidebarMenuButton
                                                isActive={isActive}
                                                aria-current={isActive ? "page" : undefined}
                                                tooltip={item.title}
                                                className={`relative h-11 rounded-lg px-3 transition-colors ${
                                                    isActive
                                                        ? "bg-[#D6A84F]/15 text-[#D6A84F] before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-[#D6A84F] hover:bg-[#D6A84F]/20 hover:text-[#D6A84F]"
                                                        : "text-neutral-400 hover:bg-white/5 hover:text-white"
                                                }`}
                                                render={<Link href={item.href} />}
                                            >
                                                <Icon className="h-4 w-4" />
                                                <span>{item.title}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    )
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter className="gap-3 border-t border-[#2A2A2A] bg-[#111111] p-4">
                    {session && (
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D6A84F] text-sm font-semibold text-[#0A0A0A]">
                                {session.user.name?.[0]?.toUpperCase() ?? "?"}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">{session.user.name}</p>
                                <p className="truncate text-xs text-neutral-400">{session.user.email}</p>
                            </div>
                        </div>
                    )}

                    <Link
                        href="/"
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to website
                    </Link>

                    <button
                        onClick={handleSignOut}
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-[#2A2A2A] py-2.5 text-sm text-neutral-300 transition-colors hover:border-[#D6A84F] hover:text-[#D6A84F]"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign out
                    </button>
                </SidebarFooter>
            </Sidebar>

            <main className="min-h-dvh min-w-0 flex-1 bg-[#0A0A0A] text-white">
                <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-[#2A2A2A] bg-[#0A0A0A]/90 px-4 py-3 backdrop-blur">
                    <SidebarTrigger className="text-neutral-400 hover:bg-white/5 hover:text-white" />
                    <p className="font-serif text-lg font-semibold">{currentTitle}</p>
                </header>
                <div className="p-6">{children}</div>
            </main>
        </SidebarProvider>
    )
}