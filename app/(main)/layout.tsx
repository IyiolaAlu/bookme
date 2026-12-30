
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import FooterPage from "@/components/Footer";

export default function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Suspense fallback={<nav className="h-16" />}>
        <Navbar />
      </Suspense>

      {children}

      <FooterPage />
    </>
  );
}
