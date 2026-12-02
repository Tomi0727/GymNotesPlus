import { Plus, X, EyeOff, Eye } from 'lucide-react';
import type { ApproxSet } from '@/types';
import { uid } from '@/lib/storage';
import { RestInput, formatRestMMSS } from './RestInput';

const MAX_APPROX_SETS = 10;

interface Props {
  approx: ApproxSet[];
  prevApprox?: ApproxSet[];
  approxRestSeconds?: number;
  hidden?: boolean;
  onToggleHidden: () => void;
  onChangeRestSeconds: (seconds: number | undefined) => void;
  onChange: (approx: ApproxSet[]) => void;
}

const TILE_INPUT =
  'h-6 w-full min-w-0 bg-transparent text-center text-xs text-zinc-100 outline-none placeholder:text-zinc-500';

export function ApproxSets({
  approx,
  prevApprox,
  approxRestSeconds,
  hidden = false,
  onToggleHidden,
  onChangeRestSeconds,
  onChange,
}: Props) {
  const updateApprox = (id: string, patch: Partial<ApproxSet>) =>
    onChange(approx.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const removeApprox = (id: string) => onChange(approx.filter((a) => a.id !== id));
  const addApprox = () => onChange([...approx, { id: uid(), reps: '', weight: '' }]);

  const restValue = approxRestSeconds ?? 60;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            Series de aproximación
          </span>
          {!hidden && (
            <span className="text-[11px] font-medium text-zinc-600">
              {approx.length}/{MAX_APPROX_SETS}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!hidden && (
            <RestInput
              seconds={approxRestSeconds}
              defaultSeconds={60}
              onChange={onChangeRestSeconds}
              ariaLabel="Tiempo de descanso en aproximación"
              title="Descanso tras serie de aproximación"
              variant="zinc"
            />
          )}

          <button
            type="button"
            onClick={onToggleHidden}
            aria-label={hidden ? 'Mostrar series de aproximación' : 'Ocultar series de aproximación'}
            title={hidden ? 'Mostrar series de aproximación' : 'Ocultar series de aproximación'}
            className="flex items-center gap-1 rounded-lg bg-zinc-900/80 px-2 py-1 text-[11px] font-medium text-zinc-400 ring-1 ring-white/5 transition-colors hover:text-zinc-200 active:scale-95"
          >
            {hidden ? (
              <>
                <Eye className="h-3 w-3 text-emerald-400" />
                <span>Mostrar ({approx.length})</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3 w-3" />
                <span>Ocultar</span>
              </>
            )}
          </button>
        </div>
      </div>

      {!hidden && (
        <div className="grid grid-cols-5 gap-2">
          {approx.map((a, i) => {
            const prev = prevApprox?.[i];
            return (
              <div
                key={a.id}
                className={`relative flex flex-col gap-1 rounded-xl p-1.5 ring-1 transition-colors ${
                  a.completed
                    ? 'bg-emerald-500/10 ring-emerald-500/30'
                    : 'bg-zinc-900/70 ring-white/5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => removeApprox(a.id)}
                  aria-label={`Quitar aproximación ${i + 1}`}
                  className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-700 text-zinc-300 transition-colors active:bg-red-500"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
                <input
                  aria-label={`Repeticiones aproximación ${i + 1}`}
                  value={a.reps}
                  onChange={(e) => updateApprox(a.id, { reps: e.target.value })}
                  placeholder={prev?.reps || 'reps'}
                  autoComplete="off"
                  className={TILE_INPUT}
                />
                <div className="h-px bg-white/5" />
                <input
                  aria-label={`Peso aproximación ${i + 1}`}
                  value={a.weight}
                  onChange={(e) => updateApprox(a.id, { weight: e.target.value })}
                  placeholder={prev?.weight || 'peso'}
                  autoComplete="off"
                  className={TILE_INPUT}
                />
                <button
                  type="button"
                  onClick={() => updateApprox(a.id, { completed: !a.completed })}
                  title={`Completar serie (descanso ${formatRestMMSS(restValue)})`}
                  className={`mt-0.5 flex h-5 w-full items-center justify-center rounded-md text-[10px] font-bold transition active:scale-95 ${
                    a.completed
                      ? 'bg-emerald-500/25 text-emerald-300'
                      : 'bg-white/5 text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  ✓
                </button>
              </div>
            );
          })}

          {approx.length < MAX_APPROX_SETS && (
            <button
              type="button"
              onClick={addApprox}
              aria-label="Agregar serie de aproximación"
              className="flex min-h-[82px] items-center justify-center rounded-xl border border-dashed border-zinc-700 text-emerald-400/80 transition-colors active:border-emerald-500/50 active:bg-emerald-500/10"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}