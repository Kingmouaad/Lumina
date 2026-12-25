import type { Metadata, Viewport } from "next";
import { Literata, Noto_Naskh_Arabic, Rakkas, Readex_Pro } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/account-menu";
import { Logo } from "@/components/logo";
import { TopicStrip } from "@/components/topic-strip";
import { getUser } from "@/server/session";
import "./globals.css";

// Rakkas and Readex Pro have Latin and Arabic letters. Only the Latin files are loaded early.
const rakkas = Rakkas({ weight: "400", subsets: ["latin"], variable: "--rakkas" });
const readex = Readex_Pro({ subsets: ["latin"], variable: "--readex" });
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
    <html lang="en" className={`${rakkas.variable} ${readex.variable} ${literata.variable} ${naskh.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn btn-main fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">Skip to the page</a>
        <header className="relative">
          <div className="wrap flex min-h-[72px] items-center gap-2 sm:gap-3">
            <Logo />
            <Link href="/search" aria-label="Search" className="ms-auto flex size-11 items-center justify-center hover:text-link">
              <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
              </svg>
            </Link>
            <Suspense fallback={<span className="skeleton h-11 w-24" />}><Account /></Suspense>
          </div>
          <TopicStrip />
        </header>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <footer className="mt-24 border-t border-line">
          <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-8 text-[15px]">
            <Logo />
            <nav aria-label="About this site" className="flex flex-wrap gap-x-6">
              {[["/stories", "All stories"], ["/about", "About"], ["/help", "Help"], ["/guidelines", "Guidelines"], ["/privacy", "Privacy"], ["/terms", "Terms"]].map(
                ([href, label]) => <Link key={href} href={href} className="py-2.5 hover:text-link hover:underline">{label}</Link>,
              )}
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
