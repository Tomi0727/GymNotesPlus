import { useState, useEffect, useRef } from 'react';
import { GripVertical, Trash2, Timer } from 'lucide-react';
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Exercise } from '@/types';
import { ToggleSwitch } from './ToggleSwitch';
import { ConfirmDialog } from './ConfirmDialog';
import { SetList } from './SetList';
import { ApproxSets } from './ApproxSets';
import { triggerSetCompleteFeedback, triggerRestFinishedFeedback } from '@/lib/feedback';

interface Props {
  exercise: Exercise;
  index: number;
  isFirstWeek: boolean;
  prev?: Exercise;
  onChange: (patch: Partial<Exercise>) => void;
  onDelete: () => void;
}

export function ExerciseCard({ exercise, index, isFirstWeek,prev, onChange, onDelete }: Props) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [restTime, setRestTime] = useState<number | null>(null);
  const restBarRef = useRef<HTMLDivElement>(null);
  const defaultRest = exercise.restSeconds ?? 120;
  const { attributes, listeners, setNodeRef, transform, transition,
    isDragging } = useSortable({id: exercise.id});

  const style = {
    transform: CSS.Transform.toString(transform),
     transition, zIndex: isDragging ? 50 : undefined,
    }; 

  useEffect(() => {
    if (restTime === null || restTime <= 0) return;

    const timer = setInterval(() => {
      setRestTime((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          triggerRestFinishedFeedback();
          return null;
        }
        return prev - 1;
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleDualToggle = (on: boolean) => {
    if (on) onChange({ dualMode: true });
    else setDeactivating(true);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`overflow-hidden rounded-2xl bg-zinc-800/50 ring-1 transition-shadow duration-200 ${
        isDragging ? "scale-[1.02] bg-zinc-800 shadow 2xl shadow-black/80 ring-2 ring-emerald-500"
        : "ring-white/5"
      }`}
    >
      {/* Header del ejercicio */}
      <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2.5">
        <div {...attributes} {...listeners}
          className=" flex cursor-grab touch-none select-none 
          items-center gap-1.5 rounded-lg py-1 pr-1 active:cursor-grabbing"
        >  
          <GripVertical className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-700/70 text-xs font-bold text-zinc-400">
            {index + 1}
          </span>
        </div>
        <input
          value={exercise.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Nombre del ejercicio"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-white outline-none placeholder:text-zinc-600"
        />

        {/* Botón rápido de descanso */}
        <button
          onClick={() => setRestTime(defaultRest)}
          className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 active:scale-95 transition-all"
          title="Iniciar descanso"
        >
          <Timer className="h-3.5 w-3.5" />
          <span>Descanso</span>
        </button>

        <button
          onClick={() => setConfirmingDelete(true)}
          aria-label="Eliminar ejercicio"
          className="shrink-0 rounded-lg p-1.5 text-zinc-600 transition-colors active:text-red-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Switch de series pesada/ligeras */}
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            {exercise.dualMode ? 'Pesada + livianas' : 'Series generales'}
          </p>
          {!isFirstWeek && <p className="mt-0.5 text-[10px] text-zinc-600">Fijado desde la semana 1</p>}
        </div>
        <ToggleSwitch checked={exercise.dualMode} onChange={handleDualToggle} label="" disabled={!isFirstWeek} />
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
            if (newlyCompleted){
              triggerSetCompleteFeedback();
              setRestTime(defaultRest);
            }
            onChange({ sets });
          }}
        />

        <ApproxSets
          approx={exercise.approxSets}
          prevApprox={prev?.approxSets}
          onChange={(approxSets) => onChange({ approxSets })}
        />

        {/* Timer de descanso */}
        {restTime !== null && (
          <div 
          ref = {restBarRef}
          className="mt-3 flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-400">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Descanso</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick = {() => { 
                  const next = Math.max(15, defaultRest - 15);
                  onChange({ restSeconds: next });
                  setRestTime((prev) => (prev !== null ? Math.max(1 , prev -15) : null));
                }}
                className = "rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-bold text-zinc-300 hover:bg-white/10 active:scale-95"
                >
                -15s  
              </button>
              <span className="font-mono text-sm font-bold text-white min-w-[42px] text-center">
                {formatTime(restTime)}
              </span>

              <button
                type="button"
                onClick={() => {
                  const next = Math.min(600, defaultRest + 15);
                  onChange({ restSeconds: next });
                  setRestTime((prev) => (prev !== null ? prev + 15 : null));
                }}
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
        

{/* Cuadro de notas agrandado */}
        <label className="block mt-4">
          <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Notas / Sensaciones</span>
          <textarea
            value={exercise.notes || ''}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder={prev?.notes?.trim() || '¿Cómo te fue? (Toca la esquina inferior derecha para agrandar la caja de texto)'}
            rows={4}
            className="mt-1.5 h-24 w-full resize-y rounded-xl bg-zinc-900/90 px-3 py-2.5 text-xs leading-relaxed text-zinc-100 outline-none ring-1 ring-white/10 placeholder:text-zinc-600 focus:ring-emerald-500/50 transition-all"
          />
        </label>
      </div>

      {/* Cartel de confirmación de eliminación */}
      {confirmingDelete && (
        <div className="flex items-center justify-between gap-2 border-t border-red-500/20 bg-red-500/10 px-3 py-2.5 animate-scale-in">
          <span className="text-xs text-red-300">Se enviará a la papelera</span>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmingDelete(false)}
              className="rounded-lg bg-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 active:bg-zinc-600"
            >
              No
            </button>
            <button
              onClick={onDelete}
              className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white active:bg-red-600"
            >
              Sí, borrar
            </button>
          </div>
        </div>
      )}

      {/* Modal de confirmación para desactivar dual mode */}
      {deactivating && (
        <ConfirmDialog
          title="Desactivar series pesada/livianas"
          message="Se borrarán las series livianas de este ejercicio y se conservará solo la serie pesada. Esto borra progreso y no se puede deshacer. ¿Deseas continuar?"
          confirmLabel="Sí, desactivar"
          onConfirm={() => {
            onChange({ dualMode: false, sets: exercise.sets.slice(0, 1) });
            setDeactivating(false);
          }}
          onCancel={() => setDeactivating(false)}
        />
      )}
    </div>
  );
}