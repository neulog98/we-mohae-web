"use client";

import { isSameDay, isSameMonth, startOfDay, startOfMonth } from "date-fns";
import { Copy, Edit, Plus, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyView, LoadingView } from "@/components/common/StateView";
import { useToast } from "@/components/common/Toast";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { ScheduleForm } from "@/components/calendar/ScheduleForm";
import { AppShell } from "@/components/layout/AppShell";
import { AuthGate } from "@/components/layout/AuthGate";
import { addSchedule, deleteSchedule, updateSchedule } from "@/features/schedule/scheduleService";
import type { ScheduleInput } from "@/features/schedule/scheduleService";
import { useCouple } from "@/hooks/useCouple";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { useMonthSchedules } from "@/hooks/useSchedules";
import { formatKoreanDate, formatKoreanDateTime } from "@/lib/date/format";
import type { CoupleMode, Schedule, UserProfile } from "@/types/domain";
import { getUserFacingErrorMessage } from "@/utils/errors";

export default function CalendarPage() {
  return (
    <AuthGate>
      {({ profile }) => <CalendarContent profile={profile} />}
    </AuthGate>
  );
}

function CalendarContent({ profile }: { profile: UserProfile }) {
  const { showToast } = useToast();
  const [monthDate, setMonthDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [copySource, setCopySource] = useState<Schedule | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);
  const [scheduleType, setScheduleType] = useState<CoupleMode | "all">("all");
  const { mode } = useCouple(profile);
  const { schedules, loading } = useMonthSchedules(profile.coupleId, monthDate);
  const visibleSchedules = useMemo(
    () => schedules.filter((schedule) => mode === "wedding" ? scheduleType === "all" || schedule.type === scheduleType : schedule.type === "couple"),
    [mode, scheduleType, schedules]
  );
  const selectedSchedules = useMemo(
    () => visibleSchedules.filter((schedule) => isSameDay(schedule.startAt.toDate(), selectedDate)),
    [visibleSchedules, selectedDate]
  );
  const dialogSchedule = editing ?? copySource;
  const activeScheduleType = dialogSchedule?.type ?? (mode === "wedding" && scheduleType === "wedding" ? "wedding" : "couple");
  const formIntent = editing ? "edit" : copySource ? "copy" : "create";

  const upcoming = visibleSchedules
    .filter((schedule) => schedule.startAt.toDate() >= startOfDay(new Date()) && !isSameDay(schedule.startAt.toDate(), selectedDate))
    .slice(0, 3);
  const selectDate = (date: Date) => {
    setSelectedDate(date);
    if (!isSameMonth(date, monthDate)) setMonthDate(date);
  };
  const changeMonth = (date: Date) => {
    setMonthDate(date);
    if (!isSameMonth(date, selectedDate)) setSelectedDate(startOfMonth(date));
  };

  return (
    <AppShell mode={mode ?? "couple"} pageHeader={false}>
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="planner-kicker hidden md:block">우리의 공간 / 캘린더</p>
            <h1 className="text-2xl font-bold tracking-tight md:mt-2 md:text-3xl">공유 캘린더</h1>
            <p className="mt-1.5 text-xs text-neutral-600 sm:text-sm">우리 일정을 달력에서 한눈에 확인해요.</p>
          </div>
          <button type="button" className="planner-action" onClick={() => {
            setEditing(null);
            setCopySource(null);
            setFormOpen(true);
          }}>
            <Plus size={16} aria-hidden="true" /> 일정 추가
          </button>
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(245px,0.43fr)]">
          <MonthCalendar monthDate={monthDate} selectedDate={selectedDate} schedules={visibleSchedules}
            onMonthChange={changeMonth} onSelectDate={selectDate}
            filters={mode === "wedding" && (
              <div aria-label="일정 유형" className="mb-1 flex flex-wrap gap-1">
                {([["all", "전체"], ["couple", "커플 일정"], ["wedding", "결혼 준비 일정"]] as const).map(([type, label]) => (
                  <button key={type} type="button" aria-pressed={scheduleType === type} onClick={() => setScheduleType(type)}
                    className={`min-h-10 rounded-full border px-2.5 text-xs font-semibold sm:px-3 ${scheduleType === type ? "border-petal bg-petal text-rosewood" : "border-line text-neutral-600 hover:bg-cloud"}`}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          />
          <div className="grid min-w-0 gap-3">
            <ScheduleList loading={loading} selectedDate={selectedDate} schedules={selectedSchedules}
              onEdit={(schedule) => { setEditing(schedule); setCopySource(null); setFormOpen(true); }}
              onCopy={(schedule) => { setEditing(null); setCopySource(schedule); setFormOpen(true); }}
              onDelete={setDeleteTarget} />
            <section className="planner-panel hidden p-4 lg:block" aria-label="이 달의 다가오는 일정">
              <p className="planner-kicker">이 달의 일정</p>
              <h2 className="mt-1 font-bold">다가오는 일정</h2>
              {!upcoming.length && <p className="mt-2 text-xs text-neutral-600">이 달에 다가오는 일정이 없어요.</p>}
              {upcoming.map((schedule) => (
                <button key={schedule.scheduleId} type="button" onClick={() => selectDate(schedule.startAt.toDate())} className="block min-h-11 w-full border-b border-line py-2 text-left last:border-0 hover:text-rosewood">
                  <span className="block break-words text-sm font-semibold">{schedule.title}</span>
                  <span className="text-xs text-neutral-600">{formatKoreanDateTime(schedule.startAt.toDate(), schedule.allDay)}</span>
                </button>
              ))}
            </section>
          </div>
        </div>
      </section>
        {formOpen && (
          <ScheduleDialog
            key={`${formIntent}-${dialogSchedule?.scheduleId ?? selectedDate.toISOString()}`}
            intent={formIntent}
            scheduleType={activeScheduleType}
            selectedDate={selectedDate}
            schedule={dialogSchedule}
            onCancel={() => {
              setFormOpen(false);
              setEditing(null);
              setCopySource(null);
            }}
            onSubmit={async (input) => {
              try {
                if (!profile.coupleId) return;
                if (editing) {
                  await updateSchedule(profile.coupleId, editing.scheduleId, profile.uid, input);
                  showToast("일정을 수정했어요.", "success");
                } else {
                  await addSchedule(profile.coupleId, profile.uid, activeScheduleType, input);
                  showToast(copySource ? "일정을 복사했어요." : "일정을 추가했어요.", "success");
                }
                setFormOpen(false);
                setEditing(null);
                setCopySource(null);
              } catch (error) {
                showToast(getUserFacingErrorMessage(error, "일정 저장에 실패했어요."), "error");
              }
            }}
          />
        )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="일정을 삭제할까요?"
        description="삭제한 일정은 바로 복구할 수 없어요."
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!profile.coupleId || !deleteTarget) return;
          try {
            await deleteSchedule(profile.coupleId, deleteTarget.scheduleId);
            setDeleteTarget(null);
            showToast("일정을 삭제했어요.", "success");
          } catch (error) {
            showToast(getUserFacingErrorMessage(error, "일정 삭제에 실패했어요."), "error");
          }
        }}
      />
    </AppShell>
  );
}

function ScheduleList({
  loading,
  selectedDate,
  schedules,
  onEdit,
  onCopy,
  onDelete
}: {
  loading: boolean;
  selectedDate: Date;
  schedules: Schedule[];
  onEdit: (schedule: Schedule) => void;
  onCopy: (schedule: Schedule) => void;
  onDelete: (schedule: Schedule) => void;
}) {
  if (loading) {
    return <LoadingView label="월간 일정을 불러오는 중이에요" />;
  }

  return (
    <section aria-label="선택한 날의 일정" className="planner-panel min-w-0 p-4">
      <p className="planner-kicker">선택한 날</p>
      <div className="mb-3 mt-1 flex flex-wrap items-center justify-between gap-1">
        <h2 className="font-bold text-ink">{formatKoreanDate(selectedDate)}</h2>
        <span className="text-xs font-semibold text-rosewood">일정 {schedules.length}개</span>
      </div>
      {schedules.length === 0 ? (
        <EmptyView label="두 분의 첫 일정을 추가해보세요" />
      ) : (
        <div className="space-y-2">
          {schedules.map((schedule) => (
            <article key={schedule.scheduleId} className="border-b border-line py-2 last:border-0">
              <div className="flex flex-wrap items-start justify-between gap-1.5">
                <div className="min-w-0">
                  <h3 className="break-words font-semibold text-ink">{schedule.title}</h3>
                  <p className="mt-1 text-xs text-neutral-500">
                    {formatKoreanDateTime(schedule.startAt.toDate(), schedule.allDay)} · {schedule.category}
                  </p>
                  {schedule.type === "wedding" && (
                    <p className="mt-1 text-xs text-neutral-500">
                      담당 {assigneeLabel(schedule.assignee)}{schedule.vendorName ? ` · ${schedule.vendorName}` : ""}{schedule.vendorContact ? ` · ${schedule.vendorContact}` : ""}
                    </p>
                  )}
                  {schedule.description && <p className="mt-2 text-sm leading-6 text-neutral-600">{schedule.description}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    aria-label="일정 수정"
                    onClick={() => {
                      onEdit(schedule);
                    }}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-md bg-neutral-100 p-2"
                  >
                    <Edit size={16} />
                  </button>
                  <button aria-label="일정 복사" onClick={() => onCopy(schedule)} className="flex min-h-11 min-w-11 items-center justify-center rounded-md bg-neutral-100 p-2">
                    <Copy size={16} />
                  </button>
                  <button aria-label="일정 삭제" onClick={() => onDelete(schedule)} className="flex min-h-11 min-w-11 items-center justify-center rounded-md bg-red-50 p-2 text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function assigneeLabel(assignee: Schedule["assignee"]) {
  if (assignee === "groom") return "신랑";
  if (assignee === "bride") return "신부";
  return "공동";
}

function ScheduleDialog({
  intent,
  scheduleType,
  selectedDate,
  schedule,
  onSubmit,
  onCancel
}: {
  intent: "create" | "edit" | "copy";
  scheduleType: CoupleMode;
  selectedDate: Date;
  schedule?: Schedule | null;
  onSubmit: (input: ScheduleInput) => Promise<void>;
  onCancel: () => void;
}) {
  useLockBodyScroll();

  const title = intent === "edit" ? "일정 수정" : intent === "copy" ? "일정 복사" : "일정 추가";

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="schedule-dialog-title" className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-black/40 p-4">
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-lg bg-white shadow-soft">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4">
          <h2 id="schedule-dialog-title" className="text-lg font-bold text-ink">{title}</h2>
          <button type="button" aria-label="일정 폼 닫기" onClick={onCancel} className="flex min-h-11 min-w-11 items-center justify-center rounded-md bg-neutral-100 p-2 text-neutral-600">
            <X size={19} />
          </button>
        </header>
        <div className="p-5">
          <ScheduleForm
            intent={intent}
            scheduleType={scheduleType}
            selectedDate={selectedDate}
            schedule={schedule}
            onCancel={onCancel}
            onSubmit={onSubmit}
          />
        </div>
      </div>
    </div>
  );
}
