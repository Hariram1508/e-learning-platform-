import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import { ExtensionNoiseGuard } from "@/components/ExtensionNoiseGuard";
import { NavbarLoader } from "@/components/NavbarLoader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LearnCraft Academy — Full-Stack E-Learning Platform",
  description:
    "Interactive course catalog, distraction-free video & lesson player, authentication, and persistent progress tracking built with Next.js and Prisma.",
};

const EXTENSION_GUARD_SCRIPT = `
(function() {
  function isExt(val) {
    if (!val) return false;
    var s = typeof val === 'string' ? val : (val.message || '') + ' ' + (val.stack || '');
    return s.indexOf('WELLDONE Wallet is not initialized') !== -1 ||
           s.indexOf('chrome-extension://') !== -1 ||
           s.indexOf('moz-extension://') !== -1;
  }
  window.addEventListener('error', function(e) {
    if ((e.filename && (e.filename.indexOf('chrome-extension://') === 0 || e.filename.indexOf('moz-extension://') === 0)) || isExt(e.message) || isExt(e.error)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('unhandledrejection', function(e) {
    if (isExt(e.reason)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Script id="extension-event-guard" strategy="beforeInteractive">
          {EXTENSION_GUARD_SCRIPT}
        </Script>
        <ExtensionNoiseGuard />
        <Suspense
          fallback={<div className="h-16 border-b border-slate-200 bg-white" />}
        >
          <NavbarLoader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-medium text-slate-700">LearnCraft Academy</p>
            <p>Full-Stack E-Learning Platform &bull; Next.js, Prisma &amp; SQLite</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
