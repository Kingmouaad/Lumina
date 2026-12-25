import type { Metadata, Viewport } from "next";
import { Imbue, Literata, Noto_Naskh_Arabic, Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/account-menu";
import { Logo, Mark } from "@/components/logo";
import { TopicNav } from "@/components/topic-nav";
import { getUser } from "@/server/session";
import "./globals.css";

// Arabic letters come from Noto Naskh. It is loaded only on pages that need it.
const imbue = Imbue({ subsets: ["latin"], axes: ["opsz"], variable: "--imbue" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--schibsted" });
const literata = Literata({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--literata" });
const naskh = Noto_Naskh_Arabic({ preload: false, variable: "--naskh" });

const description = "Stories from Algeria and nearby, on food, faith, places and everyday life.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3004"),
  title: { default: "Lumina", template: "%s | Lumina" },
  description,
  openGraph: { siteName: "Lumina", type: "website", title: "Lumina", description },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

async function Account() {
  const user = await getUser();
  if (!user) return <Link href="/sign-in" className="btn btn-line">Sign in</Link>;
  return (
    <>
      <Link href="/write" className="btn btn-main">Write</Link>
      <AccountMenu name={user.name} email={user.email} image={user.image ?? null} />
    </>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${imbue.variable} ${schibsted.variable} ${literata.variable} ${naskh.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn btn-main fixed left-4 top-4 z-50 -translate-y-32 focus:translate-y-0">Skip to the page</a>
        <header className="top-0 md:sticky z-30 bg-white">
          <div className="wrap flex min-h-[68px] items-center gap-2 sm:gap-3">
            <Logo />
            <TopicNav className="ms-auto max-md:hidden" />
            <Link href="/search" aria-label="Search" className="ms-auto flex size-11 items-center justify-center hover:bg-wash">
              <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
              </svg>
            </Link>
            <Suspense fallback={<span className="skeleton h-11 w-24" />}><Account /></Suspense>
          </div>
          <TopicNav className="border-t border-line px-3 md:hidden" />
        </header>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <footer className="night mt-28 overflow-hidden md:mt-40">
          <div className="wrap flex flex-wrap items-end justify-between gap-x-16 gap-y-8 pt-14 md:pt-20">
            <p className="title max-w-[14ch] text-[44px] md:text-[64px]">{description}</p>
            <nav aria-label="About this site" className="grid grid-cols-2 gap-x-12 text-[15px] sm:grid-cols-3">
              {[["/stories", "All stories"], ["/about", "About"], ["/help", "Help"], ["/guidelines", "Guidelines"], ["/privacy", "Privacy"], ["/terms", "Terms"]].map(
                ([href, label]) => <Link key={href} href={href} className="py-2.5 hover:text-light">{label}</Link>,
              )}
            </nav>
          </div>
          {/* The name across the whole page. The mark is its first letter. */}
          <p aria-hidden className="wrap flex items-end pt-16 font-title text-[38vw] font-medium leading-[0.72] tracking-[-0.03em] md:pt-24 md:text-[min(40.4vw,684px)]">
            <Mark className="me-[-0.09em] h-[0.72em] flex-none" />umina
          </p>
          <div className="h-[5vw]" />
        </footer>
      </body>
    </html>
  );
}
