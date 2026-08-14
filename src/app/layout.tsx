import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { SiteLayoutWrapper } from "@/components/layout/site-layout-wrapper";
import { getSiteSettings } from "@/lib/cms/queries";
import { SITE_META } from "@/lib/site-config";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: SITE_META.title,
    template: `%s | ${SITE_META.title}`,
  },
  description: SITE_META.description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: SITE_META.title,
    description: SITE_META.description,
    images: [{ url: SITE_META.ogImage, width: 1200, height: 630 }],
    locale: "fr_BF",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META.title,
    description: SITE_META.description,
    images: [SITE_META.ogImage],
  },
  icons: {
    icon: [
      { url: "/assets/logo/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/logo/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/assets/logo/apple-touch-icon-180.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="fr" className={`${dmSans.variable} ${fraunces.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <SiteLayoutWrapper settings={settings}>{children}</SiteLayoutWrapper>
      </body>
    </html>
  );
}
