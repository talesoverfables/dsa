import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/lib/theme-provider";

/**
 * Font Configuration
 * Using Geist fonts for a modern, clean look that matches premium design systems.
 * - Geist Sans: Primary font for body text and UI elements
 * - Geist Mono: Code and technical content
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap", // Ensures text remains visible during font load
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RVCE Dean Student Affairs Portal",
  description: "AI-powered grievance management system with intelligent categorization and real-time tracking",
  keywords: ["RVCE", "Student Portal", "Grievance Management", "Student Affairs"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`
          ${geistSans.variable} ${geistMono.variable} 
          font-sans antialiased
          bg-white dark:bg-slate-950 
          text-slate-900 dark:text-slate-100
          selection:bg-blue-500 selection:text-white
        `}
      >
        <ThemeProvider>
          <Navbar />
          {/* Main content wrapper with smooth page transitions */}
          <main className="min-h-[calc(100vh-4rem)]">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
