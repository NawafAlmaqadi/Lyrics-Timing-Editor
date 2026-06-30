import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
const inter = Inter({ subsets: ["latin"] });
export const metadata: Metadata = { title: "Lyrics Timing Editor", description: "Sync lyrics to YouTube" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        {children}
        <Toaster position="bottom-right" toastOptions={{ style: { background:"#1f2937",color:"#f9fafb",border:"1px solid #374151" } }} />
      </body>
    </html>
  );
}
