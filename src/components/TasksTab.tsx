import { useMemo, useState } from "react";
import { CheckCircle2, Circle, ListTodo, Plus, Trash2, Archive } from "lucide-react";
import type { AppData } from "../lib/types";
import {
  addTask,
  completeTask,
  deleteTask,
  weekPercent,
  rollOverTasks,
  ACTIVITY_LABELS,
} from "../lib/wellbeing";
import { Button } from "./ui/button";

interface Props {
  data: AppData;
  mutate: (fn: (draft: AppData) => void) => void;
  todayKey: string;
  onHumanPoint?: () => void;
}

export default function TasksTab({ data, mutate, todayKey, onHumanPoint }: Props) {
  const [text, setText] = useState("");
  const todayTasks = useMemo(
    () => (data.tasks ?? []).filter((task) => task.dayKey === todayKey),
    [data.tasks, todayKey],
  );
  const carried = todayTasks.filter((task) => task.carried);
  const fresh = todayTasks.filter((task) => !task.carried);
  const doneToday = todayTasks.filter((task) => task.done).length;
  const percent = weekPercent(data);

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up">
      <h2 className="font-display text-2xl font-bold">مهام اليوم</h2>

      <section className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold flex items-center gap-2">
            <ListTodo className="h-5 w-5 text-brand-300" />
            إنجاز الأسبوع
          </h3>
          <span className="font-black text-brand-300">{percent}%</span>
        </div>
        <progress
          className="w-full h-2 accent-brand-400"
          value={percent}
          max={100}
          aria-label="نسبة إنجاز الأسبوع"
        />
        <p className="mt-2 text-xs text-ink-soft">
          لو أنجزت من «المراكمات» مهام الأسبوع الماضي، نسبة الأسبوع الماضي هترتفع تلقائيًا لحد 100%.
        </p>
      </section>

      <section className="flex gap-2">
        <input
          className="input-field flex-1"
          placeholder="اكتب مهمة جديدة..."
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && text.trim()) {
              mutate((draft) => addTask(draft, text));
              setText("");
            }
          }}
          aria-label="مهمة جديدة"
        />
        <Button
          className="btn-primary h-auto"
          onClick={() => {
            if (text.trim()) {
              mutate((draft) => addTask(draft, text));
              setText("");
            }
          }}
        >
          <Plus />
          إضافة
        </Button>
      </section>

      {carried.length > 0 && (
        <section className="space-y-2">
          <h3 className="flex items-center gap-2 font-bold text-amber-300">
            <Archive className="h-4 w-4" />
            المراكمات — مهام من أيام سابقة
          </h3>
          {carried.map((task) => (
            <TaskRow
              key={task.id}
              id={task.id}
              text={task.text}
              done={task.done}
              onToggle={() => {
                mutate((draft) => completeTask(draft, task.id));
                onHumanPoint?.();
              }}
              onDelete={() => mutate((draft) => deleteTask(draft, task.id))}
            />
          ))}
        </section>
      )}

      <section className="space-y-2">
        <h3 className="font-bold text-ink-strong">مهام اليوم الجديدة</h3>
        {fresh.length === 0 && carried.length === 0 && (
          <p className="text-sm text-ink-soft">مفيش مهام لسه. اكتب أول مهمة وابدأ 💪</p>
        )}
        {fresh.map((task) => (
          <TaskRow
            key={task.id}
            id={task.id}
            text={task.text}
            done={task.done}
            onToggle={() => mutate((draft) => completeTask(draft, task.id))}
            onDelete={() => mutate((draft) => deleteTask(draft, task.id))}
          />
        ))}
      </section>

      <p className="text-center text-xs text-ink-soft">
        أنجزت {doneToday} من {todayTasks.length} مهمة اليوم. المهام غير المكتملة هتنتقل للمراكمات
        تلقائيًا في نهاية اليوم.
      </p>
    </div>
  );
}

function TaskRow({
  id,
  text,
  done,
  onToggle,
  onDelete,
}: {
  id: string;
  text: string;
  done: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-3 ${done ? "border-emerald-500/30 bg-emerald-500/5" : "border-night-700 bg-night-800/40"}`}
    >
      <button
        onClick={onToggle}
        aria-label={done ? `إلغاء إنجاز: ${text}` : `إنجاز: ${text}`}
        className="shrink-0"
      >
        {done ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
        ) : (
          <Circle className="h-5 w-5 text-ink-soft" />
        )}
      </button>
      <span className={`flex-1 text-sm ${done ? "line-through text-ink-soft" : "text-ink-strong"}`}>
        {text}
      </span>
      <button
        onClick={onDelete}
        aria-label={`حذف: ${text}`}
        className="shrink-0 text-ink-soft hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
