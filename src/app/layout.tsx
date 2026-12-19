import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { getSiteContent } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

// Pages read live data, so they are built fresh on every visit
export const dynamic = "force-dynamic";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const description =
  "Creative digital solutions to help businesses build stronger brands, engage their audiences and grow online.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Apexgrowth | Build. Engage. Grow.",
    template: "%s | Apexgrowth",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Apexgrowth",
    title: "Apexgrowth | Build. Engage. Grow.",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Apexgrowth | Build. Engage. Grow.",
    description,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getSiteContent();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${geist.variable} antialiased`}>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <MotionProvider>
          <SiteChrome header={<Navbar />} footer={<Footer content={content} />}>
            {children}
          </SiteChrome>
        </MotionProvider>
      </body>
    </html>
  );
}