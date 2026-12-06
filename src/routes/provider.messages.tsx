import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader } from "@/components/common/bits";
import { ChatWorkspace } from "@/components/messaging/ChatWorkspace";

export const Route = createFileRoute("/provider/messages")({
  validateSearch: z.object({ c: z.string().optional(), call: z.number().optional() }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Messages & Calls — SkillConnect" },
      { name: "description", content: "Private in-app chat and calls." },
      { property: "og:title", content: "Messages & Calls — SkillConnect" },
      { property: "og:description", content: "Private in-app chat and calls." },
    ],
  }),
  component: () => {
    const { c, call } = Route.useSearch();
    return (
      <div>
        <PageHeader title="Messages & calls" />
        <ChatWorkspace role="provider" initialId={c} autoCall={call === 1} />
      </div>
    );
  },
});
