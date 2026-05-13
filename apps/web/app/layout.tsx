import type { Metadata } from "next";
import { Inter, Oswald, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Nistula Life | Luxury Villas in Goa",
  description: "Luxury resort booking and AI-powered guest communication platform for premium Goa stays.",
  openGraph: {
    title: "Nistula Life",
    description: "Luxury redefined in Goa.",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${oswald.variable} ${inter.variable}`}>
        {children}
        <Toaster position="top-right" toastOptions={{ style: { background: "#23120d", color: "#fff", border: "1px solid rgba(255,255,255,.12)" } }} />
      </body>
    </html>
  );
}
