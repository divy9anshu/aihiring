import { type ReactNode } from "react";
import AppChrome from "../components/AppChrome";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-300 transition-colors selection:bg-emerald-500/30 selection:text-emerald-200">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
