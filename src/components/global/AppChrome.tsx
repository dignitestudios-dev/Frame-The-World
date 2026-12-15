"use client";

import StickyCreateBar from "@/components/global/StickyCreateBar";
import HelpCenter from "@/components/help/HelpCenter";
import HelpLauncher from "@/components/help/HelpLauncher";

export default function AppChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <StickyCreateBar />
      <HelpLauncher />
      <HelpCenter />
    </>
  );
}
