"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, format, isSameDay } from "date-fns";
import { ko } from "date-fns/locale";
import { buildMonthDays } from "@/lib/date/format";
import type { Schedule } from "@/types/domain";

export function MonthCalendar({ monthDate, selectedDate, schedules, filters, onMonthChange, onSelectDate }: {
  monthDate: Date;
  selectedDate: Date;
  schedules: Schedule[];
  filters?: ReactNode;
  onMonthChange: (date: Date) => void;
  onSelectDate: (date: Date) => void;
}) {
  const month = buildMonthDays(monthDate);
  const today = new Date();
  const byDate = new Map<string, Schedule[]>();
  schedules.forEach((schedule) => {
    const key = format(schedule.startAt.toDate(), "yyyy-MM-dd");
    const items = byDate.get(key);
    if (items) items.push(schedule);
    else byDate.set(key, [schedule]);
  });

  return (
    <section aria-label="월간 캘린더" className="planner-panel p-3 sm:p-4">
      <div className="flex items-center justify-between gap-1">
        <h2 aria-live="polite" className="text-base font-bold sm:text-xl">{format(monthDate, "yyyy년 M월", { locale: ko })}</h2>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" aria-label="이전 달" onClick={() => onMonthChange(addMonths(monthDate, -1))} className="grid min-h-11 min-w-[36px] place-items-center rounded-lg hover:bg-petal sm:min-w-11">
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => { onMonthChange(today); onSelectDate(today); }} className="min-h-11 rounded-lg px-2 text-xs font-semibold text-rosewood hover:bg-petal sm:px-3">오늘</button>
          <button type="button" aria-label="다음 달" onClick={() => onMonthChange(addMonths(monthDate, 1))} className="grid min-h-11 min-w-[36px] place-items-center rounded-lg hover:bg-petal sm:min-w-11">
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      {filters}
      <div className="grid grid-cols-7 text-center text-xs font-medium text-neutral-600">
        {["월", "화", "수", "목", "금", "토", "일"].map((day) => <span key={day} className="py-2">{day}</span>)}
      </div>
      <div className="grid grid-cols-7 border-l border-t border-line">
        {month.days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const items = byDate.get(key) ?? [];
          const selected = month.isSelected(day, selectedDate);
          const wedding = items.some((item) => item.type === "wedding");
          const couple = items.some((item) => item.type === "couple");
          return (
            <button key={key} type="button" aria-label={`${key} 날짜 선택`} aria-pressed={selected} aria-current={isSameDay(day, today) ? "date" : undefined}
              title={items.length ? `일정 ${items.length}개` : undefined} onClick={() => onSelectDate(day)}
              className={`flex min-h-11 min-w-0 flex-col items-center gap-1 border-b border-r border-line px-0.5 py-1.5 text-xs hover:bg-petal focus-visible:z-10 md:min-h-[58px] md:items-start md:px-1.5 ${selected ? "bg-petal font-bold text-rosewood ring-1 ring-inset ring-rosewood/55" : month.isCurrentMonth(day) ? "text-ink" : "bg-cloud text-neutral-500"}`}>
              <span>{format(day, "d")}</span>
              <span className="flex gap-1 md:hidden" aria-hidden="true">
                {couple && <i className="h-1.5 w-1.5 rounded-full bg-mint" />}
                {wedding && <i className="h-1.5 w-1.5 rounded-full bg-rosewood" />}
              </span>
              {items[0] && <span aria-hidden="true" className={`hidden w-full truncate rounded px-1 py-0.5 text-left text-[10px] font-medium md:block ${items[0].type === "wedding" ? "bg-petal text-rosewood" : "bg-sage text-mint"}`}>{items[0].title}</span>}
              {items.length > 1 && <span aria-hidden="true" className="hidden text-[9px] text-neutral-600 md:block">+{items.length - 1}</span>}
              <span className="sr-only">일정 {items.length}개</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-neutral-600">
        <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-mint" />커플 일정</span>
        {filters && <span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-rosewood" />결혼 준비</span>}
      </div>
    </section>
  );
}
