import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/providers/theme-provider"
import { SupabaseProvider } from "@/providers/supabase-provider"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: {
    default: "SupportAI - AI Customer Support Platform",
    template: "%s | SupportAI",
  },
  description: "Modern AI-powered customer support platform for businesses of all sizes.",
  keywords: ["customer support", "AI", "chat", "help desk", "support automation"],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SupabaseProvider>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </SupabaseProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
