"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function AppChrome({ children }) {
  const pathname = usePathname();
  const hideGlobalFooter = pathname === "/about";

  return (
    <>
      <Navbar />
      {children}
      {!hideGlobalFooter && <Footer />}
    </>
  );
}
