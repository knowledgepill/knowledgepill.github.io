import type {Metadata} from "next";
import type {ReactNode} from "react";
import {site} from "@/config/site";
import {themeScript} from "@/lib/theme";
import "@/styles/theme.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {default: site.name, template: `%s | ${site.name}`},
  description: site.description,
  openGraph: {siteName: site.name, type: "website"},
};

export default function RootLayout({children}: { children: ReactNode }) {
  return (
    // The script changes the class before React starts
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: themeScript}}/>
      </head>
      <body>{children}</body>
    </html>
  );
}
