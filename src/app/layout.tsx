import Footer from "@/components/footer";
import {ThemeSwitcher} from "@/components/theme-switcher";
import type {Metadata} from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: `Knowledge Pill Blog`,
  description: `Programming, technology, and software development blog.`,
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
    <body className="dark:bg-slate-900 dark:text-slate-300">
    <ThemeSwitcher/>
    <main>
      {children}
    </main>
    <footer className="bg-neutral-50 border-t border-neutral-200 dark:bg-slate-800 dark:border-slate-700">
      <Footer/>
    </footer>
    </body>
    </html>
  );
}
