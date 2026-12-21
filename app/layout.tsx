import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next"
import { Geist, Geist_Mono, Syne } from "next/font/google";
import "./globals.css";
import { UnavailableToast } from "@/components/unavailable-toast";
import { ExitDialogProvider } from "@/components/external-link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const title = 'Ayyash "miregitgud" | Android & Web Developer';
const description =
  "Portfolio of Ayyash Muhammad Jibril: Android developer (Kotlin, Jetpack Compose) and web developer (Laravel, Next.js) based in Depok, Indonesia.";

// Runs before first paint: apply the saved theme, or the OS preference on a first visit.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.setAttribute("data-theme","dark")}catch(e){}`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: "website",
    title,
    description,
    siteName: "Ayyash Jibril",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-ink text-paper page-enter">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:tracking-[0.16em] focus:text-[#0d1117] focus:uppercase"
        >
          Skip to content
        </a>
        <ExitDialogProvider>{children}</ExitDialogProvider>
        <UnavailableToast />
        <Analytics />
      </body>
    </html>
  );
}