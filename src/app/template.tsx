import { ViewTransition, type ReactNode } from "react";
import { Footer } from "@/components/Footer";

/**
 * A template remounts on navigation, so the old and new pages animate as two
 * separate layers and the old one stays at the scroll position it was left at.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      // Opening a project: the page only fades, because the clicked photo does the moving.
      enter={{ project: "page-fade-in", default: "page-in" }}
      exit={{ project: "page-fade-out", default: "page-out" }}
      default="none"
    >
      <div className="page-layer">
        <main>{children}</main>
        <Footer />
      </div>
    </ViewTransition>
  );
}
