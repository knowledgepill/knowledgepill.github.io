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

// Google Tag Manager snippet, as Google gives it
const gtmScript = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${site.gtmId}');`;

export default function RootLayout({children}: { children: ReactNode }) {
  return (
    // The script changes the class before React starts
    <html lang="en" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{__html: gtmScript}}/>
      <script dangerouslySetInnerHTML={{__html: themeScript}}/>
    </head>
    <body>
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${site.gtmId}`}
              height="0" width="0" style={{display: "none", visibility: "hidden"}}/>
    </noscript>
    {children}
    </body>
    </html>
  );
}
