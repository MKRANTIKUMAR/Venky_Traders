import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobilePreview } from "./preview";

export const metadata: Metadata = {
  title: "Mobile preview | Venky Traders",
  robots: { index: false, follow: false },
};

export default function MobilePreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <MobilePreview />;
}
