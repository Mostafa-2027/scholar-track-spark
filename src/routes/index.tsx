import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import CloudLearning from "@/components/CloudLearning";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مصطفى الجوكر | English لعلمي رياضة 2027" },
      { name: "description", content: "اتعلم English بشرح مبسط واختبارات ذكية تعيد أفكار أخطائك، وراجع قواعدك المستفادة قبل الامتحان." },
      { property: "og:title", content: "مصطفى الجوكر | English لعلمي رياضة 2027" },
      { property: "og:description", content: "شرح English واختبارات 5 أو 10 أو 15 سؤال، مع بنك أخطاء وأفكار مستفادة لكل طالب." },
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
  return <CloudLearning />;
}
