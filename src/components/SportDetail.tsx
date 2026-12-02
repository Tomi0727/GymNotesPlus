import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Pencil,
  Trash2,
  Play,
  Pause,
  Footprints,
  TrendingUp,
  TrendingDown,
  Minus,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  GripVertical,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { SportActivity, SportDayEntry, SportWeek } from '@/types';
import { uid } from '@/lib/storage';
import { getSportColor, type SportColorTheme } from '@/lib/sportColors';
import { SportIcon } from './SportIcons';
import { RestInput, formatRestMMSS } from './RestInput';
import { ConfirmDialog } from './ConfirmDialog';
import { triggerRestFinishedFeedback, triggerSetCompleteFeedback } from '@/lib/feedback';

const DEFAULT_WEEK_DAYS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

function createDefaultSportDays(templateDays?: SportDayEntry[]): SportDayEntry[] {
  if (templateDays && templateDays.length > 0) {
    return templateDays.map((d) => ({
      id: uid(),
      label: d.label,
      elapsedSeconds: 0,
      steps: 0,
      restSeconds: d.restSeconds,
      notes: '',
      finished: false,
    }));
  }
  return DEFAULT_WEEK_DAYS.map((label) => ({
    id: uid(),
    label,
    elapsedSeconds: 0,
    steps: 0,
    restSeconds: 60,
    notes: '',
    finished: false,
  }));
}

function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function hasDayData(day: SportDayEntry): boolean {
  return (
    day.elapsedSeconds > 0 ||
    day.steps > 0 ||
    Boolean(day.notes && day.notes.trim().length > 0) ||
    Boolean(day.finished)
  );
}

interface DayCardProps {
  day: SportDayEntry;
  idx: number;
  totalDays: number;
  theme: SportColorTheme;
  isRunning: boolean;
  isResting: boolean;
  restingRemaining: number;
  comparison?: {
    prevLabel: string;
    timeDiff: number;
    stepsDiff: number;
    hasPrev: boolean;
  };
  onUpdate: (patch: Partial<SportDayEntry>) => void;
  onToggleRun: () => void;
  onStartRest: (seconds: number) => void;
  onAdjustRest: (delta: number) => void;
  onCancelRest: () => void;
  onFinish: () => void;
  onRequestDelete: () => void;
}

