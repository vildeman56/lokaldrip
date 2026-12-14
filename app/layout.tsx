import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "Lokaldrip — Le streetwear péi",
 description: "Achète, vends et découvre le streetwear à La Réunion.",
 manifest: "/manifest.webmanifest",
 appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Lokaldrip" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fr"><body>{children}</body></html>; }
