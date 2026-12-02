import type { Metadata } from "next";
import { Gabarito, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionWatcher from "@/components/SessionWatcher";
import WhatsAppButton from "@/components/WhatsAppButton";

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hestiya University",
  description: "Self-paced sustainability courses for fashion and manufacturing supply chains.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${gabarito.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SessionWatcher />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
