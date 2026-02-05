import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "PropertyFinder - Find Your Perfect Home in Singapore",
    template: "%s | PropertyFinder",
  },
  description:
    "Search thousands of properties for sale and rent in Singapore. Find HDB flats, condos, landed houses, and commercial properties with PropertyFinder.",
  keywords: [
    "Singapore property",
    "property for sale",
    "property for rent",
    "HDB",
    "condo",
    "landed house",
    "real estate Singapore",
  ],
  authors: [{ name: "PropertyFinder" }],
  creator: "PropertyFinder",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_SG",
    url: "/",
    title: "PropertyFinder - Find Your Perfect Home in Singapore",
    description:
      "Search thousands of properties for sale and rent in Singapore. Find HDB flats, condos, landed houses, and commercial properties.",
    siteName: "PropertyFinder",
  },
  twitter: {
    card: "summary_large_image",
    title: "PropertyFinder - Find Your Perfect Home in Singapore",
    description:
      "Search thousands of properties for sale and rent in Singapore.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
