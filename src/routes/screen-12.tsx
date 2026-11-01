import { createFileRoute } from "@tanstack/react-router";
import { ScreenFrame } from "@/components/teleop/ScreenFrame";

export const Route = createFileRoute("/screen-12")({
  head: () => ({
    meta: [
      { title: "LR3 Teleoperation — 12-inch Screen Preview" },
      { name: "description", content: "Preview the teleoperation console exactly as it fits a 12-inch touch screen." },
      { property: "og:title", content: "LR3 Teleoperation — 12-inch Screen Preview" },
      { property: "og:description", content: "Preview the teleoperation console exactly as it fits a 12-inch touch screen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScreenFrame,
});
