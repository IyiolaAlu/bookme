import { Loader2 } from "lucide-react"

export default function Spinner({ label = "Loading..." }: { label?: string }) {
    return (
        <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
            <Loader2 aria-hidden className="h-8 w-8 animate-spin text-[#D6A84F]" />
            <p className="text-sm text-neutral-500">{label}</p>
        </div>
    )
}