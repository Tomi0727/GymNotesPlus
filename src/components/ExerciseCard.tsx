import { useState, useEffect, useRef } from 'react';
import { GripVertical, Trash2, Play } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Exercise } from '@/types';
import { useI18n } from '@/lib/i18n';
import { ToggleSwitch } from './ToggleSwitch';
import { SetList } from './SetList';
import { ApproxSets } from './ApproxSets';
import { RestInput, formatRestMMSS } from './RestInput';
import { triggerSetCompleteFeedback, triggerRestFinishedFeedback } from '@/lib/feedback';

interface Props {
  exercise: Exercise;
  index: number;
  isFirstWeek: boolean;
  prev?: Exercise;
  onChange: (patch: Partial<Exercise>) => void;
  onDelete: () => void;
}

export function ExerciseCard({ exercise, index, prev, onChange, onDelete }: Props) {
  const { t } = useI18n();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [restTime, setRestTime] = useState<number | null>(null);
  const [restKind, setRestKind] = useState<'set' | 'approx'>('set');
  const restBarRef = useRef<HTMLDivElement>(null);

  const defaultRest = exercise.restSeconds ?? 120;
  const defaultApproxRest = exercise.approxRestSeconds ?? 60;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: exercise.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  useEffect(() => {
    if (restTime === null || restTime <= 0) return;

    const timer = setInterval(() => {
      setRestTime((prevTime) => {
        if (prevTime === null) return null;
        if (prevTime <= 1) {
          triggerRestFinishedFeedback();
          return null;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [restTime]);

  useEffect(() => {
    if (restTime !== null && restBarRef.current) {
      restBarRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [restTime !== null]);

  const startRest = (seconds: number, kind: 'set' | 'approx') => {
    setRestKind(kind);
    setRestTime(seconds);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`overflow-hidden rounded-2xl bg-zinc-800/50 ring-1 transition-shadow duration-200 ${
        isDragging
          ? 'scale-[1.02] bg-zinc-800 shadow-2xl shadow-black/80 ring-2 ring-emerald-500'
          : 'ring-white/5'
      }`}
    >
      {/* Header del ejercicio */}
      <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2.5">
        <div
          {...attributes}
          {...listeners}
          className="flex cursor-grab touch-none select-none items-center gap-1.5 rounded-lg py-1 pr-1 active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-700/70 text-xs font-bold text-zinc-400">
            {index + 1}
          </span>
        </div>

        <input
          value={exercise.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder={t.exercisePlaceholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-white outline-none placeholder:text-zinc-600"
        />

        {/* Descanso editable (mm:ss) + botón iniciar */}
        <div className="flex shrink-0 items-center rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20">
          <RestInput
            seconds={exercise.restSeconds}
            defaultSeconds={120}
            onChange={(restSeconds) => onChange({ restSeconds })}
            ariaLabel={t.restBetweenSetsAria}
            title={t.restBetweenSetsTitle}
            variant="emerald"
          />
          <button
            type="button"
            onClick={() => startRest(defaultRest, 'set')}
            className="flex items-center justify-center border-l border-emerald-500/20 px-2 py-1.5 text-emerald-400 transition-all hover:bg-emerald-500/20 active:scale-95"
            title={t.startRestManual}
            aria-label={t.startRestManual}
          >
            <Play className="h-3 w-3 fill-current" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          aria-label={t.deleteExerciseAria}
          className="shrink-0 rounded-lg p-1.5 text-zinc-600 transition-colors active:text-red-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Switch visual de series pesada/livianas */}
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            {exercise.dualMode ? t.dualModeOn : t.dualModeOff}
          </p>
        </div>
        <ToggleSwitch
          checked={exercise.dualMode}
          onChange={(on) => onChange({ dualMode: on })}
          label=""
        />
      </div>

      {/* Listas de series + Timer + Notas */}
      <div className="space-y-5 p-3">
        <SetList
          sets={exercise.sets}
          dualMode={exercise.dualMode}
          prevSets={prev?.sets}
          onChange={(sets) => {
            const newlyCompleted = sets.some((s) => {
              const prevSet = exercise.sets.find((os) => os.id === s.id);
              return Boolean(s.completed) && !prevSet?.completed;
            });
            if (newlyCompleted) {
              triggerSetCompleteFeedback();
              startRest(defaultRest, 'set');
            }
            onChange({ sets });
          }}
        />

        <ApproxSets
          approx={exercise.approxSets}
          prevApprox={prev?.approxSets}
          approxRestSeconds={exercise.approxRestSeconds}
          hidden={exercise.hideApprox}
          onToggleHidden={() => onChange({ hideApprox: !exercise.hideApprox })}
          onChangeRestSeconds={(approxRestSeconds) => onChange({ approxRestSeconds })}
          onChange={(approxSets) => {
            const newlyCompleted = approxSets.some((a) => {
              const prevApprox = exercise.approxSets.find((oa) => oa.id === a.id);
              return Boolean(a.completed) && !prevApprox?.completed;
            });
            if (newlyCompleted) {
              triggerSetCompleteFeedback();
              startRest(defaultApproxRest, 'approx');
            }
            onChange({ approxSets });
          }}
        />

        {/* Timer de descanso activo */}
        {restTime !== null && (
          <div
            ref={restBarRef}
            className="mt-3 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400"
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
              <span>
                {t.rest} ({restKind === 'set' ? t.restLabelSet : t.restLabelApprox})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setRestTime((prevTime) => (prevTime !== null ? Math.max(1, prevTime - 15) : null))
                }
                className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-bold text-zinc-300 hover:bg-white/10 active:scale-95"
              >
                -15s
              </button>
              <span className="min-w-[42px] text-center font-mono text-sm font-bold text-white">
                {formatRestMMSS(restTime)}
              </span>

              <button
                type="button"
                onClick={() =>
                  setRestTime((prevTime) => (prevTime !== null ? prevTime + 15 : null))
                }
                className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-bold text-zinc-300 hover:bg-white/10 active:scale-95"
              >
                +15s
              </button>

              <button
                type="button"
                onClick={() => setRestTime(null)}
                className="ml-1 text-zinc-500 hover:text-zinc-300 active:scale-95"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Cuadro de notas */}
        <label className="mt-4 block">
          <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            {t.notesLabel}
          </span>
          <textarea
            value={exercise.notes || ''}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder={prev?.notes?.trim() || t.notesPlaceholderGym}
            rows={4}
            className="mt-1.5 h-24 w-full resize-y rounded-xl bg-zinc-900/90 px-3 py-2.5 text-xs leading-relaxed text-zinc-100 outline-none ring-1 ring-white/10 placeholder:text-zinc-600 focus:ring-emerald-500/50 transition-all"
          />
        </label>
      </div>

      {/* Cartel de confirmación de eliminación */}
      {confirmingDelete && (
        <div className="flex items-center justify-between gap-2 border-t border-red-500/20 bg-red-500/10 px-3 py-2.5 animate-scale-in">
          <span className="text-xs text-red-300">{t.sentToTrash}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="rounded-lg bg-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 active:bg-zinc-600"
            >
              {t.no}
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white active:bg-red-600"
            >
              {t.yesDelete}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}