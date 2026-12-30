import { connection } from "next/server";
import { Suspense } from "react";
async function FooterComponent() {
    await connection()
    return (
        <footer className="border-t border-zinc-800 bg-[#0A0A0A] px-6 py-8">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
                <div className="text-center sm:text-left">
                    <p className="text-sm font-semibold text-white">
                        Iyiola Alu
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                        Building useful things for the web.
                    </p>
                </div>

                <div className="flex items-center gap-5 text-sm text-zinc-400">
                    <a
                        href="https://github.com/IyiolaAlu"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-white"
                    >
                        GitHub
                    </a>

                    <a
                        href="https://linkedin.com/in/alu-iyiola-a86bb1218"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-white"
                    >
                        LinkedIn
                    </a>
                </div>

                <p className="text-xs text-zinc-500">
                    © {new Date().getFullYear()} Iyiola Alu. All rights reserved.
                </p>
            </div>
        </footer>
    );
}
export default function FooterPage() {
    return(
        <Suspense>
        <FooterComponent />
    </Suspense>
    )
}