export interface SetEntry {
  id: string;
  reps: string;
  weight: string;
  rpe: string;
  completed?: boolean;
}

export interface ApproxSet {
  id: string;
  reps: string;
  weight: string;
  completed?: boolean;
}

export interface Exercise {
  id: string;
  title: string;
  /** Cuando está activo, la primera serie es pesada y las siguientes livianas (solo visual) */
  dualMode: boolean;
  sets: SetEntry[];
  approxSets: ApproxSet[];
  notes: string;
  restSeconds?: number;
  approxRestSeconds?: number;
  hideApprox?: boolean;
}

export interface Week {
  id: string;
  label: string;
  exercises: Exercise[];
}

export interface WorkoutDay {
  id: string;
  title: string;
  weeks: Week[];
}

/* ---------- Otros deportes ---------- */

export interface SportDayEntry {
  id: string;
  label: string;
  elapsedSeconds: number;
  steps: number;
  restSeconds?: number;
  notes: string;
  finished?: boolean;
}

export interface SportWeek {
  id: string;
  label: string;
  days: SportDayEntry[];
}

export interface SportActivity {
  id: string;
  title: string;
  color: string;
  icon?: string;
  weeks: SportWeek[];
}

export interface TrashItem {
  id: string;
  kind: 'day' | 'week' | 'exercise' | 'sport' | 'sportDay';
  data: WorkoutDay | Week | Exercise | SportActivity | SportDayEntry;
  dayId?: string;
  dayTitle?: string;
  weekId?: string;
  weekLabel?: string;
  /** Posicion que tenia dentro de su lista, para restaurarlo en el mismo lugar */
  position?: number;
  deletedAt: number;
}

export interface AppData {
  days: WorkoutDay[];
  sports: SportActivity[];
  trash: TrashItem[];
  version: number;
}