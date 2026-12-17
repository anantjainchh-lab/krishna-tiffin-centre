import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Krishna Tiffin Centre | कृष्णा टिफिन सेंटर — Pure Veg Homemade Tiffin",
  description:
    "100% Pure Vegetarian homemade dinner tiffin service by Rakesh Kushwaha, Behind District Hospital (Near Darshan Sweet). Daily, Weekly, Monthly & Yearly plans with smart meal-skip carry forward.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Krishna Tiffin",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#E65100",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased selection:bg-saffron-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
