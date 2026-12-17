import type { Metadata } from "next";
import { Journey } from "@/components/Journey";
import { Portrait } from "@/components/Portrait";

export const metadata: Metadata = {
  title: "About",
  description:
    "Askar K is a Bangalore-based brand designer and art director with 12 years of work across India and the UAE.",
};

export default function Page() {
  return (
    <>
      <Portrait />
      <Journey last />
    </>
  );
}