function SortableSportDayCard({
  day,
  idx,
  totalDays,
  theme,
  isRunning,
  isResting,
  restingRemaining,
  comparison,
  onUpdate,
  onToggleRun,
  onStartRest,
  onAdjustRest,
  onCancelRest,
  onFinish,
  onRequestDelete,
}: DayCardProps) {
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelDraft, setLabelDraft] = useState(day.label);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: day.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  const dayRest = day.restSeconds ?? 60;

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-day-idx={idx}
      className={`w-[86%] shrink-0 snap-center overflow-hidden rounded-2xl transition-shadow duration-200 ring-1 ${
        isDragging
          ? 'bg-zinc-800 shadow-2xl shadow-black/80 ring-2 ring-emerald-500'
          : day.finished
          ? `bg-zinc-800/60 ${theme.cardRing}`
          : 'bg-zinc-800/60 ring-white/10'
      }`}
    >
      {/* Header de la tarjeta: grip horizontal + nombre editable + descanso + borrar */}
      <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2.5">
        <div
          {...attributes}
          {...listeners}
          className="flex cursor-grab touch-none select-none items-center rounded-lg py-1 pr-0.5 active:cursor-grabbing"
          title="Mantener y arrastrar para reordenar"
        >
          <GripVertical className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
        </div>

        {editingLabel ? (
          <input
            autoFocus
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            onBlur={() => {
              if (labelDraft.trim()) onUpdate({ label: labelDraft.trim() });
              setEditingLabel(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
            className="min-w-0 flex-1 rounded-lg bg-zinc-900 px-2 py-1 text-sm font-bold text-white outline-none ring-1 ring-emerald-500/50"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setLabelDraft(day.label);
              setEditingLabel(true);
            }}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
            title="Toca para editar el nombre del día"
          >
            <span className="truncate text-[15px] font-bold text-white">{day.label}</span>
            <Pencil className="h-3 w-3 shrink-0 text-zinc-500" />
          </button>
        )}

        {/* Descanso editable (mm:ss) + botón iniciar */}
        <div className="flex shrink-0 items-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20">
          <RestInput
            seconds={day.restSeconds}
            defaultSeconds={60}
            onChange={(restSeconds) => onUpdate({ restSeconds })}
            ariaLabel="Descanso"
            title="Descanso editable"
            variant="emerald"
          />
          <button
            type="button"
            onClick={() => onStartRest(dayRest)}
            className="flex items-center justify-center border-l border-emerald-500/20 px-2 py-1.5 text-emerald-400 hover:bg-emerald-500/20 active:scale-95"
            title="Iniciar descanso"
          >
            <Play className="h-3 w-3 fill-current" />
          </button>
        </div>

        {totalDays > 1 && (
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label="Eliminar día"
            className="shrink-0 rounded-lg p-1 text-zinc-600 transition-colors active:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Contenido de la tarjeta */}
      <div className="space-y-4 p-3.5">
        {/* Timer de actividad + Pasos */}
        <div className="rounded-xl bg-zinc-900/80 p-3 ring-1 ring-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Tiempo de actividad
              </p>
              <p className="mt-0.5 font-mono text-2xl font-black text-white">
                {formatDuration(day.elapsedSeconds)}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {day.elapsedSeconds > 0 && !isRunning && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      elapsedSeconds: 0,
                      steps: 0,
                      finished: false,
                    })
                  }
                  title="Reiniciar contador"
                  className="rounded-xl bg-zinc-800 p-2.5 text-zinc-400 active:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onToggleRun}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white transition-all active:scale-95 ${
                  isRunning ? 'bg-amber-500' : theme.accentBg
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>{day.elapsedSeconds > 0 ? 'Reanudar' : 'Iniciar actividad'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Contador de pasos */}
          <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Footprints className={`h-4 w-4 ${theme.accentText}`} />
              <span>Pasos</span>
              {isRunning && (
                <span className="ml-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                  Contando
                </span>
              )}
            </div>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={day.steps || ''}
              placeholder="0"
              onChange={(e) =>
                onUpdate({
                  steps: Math.max(0, parseInt(e.target.value || '0', 10) || 0),
                })
              }
              aria-label="Cantidad de pasos"
              className="w-24 rounded-lg bg-zinc-800 px-2.5 py-1 text-right font-mono text-sm font-bold text-white outline-none ring-1 ring-white/10 focus:ring-emerald-500/50"
            />
          </div>
        </div>

        {/* Barra de descanso activo si fue iniciado */}
        {isResting && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">
            <span>Descanso</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAdjustRest(-15)}
                className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-bold text-zinc-300"
              >
                -15s
              </button>
              <span className="font-mono text-sm font-bold text-white">
                {formatRestMMSS(restingRemaining)}
              </span>
              <button
                type="button"
                onClick={() => onAdjustRest(15)}
                className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-bold text-zinc-300"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={onCancelRest}
                className="ml-1 text-zinc-400"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Cuadro de notas */}
        <label className="block">
          <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Notas / Sensaciones
          </span>
          <textarea
            value={day.notes || ''}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            placeholder="¿Cómo te fue? (Recorrido, ritmo, sensaciones...)"
            rows={4}
            className="mt-1.5 h-24 w-full resize-y rounded-xl bg-zinc-900/90 px-3 py-2.5 text-xs leading-relaxed text-zinc-100 outline-none ring-1 ring-white/10 placeholder:text-zinc-600 focus:ring-emerald-500/50 transition-all"
          />
        </label>

        {/* Botón Finalizar + Comparación */}
        <button
          type="button"
          onClick={onFinish}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition-all active:scale-[0.98] ${
            day.finished ? 'bg-emerald-600' : theme.accentBg
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{day.finished ? 'Finalizado' : 'Finalizar'}</span>
        </button>

        {comparison && comparison.hasPrev && (
          <div className="rounded-xl bg-zinc-900/90 p-3 text-xs ring-1 ring-white/10">
            <p className="font-semibold text-zinc-400">
              Comparado con {comparison.prevLabel}:
            </p>
            <div className="mt-1.5 space-y-1">
              <p className="flex items-center gap-1.5 font-medium text-zinc-200">
                {comparison.timeDiff > 0 ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                ) : comparison.timeDiff < 0 ? (
                  <TrendingDown className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Minus className="h-3.5 w-3.5 text-zinc-400" />
                )}
                <span>
                  Tiempo:{' '}
                  {comparison.timeDiff > 0
                    ? `+${formatDuration(comparison.timeDiff)} (mejor)`
                    : comparison.timeDiff < 0
                    ? `-${formatDuration(Math.abs(comparison.timeDiff))} (menor)`
                    : 'igual'}
                </span>
              </p>
              <p className="flex items-center gap-1.5 font-medium text-zinc-200">
                {comparison.stepsDiff > 0 ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                ) : comparison.stepsDiff < 0 ? (
                  <TrendingDown className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Minus className="h-3.5 w-3.5 text-zinc-400" />
                )}
                <span>
                  Pasos:{' '}
                  {comparison.stepsDiff > 0
                    ? `+${comparison.stepsDiff.toLocaleString()} (mejor)`
                    : comparison.stepsDiff < 0
                    ? `${comparison.stepsDiff.toLocaleString()} (menor)`
                    : 'igual'}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface Props {
  sport: SportActivity;
  onBack: () => void;
  onRenameSport: (title: string) => void;
  onUpdateWeek: (week: SportWeek) => void;
  onCompleteWeek: (weekId: string) => void;
  onDeleteWeek: (weekId: string) => void;
  onDeleteSportDay: (weekId: string, sportDayId: string) => void;
  onReorderSportDays: (weekId: string, from: number, to: number) => void;
}

export function SportDetail({
  sport,
  onBack,
  onRenameSport,
  onUpdateWeek,
  onCompleteWeek,
  onDeleteWeek,
  onDeleteSportDay,
  onReorderSportDays,
}: Props) {
  const theme = getSportColor(sport.color);
  const [activeWeekIdx, setActiveWeekIdx] = useState(Math.max(0, sport.weeks.length - 1));
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [renamingSport, setRenamingSport] = useState(false);
  const [sportTitleDraft, setSportTitleDraft] = useState(sport.title);
  const [confirmDeleteWeek, setConfirmDeleteWeek] = useState(false);
  const [confirmDeleteDayTarget, setConfirmDeleteDayTarget] = useState<SportDayEntry | null>(null);
  const [disableSnap, setDisableSnap] = useState(false);

  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const isInput = (el: EventTarget | null) =>
      el instanceof HTMLElement &&
      (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

    const onFocusIn = (e: FocusEvent) => {
      if (isInput(e.target)) setKeyboardOpen(true);
    };

    const onFocusOut = () => {
      window.setTimeout(() => {
        if (!isInput(document.activeElement)) {
          setKeyboardOpen(false);
        }
      }, 80);
    };

    const vv = window.visualViewport;
    const onViewportResize = () => {
      if (!vv) return;
      if (vv.height < window.innerHeight * 0.78) {
        setKeyboardOpen(true);
      } else if (!isInput(document.activeElement)) {
        setKeyboardOpen(false);
      }
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    vv?.addEventListener('resize', onViewportResize);

    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      vv?.removeEventListener('resize', onViewportResize);
    };
  }, []);
  const [runningDayId, setRunningDayId] = useState<string | null>(null);
  const [restingDay, setRestingDay] = useState<{ dayId: string; remaining: number } | null>(null);
  const [comparisonByDay, setComparisonByDay] = useState<
    Record<
      string,
      {
        prevLabel: string;
        timeDiff: number;
        stepsDiff: number;
        hasPrev: boolean;
      }
    >
  >({});

  const tabListRef = useRef<HTMLDivElement>(null);
  const daysCarouselRef = useRef<HTMLDivElement>(null);
  const snapTimerRef = useRef<number | null>(null);
  const sportRef = useRef(sport);
  sportRef.current = sport;
  const activeWeekIdxRef = useRef(activeWeekIdx);
  activeWeekIdxRef.current = activeWeekIdx;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
  );

  useEffect(() => {
    if (activeWeekIdx >= sport.weeks.length) {
      setActiveWeekIdx(Math.max(0, sport.weeks.length - 1));
    }
  }, [sport.weeks.length, activeWeekIdx]);

  useEffect(() => {
    setActiveDayIdx(0);
    if (daysCarouselRef.current) {
      daysCarouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [activeWeekIdx]);

  useEffect(() => {
    const el = tabListRef.current?.querySelector(`[data-idx="${activeWeekIdx}"]`) as HTMLElement | null;
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeWeekIdx]);

  const scrollToDayIndex = (index: number) => {
    const container = daysCarouselRef.current;
    if (!container) return;
    const card = container.querySelector(`[data-day-idx="${index}"]`) as HTMLElement | null;
    if (!card) return;

    setActiveDayIdx(index);
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    setDisableSnap(true);

    requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const deltaX =
        cardRect.left - containerRect.left - (containerRect.width - cardRect.width) / 2;

      container.scrollTo({
        left: Math.max(0, container.scrollLeft + deltaX),
        behavior: 'smooth',
      });

      snapTimerRef.current = window.setTimeout(() => {
        setDisableSnap(false);
      }, 420);
    });
  };

  const handleCarouselScroll = () => {
    if (disableSnap) return;
    const container = daysCarouselRef.current;
    if (!container) return;
    const center = container.scrollLeft + container.clientWidth / 2;
    const cards = Array.from(container.querySelectorAll('[data-day-idx]')) as HTMLElement[];
    let closestIdx = 0;
    let closestDist = Infinity;
    cards.forEach((card) => {
      const idx = Number(card.dataset.dayIdx ?? 0);
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(center - cardCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });
    if (closestIdx !== activeDayIdx) {
      setActiveDayIdx(closestIdx);
    }
  };

  useEffect(() => {
    if (!runningDayId) return;
    const interval = window.setInterval(() => {
      const currentWeek = sportRef.current.weeks[activeWeekIdxRef.current];
      if (!currentWeek) return;
      const target = currentWeek.days.find((d) => d.id === runningDayId);
      if (!target) return;
      onUpdateWeek({
        ...currentWeek,
        days: currentWeek.days.map((d) =>
          d.id === runningDayId ? { ...d, elapsedSeconds: d.elapsedSeconds + 1 } : d,
        ),
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [runningDayId, onUpdateWeek]);

  useEffect(() => {
    if (!runningDayId) return;

    let lastStepTime = 0;
    let lastMag = 9.8;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
      const mag = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const delta = Math.abs(mag - lastMag);
      lastMag = mag;

      const now = Date.now();
      if (delta > 2.4 && now - lastStepTime > 320) {
        lastStepTime = now;
        const currentWeek = sportRef.current.weeks[activeWeekIdxRef.current];
        if (!currentWeek) return;
        onUpdateWeek({
          ...currentWeek,
          days: currentWeek.days.map((d) =>
            d.id === runningDayId ? { ...d, steps: d.steps + 1 } : d,
          ),
        });
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [runningDayId, onUpdateWeek]);

  useEffect(() => {
    if (!restingDay || restingDay.remaining <= 0) return;
    const interval = window.setInterval(() => {
      setRestingDay((prev) => {
        if (!prev) return null;
        if (prev.remaining <= 1) {
          triggerRestFinishedFeedback();
          return null;
        }
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [restingDay]);

  const activeWeek = sport.weeks[activeWeekIdx];
  const prevWeek = activeWeekIdx > 0 ? sport.weeks[activeWeekIdx - 1] : undefined;

  const handleDragStart = () => {
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    setDisableSnap(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setDisableSnap(false);
    const { active, over } = event;
    if (!activeWeek || !over || active.id === over.id) return;
    const fromIndex = activeWeek.days.findIndex((d) => d.id === active.id);
    const toIndex = activeWeek.days.findIndex((d) => d.id === over.id);
    if (fromIndex !== -1 && toIndex !== -1) {
      onReorderSportDays(activeWeek.id, fromIndex, toIndex);
      requestAnimationFrame(() => scrollToDayIndex(toIndex));
    }
  };

  const updateDayEntry = (dayId: string, patch: Partial<SportDayEntry>) => {
    if (!activeWeek) return;
    onUpdateWeek({
      ...activeWeek,
      days: activeWeek.days.map((d) => (d.id === dayId ? { ...d, ...patch } : d)),
    });
  };

  const addDayToWeek = () => {
    if (!activeWeek) return;
    const newIdx = activeWeek.days.length;
    const newDay: SportDayEntry = {
      id: uid(),
      label: `Día ${newIdx + 1}`,
      elapsedSeconds: 0,
      steps: 0,
      restSeconds: 60,
      notes: '',
      finished: false,
    };
    onUpdateWeek({ ...activeWeek, days: [...activeWeek.days, newDay] });
    requestAnimationFrame(() => scrollToDayIndex(newIdx));
  };

  const handleRequestDeleteDay = (day: SportDayEntry) => {
    if (!activeWeek) return;
    if (hasDayData(day)) {
      setConfirmDeleteDayTarget(day);
    } else {
      if (runningDayId === day.id) setRunningDayId(null);
      onDeleteSportDay(activeWeek.id, day.id);
    }
  };

  const findPreviousRecord = (dayIndex: number): { entry: SportDayEntry; label: string } | null => {
    if (!activeWeek) return null;
    for (let i = dayIndex - 1; i >= 0; i--) {
      const candidate = activeWeek.days[i];
      if (candidate && (candidate.finished || candidate.elapsedSeconds > 0 || candidate.steps > 0)) {
        return { entry: candidate, label: candidate.label };
      }
    }
    if (prevWeek) {
      for (let i = prevWeek.days.length - 1; i >= 0; i--) {
        const candidate = prevWeek.days[i];
        if (candidate && (candidate.finished || candidate.elapsedSeconds > 0 || candidate.steps > 0)) {
          return { entry: candidate, label: `${candidate.label} (${prevWeek.label})` };
        }
      }
    }
    return null;
  };

  const handleFinishDay = (day: SportDayEntry, dayIndex: number) => {
    if (runningDayId === day.id) setRunningDayId(null);
    triggerSetCompleteFeedback();
    updateDayEntry(day.id, { finished: true });

    const prev = findPreviousRecord(dayIndex);
    if (!prev) {
      setComparisonByDay((cur) => ({
        ...cur,
        [day.id]: { prevLabel: '', timeDiff: 0, stepsDiff: 0, hasPrev: false },
      }));
      return;
    }

    setComparisonByDay((cur) => ({
      ...cur,
      [day.id]: {
        prevLabel: prev.label,
        timeDiff: day.elapsedSeconds - prev.entry.elapsedSeconds,
        stepsDiff: day.steps - prev.entry.steps,
        hasPrev: true,
      },
    }));
  };

  const getWeekAverages = (week?: SportWeek) => {
    if (!week) return null;
    const activeDays = week.days.filter(
      (d) => d.finished || d.elapsedSeconds > 0 || d.steps > 0,
    );
    if (activeDays.length === 0) return null;
    const totalSeconds = activeDays.reduce((acc, d) => acc + d.elapsedSeconds, 0);
    const totalSteps = activeDays.reduce((acc, d) => acc + d.steps, 0);
    return {
      count: activeDays.length,
      avgSeconds: Math.round(totalSeconds / activeDays.length),
      avgSteps: Math.round(totalSteps / activeDays.length),
    };
  };

  const currentAvg = getWeekAverages(activeWeek);
  const prevAvg = getWeekAverages(prevWeek);

  const commitRenameSport = () => {
    const t = sportTitleDraft.trim();
    if (t) onRenameSport(t);
    setRenamingSport(false);
  };

  const totalSlides = activeWeek ? activeWeek.days.length + 1 : 0;
  const safeDayIdx = activeWeek ? Math.min(activeDayIdx, totalSlides - 1) : 0;

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-32 pt-[max(0,env(safe-area-inset-top))]">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            onClick={onBack}
            className="-ml-1 rounded-xl p-2 text-zinc-400 transition-colors active:text-white"
            aria-label="Volver"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${theme.badgeBg} ${theme.badgeText}`}
          >
            <SportIcon icon={sport.icon} className="h-4 w-4" />
          </span>

          {renamingSport ? (
            <input
              autoFocus
              value={sportTitleDraft}
              onChange={(e) => setSportTitleDraft(e.target.value)}
              onBlur={commitRenameSport}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRenameSport();
                if (e.key === 'Escape') setRenamingSport(false);
              }}
              className="flex-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-base font-bold text-white outline-none ring-1 ring-emerald-500/50"
            />
          ) : (
            <h1 className="flex-1 truncate text-base font-bold text-white">{sport.title}</h1>
          )}

          {!renamingSport && (
            <button
              onClick={() => {
                setSportTitleDraft(sport.title);
                setRenamingSport(true);
              }}
              className="rounded-xl p-2 text-zinc-500 transition-colors active:text-white"
              aria-label="Renombrar deporte"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Pestañas de semanas */}
        {sport.weeks.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-3">
            <div
              ref={tabListRef}
              className="flex flex-1 gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {sport.weeks.map((w, i) => (
                <button
                  key={w.id}
                  data-idx={i}
                  onClick={() => setActiveWeekIdx(i)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                    i === activeWeekIdx
                      ? `${theme.accentBg} text-white shadow-lg`
                      : 'bg-zinc-800/70 text-zinc-400 active:bg-zinc-700'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setConfirmDeleteWeek(true)}
              className="shrink-0 rounded-full bg-zinc-800/70 p-2 text-zinc-500 transition-colors active:text-red-400"
              aria-label="Eliminar semana"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Cuerpo */}
      <div className="px-4">
        {sport.weeks.length === 0 && (
          <div className="mt-24 flex flex-col items-center text-center">
            <p className="text-base font-medium text-zinc-300">Aún no hay semanas</p>
            <p className="mt-1 text-sm text-zinc-500">
              Crea tu primera semana con los días de lunes a domingo.
            </p>
            <button
              onClick={() => {
                onUpdateWeek({
                  id: uid(),
                  label: 'Semana 1',
                  days: createDefaultSportDays(),
                });
                setActiveWeekIdx(0);
              }}
              className={`mt-6 flex items-center gap-2 rounded-xl ${theme.accentBg} px-5 py-2.5 text-sm font-semibold text-white active:opacity-90`}
            >
              <Plus className="h-4 w-4" /> Crear Semana 1
            </button>
          </div>
        )}

        {activeWeek && (
          <>
            {/* Resumen semanal y comparación de promedio con semana anterior */}
            {currentAvg && (
              <div className={`mb-3 rounded-2xl ${theme.cardBg} p-3.5 ring-1 ${theme.cardRing}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300">
                    Promedio {activeWeek.label} ({currentAvg.count}{' '}
                    {currentAvg.count === 1 ? 'día' : 'días'})
                  </span>
                  <span className="font-mono font-bold text-white">
                    {formatDuration(currentAvg.avgSeconds)} · {currentAvg.avgSteps.toLocaleString()} pasos
                  </span>
                </div>

                {prevAvg && (
                  <p className="mt-1.5 text-xs font-medium text-zinc-200">
                    {(() => {
                      const stepsDelta = currentAvg.avgSteps - prevAvg.avgSteps;
                      const timeDelta = currentAvg.avgSeconds - prevAvg.avgSeconds;
                      if (stepsDelta > 0) {
                        return `Esta semana promediaste ${stepsDelta.toLocaleString()} pasos más que la anterior, ¡sigue así!`;
                      }
                      if (stepsDelta < 0) {
                        return `Esta semana promediaste ${Math.abs(stepsDelta).toLocaleString()} pasos menos que la anterior.`;
                      }
                      if (timeDelta > 0) {
                        return `Esta semana promediaste ${formatDuration(timeDelta)} más por sesión que la anterior, ¡sigue así!`;
                      }
                      return 'Mantuviste el mismo promedio que la semana anterior.';
                    })()}
                  </p>
                )}
              </div>
            )}

            {/* Carrusel Horizontal de Días con Reordenamiento Drag & Drop Horizontal */}
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              autoScroll={false}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setDisableSnap(false)}
            >
              <SortableContext
                items={activeWeek.days.map((d) => d.id)}
                strategy={horizontalListSortingStrategy}
              >
                <div
                  ref={daysCarouselRef}
                  onScroll={handleCarouselScroll}
                  className={`-mx-4 flex gap-3 overflow-x-auto px-4 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                    disableSnap ? 'snap-none' : 'snap-x snap-mandatory'
                  }`}
                >
                  {activeWeek.days.map((day, idx) => (
                    <SortableSportDayCard
                      key={day.id}
                      day={day}
                      idx={idx}
                      totalDays={activeWeek.days.length}
                      theme={theme}
                      isRunning={runningDayId === day.id}
                      isResting={restingDay?.dayId === day.id}
                      restingRemaining={restingDay?.dayId === day.id ? restingDay.remaining : 0}
                      comparison={comparisonByDay[day.id]}
                      onUpdate={(patch) => updateDayEntry(day.id, patch)}
                      onToggleRun={() => setRunningDayId(runningDayId === day.id ? null : day.id)}
                      onStartRest={(seconds) => setRestingDay({ dayId: day.id, remaining: seconds })}
                      onAdjustRest={(delta) =>
                        setRestingDay((prev) =>
                          prev ? { ...prev, remaining: Math.max(1, prev.remaining + delta) } : null,
                        )
                      }
                      onCancelRest={() => setRestingDay(null)}
                      onFinish={() => handleFinishDay(day, idx)}
                      onRequestDelete={() => handleRequestDeleteDay(day)}
                    />
                  ))}

                  {/* Tarjeta al final del scroll horizontal para añadir otro día */}
                  <button
                    type="button"
                    data-day-idx={activeWeek.days.length}
                    onClick={addDayToWeek}
                    className="flex min-h-[380px] w-40 shrink-0 snap-center flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-700 text-xs font-semibold text-zinc-400 transition-colors active:border-emerald-500/50 active:text-emerald-400"
                  >
                    <Plus className="h-5 w-5" />
                    <span>Añadir día</span>
                  </button>
                </div>
              </SortableContext>
            </DndContext>

            {/* Bloque abajo para crear la siguiente semana */}
            <div className="mt-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 p-4 ring-1 ring-emerald-500/20">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">Completar {activeWeek.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                    Crea la siguiente semana copiando los días configurados con los contadores en cero.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  onCompleteWeek(activeWeek.id);
                  setActiveWeekIdx(sport.weeks.length);
                }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-white transition-all active:scale-[0.98] active:bg-emerald-600"
              >
                <CheckCircle2 className="h-4 w-4" /> Completar Semana
              </button>
            </div>
          </>
        )}
      </div>

      {/* Barra flotante fija abajo para pasar rápido entre días */}
      {activeWeek && (
        <div
          className={`fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md justify-center px-4 pointer-events-none transition-all duration-200 ${
            keyboardOpen ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <div
            className={`flex items-center gap-3 rounded-full bg-zinc-900/95 px-3 py-2 shadow-2xl shadow-black/80 ring-1 ring-white/15 backdrop-blur-md ${
              keyboardOpen ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                if (safeDayIdx > 0) scrollToDayIndex(safeDayIdx - 1);
              }}
              disabled={safeDayIdx <= 0}
              aria-label="Día anterior"
              className="flex h-9 w-11 items-center justify-center rounded-full bg-zinc-800 text-zinc-100 transition-colors active:bg-zinc-700 disabled:opacity-25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <span className="min-w-[3.5rem] text-center font-mono text-xs font-bold text-zinc-300">
              {safeDayIdx < activeWeek.days.length
                ? `${safeDayIdx + 1} / ${activeWeek.days.length}`
                : '+'}
            </span>

            <button
              type="button"
              onClick={() => {
                if (safeDayIdx < totalSlides - 1) scrollToDayIndex(safeDayIdx + 1);
              }}
              disabled={safeDayIdx >= totalSlides - 1}
              aria-label="Día siguiente"
              className="flex h-9 w-11 items-center justify-center rounded-full bg-zinc-800 text-zinc-100 transition-colors active:bg-zinc-700 disabled:opacity-25"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Confirmación cuando el día a eliminar tiene datos */}
      {confirmDeleteDayTarget && activeWeek && (
        <ConfirmDialog
          title="Eliminar día con registros"
          message={`"${confirmDeleteDayTarget.label}" tiene datos guardados. Se enviará a la papelera.`}
          confirmLabel="Sí, eliminar"
          onConfirm={() => {
            if (runningDayId === confirmDeleteDayTarget.id) setRunningDayId(null);
            onDeleteSportDay(activeWeek.id, confirmDeleteDayTarget.id);
            setConfirmDeleteDayTarget(null);
          }}
          onCancel={() => setConfirmDeleteDayTarget(null)}
        />
      )}

      {confirmDeleteWeek && activeWeek && (
        <ConfirmDialog
          title="Eliminar semana"
          message={`Se borrará "${activeWeek.label}" con todos sus registros.`}
          confirmLabel="Eliminar"
          onConfirm={() => {
            onDeleteWeek(activeWeek.id);
            setConfirmDeleteWeek(false);
          }}
          onCancel={() => setConfirmDeleteWeek(false)}
        />
      )}
    </div>
  );
}