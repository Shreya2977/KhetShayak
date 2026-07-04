import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KhetSahayak - AI Agronomy Advisor for Indian Farmers",
  description: "Get instant crop weather forecasts, regional mandi market prices, and plant leaf disease diagnosis reports powered by AI to maximize farming yield.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
