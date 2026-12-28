import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ReduxProvider } from "@/components/providers/ReduxProvider";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "MediFlow — Healthcare & Diagnostic Center",
    description: "Modern multi-branch healthcare platform with conflict-free doctor appointments, real-time queue tracking, and digital diagnostic reports.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
            <body className="flex min-h-full flex-col bg-background text-foreground" suppressHydrationWarning>
                <ReduxProvider>{children}</ReduxProvider>
            </body>
        </html>
    );
}
