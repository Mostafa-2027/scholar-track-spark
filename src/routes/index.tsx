import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import ThanaweyaApp from "@/components/ThanaweyaApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ثانوية | رفيق الثالث الثانوي الذكي" },
      { name: "description", content: "لخّص دروسك، اختبر نفسك، راجع أخطاءك، وذاكر بمؤقت ذكي — رفيق طلاب الثالث الثانوي." },
      { property: "og:title", content: "ثانوية | رفيق الثالث الثانوي الذكي" },
      { property: "og:description", content: "لخّص دروسك، اختبر نفسك، راجع أخطاءك، وذاكر بمؤقت ذكي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// The app reads saved progress from this device's browser storage, so render it after load.
function Index() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="min-h-screen bg-night-950" />;
  return <ThanaweyaApp />;
}
