import { useState } from "react";
import { Archive, CalendarCheck, CheckCircle2, Circle, History, ListTodo, Plus, Trash2 } from "lucide-react";
import type { AppData, TaskEntry } from "../lib/types";
import {
  addTask,
  backlogTasks,
  deleteTask,
  formatDayAr,
  formatWeekAr,
  pastWeeks,
  previousWeekKey,
  todayTasks,
  toggleTask,
  weekKey,
  weekStats,
} from "../lib/wellbeing";
import { Button } from "./ui/button";

interface Props {
  data: AppData;
  mutate: (fn: (draft: AppData) => void) => void;
  todayKey: string;
}

export default function TasksTab({ data, mutate, todayKey }: Props) {
  const [text, setText] = useState("");
  const now = new Date();
  const today = todayTasks(data, now);
  const backlog = backlogTasks(data, now);
  const current = weekStats(data, weekKey(now));
  const lastWeek = weekStats(data, previousWeekKey(now));
  const history = pastWeeks(data, now);
  const doneToday = today.filter((task) => task.done).length;

  const submit = () => {
    if (!text.trim()) return;
    mutate((draft) => {
      addTask(draft, text);
    });
    setText("");
  };
  const toggle = (id: string) => mutate((draft) => toggleTask(draft, id));
  const remove = (id: string) => mutate((draft) => deleteTask(draft, id));

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-up" data-today={todayKey}>
      <h2 className="font-display text-2xl font-bold">مهامي ومراكماتي</h2>

      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-bold">
            <ListTodo className="h-5 w-5 text-brand-300" />
            إنجاز الأسبوع الحالي
          </h3>
          <span className="font-black text-brand-300 tabular-nums">{current.percent}%</span>
        </div>
        <WeekBar percent={current.percent} label="نسبة إنجاز الأسبوع الحالي" />
        <p className="mt-2 text-xs leading-6 text-ink-soft">
          {current.done} من {current.total} مهمة اتعملت. أي مهمة بتخلصها من المراكمات بترفع نسبة
          أسبوعها الأصلي تلقائيًا لحد 100%.
        </p>
      </section>

      {lastWeek.total > 0 && (
        <section className="card p-5" aria-label="تقرير الأسبوع الماضي">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold">
              <CalendarCheck className="h-5 w-5 text-amber-300" />
              تقرير الأسبوع الماضي
            </h3>
            <span className="font-black text-amber-300 tabular-nums">{lastWeek.percent}%</span>
          </div>
          <WeekBar percent={lastWeek.percent} label="نسبة إنجاز الأسبوع الماضي" tone="amber" />
          <p className="mt-2 text-xs text-ink-soft">{formatWeekAr(lastWeek.weekKey)}</p>
          {lastWeek.undone.length > 0 ? (
            <p className="mt-2 text-sm leading-7 text-ink-muted">
              فاضل {lastWeek.undone.length} مهمة في المراكمات. خلّصهم والنسبة هترتفع.
            </p>
          ) : (
            <p className="mt-2 text-sm font-bold text-emerald-300">
              قفلت الأسبوع الماضي 100%. عاش يا بطل!
            </p>
          )}
        </section>
      )}

      <section className="flex gap-2">
        <input
          className="input-field flex-1"
          placeholder="اكتب مهمة جديدة..."
          value={text}
          maxLength={200}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (event.key === "Enter") submit();
          }}
          aria-label="مهمة جديدة"
        />
        <Button className="btn-primary h-auto" onClick={submit}>
          <Plus />
          إضافة
        </Button>
      </section>

      <section className="space-y-2" aria-label="مهام اليوم">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-ink-strong">مهام اليوم</h3>
          <span className="text-xs text-ink-soft tabular-nums">
            {doneToday}/{today.length}
          </span>
        </div>
        {today.length === 0 && (
          <p className="text-sm text-ink-soft">مفيش مهام النهارده لسه. اكتب أول مهمة وابدأ.</p>
        )}
        {today.map((task) => (
          <TaskRow key={task.id} task={task} onToggle={toggle} onDelete={remove} />
        ))}
        <p className="pt-1 text-xs text-ink-soft">
          أي مهمة مش هتتعلم عليها «تم» النهارده هتنتقل للمراكمات تلقائيًا بكرة.
        </p>
      </section>

      <section className="space-y-2" aria-label="المراكمات">
        <h3 className="flex items-center gap-2 font-bold text-amber-300">
          <Archive className="h-4 w-4" />
          المراكمات
          {backlog.filter((task) => !task.done).length > 0 && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs tabular-nums">
              {backlog.filter((task) => !task.done).length}
            </span>
          )}
        </h3>
        {backlog.length === 0 ? (
          <p className="text-sm text-ink-soft">مفيش مراكمات. ماشي صح!</p>
        ) : (
          backlog.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={toggle}
              onDelete={remove}
              meta={`من ${formatDayAr(task.originDay ?? task.dayKey)}`}
            />
          ))
        )}
      </section>

      {history.length > 0 && (
        <section className="card p-5" aria-label="سجل الأسابيع">
          <h3 className="mb-4 flex items-center gap-2 font-bold">
            <History className="h-5 w-5 text-brand-300" />
            سجل الأسابيع
          </h3>
          <ul className="flex flex-col gap-4">
            {history.map((week) => (
              <li key={week.weekKey} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-muted">{formatWeekAr(week.weekKey)}</span>
                  <span className="font-bold tabular-nums">
                    {week.percent}%{" "}
                    <span className="text-xs font-normal text-ink-soft">
                      ({week.done}/{week.total})
                    </span>
                  </span>
                </div>
                <WeekBar percent={week.percent} label={`إنجاز أسبوع ${formatWeekAr(week.weekKey)}`} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function WeekBar({
  percent,
  label,
  tone = "brand",
}: {
  percent: number;
  label: string;
  tone?: "brand" | "amber";
}) {
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-night-800"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${tone === "amber" ? "bg-amber-400" : "bg-brand-400"}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function TaskRow({
  task,
  onToggle,
  onDelete,
  meta,
}: {
  task: TaskEntry;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  meta?: string;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-3 ${task.done ? "border-emerald-500/30 bg-emerald-500/5" : "border-night-700 bg-night-800/40"}`}
    >
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? `إلغاء إنجاز: ${task.text}` : `تم: ${task.text}`}
        className="shrink-0"
      >
        {task.done ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
        ) : (
          <Circle className="h-5 w-5 text-ink-soft" />
        )}
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          className={`text-sm ${task.done ? "text-ink-soft line-through" : "text-ink-strong"}`}
        >
          {task.text}
        </span>
        {meta && <span className="text-[11px] text-ink-soft">{meta}</span>}
      </div>
      <button
        onClick={() => {
          if (confirm(`حذف المهمة «${task.text}»؟`)) onDelete(task.id);
        }}
        aria-label={`حذف: ${task.text}`}
        className="shrink-0 text-ink-soft hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
