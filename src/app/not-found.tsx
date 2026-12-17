import { PageIntro } from "@/components/PageIntro";
import { RowList } from "@/components/RowList";

export default function NotFound() {
  return (
    <PageIntro eyebrow={["404", "Missing page"]} title="Page not found">
      <RowList
        rows={[
          { label: "Return home", href: "/", note: "Explore featured projects" },
          { label: "Work index", href: "/portfolio", note: "Browse all projects" },
        ]}
      />
    </PageIntro>
  );
}
