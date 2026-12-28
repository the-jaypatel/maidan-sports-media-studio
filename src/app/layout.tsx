import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  weight: ["600", "700", "800"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MAIDAN SPORTS CLUB — MEDIA STUDIO | AIML Department",
  description:
    "Capture. Create. Celebrate. Dedicated sports photography, video, event gallery, and creative studio platform for MAIDAN SPORTS CLUB — The Sports Club of the AIML Department.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${barlowCondensed.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#09090B] text-zinc-50 flex flex-col selection:bg-[#FF5A1F]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
