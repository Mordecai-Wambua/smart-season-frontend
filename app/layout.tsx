import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";
import React from "react";

export const metadata: Metadata = {
  title: "SmartSeason",
  description: "Agricultural Field Monitoring System",
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
    <body className="min-h-full flex flex-col">
    <Providers>{children}</Providers>
    </body>
    </html>
  );
}