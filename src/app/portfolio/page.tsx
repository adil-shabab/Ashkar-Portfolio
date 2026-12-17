import type { Metadata } from "next";
import { Portfolio } from "@/components/Portfolio";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Brand identity, packaging and campaign work by Askar K for businesses across India and the UAE.",
};

export default function Page() {
  return <Portfolio />;
}
