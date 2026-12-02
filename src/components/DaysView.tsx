import { useRef, useState } from 'react';
import { Dumbbell, Plus, Trash2, ChevronRight, Calendar, Globe, Check } from 'lucide-react';
import type { SportActivity, WorkoutDay } from '@/types';
import { SPORT_COLORS, getSportColor } from '@/lib/sportColors';
import { LANGUAGE_OPTIONS, useI18n } from '@/lib/i18n';
import { SportIcon, SPORT_ICON_OPTIONS } from './SportIcons';
import { ConfirmDialog } from './ConfirmDialog';

interface Props {
  days: WorkoutDay[];
  sports: SportActivity[];
  trashCount: number;
  onOpenDay: (id: string) => void;
  onAddDay: (title: string) => void;
  onDeleteDay: (id: string) => void;
  onRenameDay: (id: string, title: string) => void;
  onOpenSport: (id: string) => void;
  onAddSport: (title: string, color: string, icon: string) => void;
  onDeleteSport: (id: string) => void;
  onRenameSport: (id: string, title: string) => void;
  onOpenTrash: () => void;
}

export function DaysView({
  days,
  sports,
  trashCount,
  onOpenDay,
  onAddDay,
  onDeleteDay,
  onRenameDay,
  onOpenSport,
  onAddSport,
  onDeleteSport,
  onRenameSport,
  onOpenTrash,
}: Props) {
  const { lang, setLang, t } = useI18n();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Estados para "Otros deportes"
  const [addingSport, setAddingSport] = useState(false);
  const [newSportTitle, setNewSportTitle] = useState('');
  const [newSportColor, setNewSportColor] = useState('sky');
  const [newSportIcon, setNewSportIcon] = useState('soccer');
  const [editingSportId, setEditingSportId] = useState<string | null>(null);
  const [editSportTitle, setEditSportTitle] = useState('');
  const [confirmSportId, setConfirmSportId] = useState<string | null>(null);
  const [highlightStylePicker, setHighlightStylePicker] = useState(false);
  const stylePickerRef = useRef<HTMLDivElement>(null);

  const submitNew = () => {
    const title = newTitle.trim();
    if (!title) return;
    onAddDay(title);
    setNewTitle('');
    setAdding(false);
  };

  const commitEdit = () => {
    if (editingId && editTitle.trim()) {
      onRenameDay(editingId, editTitle.trim());
    }
    setEditingId(null);
  };

  const submitNewSport = () => {
    const title = newSportTitle.trim();
    if (!title) return;
    onAddSport(title, newSportColor, newSportIcon);
    setNewSportTitle('');
    setNewSportColor('sky');
    setNewSportIcon('soccer');
    setAddingSport(false);
  };

  const commitEditSport = () => {
    if (editingSportId && editSportTitle.trim()) {
      onRenameSport(editingSportId, editSportTitle.trim());
    }
    setEditingSportId(null);
  };

  const selectedTheme = getSportColor(newSportColor);
  const currentLangOption = LANGUAGE_OPTIONS.find((l) => l.id === lang) ?? LANGUAGE_OPTIONS[0];

  return (
    <div className="relative mx-auto min-h-dvh max-w-md px-4 pb-28 pt-[max(1.5rem,env(safe-area-inset-top))]">
      {/* Resplandor superior decorativo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-emerald-500/10 via-emerald-500/[0.02] to-transparent" />

      {/* Header */}
      <header className="relative mb-7 flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/25 to-emerald-500/5 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/35">
          <Dumbbell className="h-6 w-6 text-emerald-400" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-black tracking-tight text-white drop-shadow-md">
            GymNotes<span className="font-extrabold text-emerald-400">+</span>
          </h1>
          <p className="truncate text-xs font-medium text-zinc-400">{t.tagline}</p>
        </div>
        <button
          onClick={onOpenTrash}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-900/90 text-zinc-400 ring-1 ring-white/10 transition-colors active:bg-zinc-800 active:text-zinc-200"
          aria-label={t.trashAria}
        >
          <Trash2 className="h-5 w-5" />
          {trashCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow">
              {trashCount > 9 ? '9+' : trashCount}
            </span>
          )}
        </button>
      </header>

      {/* Sección Rutina de gimnasio */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              {t.gymRoutineSection}
            </h2>
          </div>
          {days.length > 0 && (
            <span className="rounded-full bg-zinc-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 ring-1 ring-white/5">
              {days.length}
            </span>
          )}
        </div>

        {days.length === 0 && !adding && (
          <div className="flex flex-col items-center rounded-3xl bg-zinc-900/60 px-6 py-8 text-center ring-1 ring-white/5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
              <Dumbbell className="h-7 w-7 text-emerald-400/80" />
            </div>
            <p className="mt-4 text-sm font-semibold text-zinc-200">{t.noDaysTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">{t.noDaysSubtitle}</p>
            <button
              onClick={() => setAdding(true)}
              className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98] active:bg-emerald-600"
            >
              <Plus className="h-4 w-4" /> {t.createDay}
            </button>
          </div>
        )}

        {/* Lista de días de gimnasio */}
        <div className="space-y-2.5">
          {days.map((day, i) => (
            <div
              key={day.id}
              className="group overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900/95 to-zinc-800/60 ring-1 ring-white/[0.08] transition-all hover:ring-emerald-500/30 active:scale-[0.99]"
            >
              {editingId === day.id ? (
                <div className="flex items-center gap-2 p-3">
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit();
                    }}
                    className="flex-1 rounded-lg bg-zinc-950 px-3 py-2 text-sm text-white outline-none ring-1 ring-emerald-500/50"
                  />
                </div>
              ) : (
                <div className="flex items-center">
                  <button
                    onClick={() => onOpenDay(day.id)}
                    onDoubleClick={() => {
                      setEditingId(day.id);
                      setEditTitle(day.title);
                    }}
                    className="flex flex-1 items-center gap-3.5 p-4 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-sm font-extrabold text-emerald-400 ring-1 ring-emerald-500/20">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold text-white">{day.title}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                        <Calendar className="h-3 w-3 text-zinc-500" />
                        {day.weeks.length}{' '}
                        {day.weeks.length === 1 ? t.weekSingular : t.weekPlural}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-zinc-500" />
                  </button>
                  <button
                    onClick={() => setConfirmId(day.id)}
                    className="mr-2 rounded-lg p-2 text-zinc-600 transition-colors active:text-red-400"
                    aria-label={t.deleteDayAria}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {adding && (
          <div className="rounded-2xl bg-zinc-900/90 p-3.5 ring-1 ring-emerald-500/35 animate-scale-in">
            <input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitNew();
                if (e.key === 'Escape') setAdding(false);
              }}
              placeholder={t.newDayPlaceholder}
              className="w-full rounded-lg bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none ring-1 ring-white/10 focus:ring-emerald-500/50"
            />
            <div className="mt-2.5 flex gap-2">
              <button
                onClick={() => setAdding(false)}
                className="flex-1 rounded-lg bg-zinc-800 py-2 text-sm font-medium text-zinc-300 active:bg-zinc-700"
              >
                {t.cancel}
              </button>
              <button
                onClick={submitNew}
                className="flex-1 rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-white active:bg-emerald-600"
              >
                {t.add}
              </button>
            </div>
          </div>
        )}

        {days.length > 0 && !adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-700/80 bg-zinc-900/30 py-3.5 text-sm font-medium text-zinc-400 transition-colors active:border-emerald-500/50 active:text-emerald-400"
          >
            <Plus className="h-4 w-4" /> {t.newDay}
          </button>
        )}
      </section>

      {/* Sección Otros deportes */}
      <section className="mt-8 space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              {t.otherSportsSection}
            </h2>
          </div>
          {sports.length > 0 && (
            <span className="rounded-full bg-zinc-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 ring-1 ring-white/5">
              {sports.length}
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {sports.map((sport) => {
            const theme = getSportColor(sport.color);
            return (
              <div
                key={sport.id}
                className={`group overflow-hidden rounded-2xl ${theme.cardBg} ring-1 ${theme.cardRing} transition-all active:scale-[0.99]`}
              >
                {editingSportId === sport.id ? (
                  <div className="flex items-center gap-2 p-3">
                    <input
                      autoFocus
                      value={editSportTitle}
                      onChange={(e) => setEditSportTitle(e.target.value)}
                      onBlur={commitEditSport}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEditSport();
                      }}
                      className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white outline-none ring-1 ring-emerald-500/50"
                    />
                  </div>
                ) : (
                  <div className="flex items-center">
                    <button
                      onClick={() => onOpenSport(sport.id)}
                      onDoubleClick={() => {
                        setEditingSportId(sport.id);
                        setEditSportTitle(sport.title);
                      }}
                      className="flex flex-1 items-center gap-3.5 p-4 text-left"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.badgeBg} ${theme.badgeText}`}
                      >
                        <SportIcon icon={sport.icon} className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-bold text-white">{sport.title}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                          <Calendar className="h-3 w-3" />
                          {sport.weeks.length}{' '}
                          {sport.weeks.length === 1 ? t.weekSingular : t.weekPlural}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-zinc-400" />
                    </button>
                    <button
                      onClick={() => setConfirmSportId(sport.id)}
                      className="mr-2 rounded-lg p-2 text-zinc-400 transition-colors active:text-red-400"
                      aria-label={t.deleteSportAria}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {addingSport ? (
          <div className="rounded-2xl bg-zinc-900/90 p-3.5 ring-1 ring-white/15 animate-scale-in">
            <p className="mb-2 text-xs font-semibold text-zinc-300">{t.newActivityTitle}</p>
            <input
              autoFocus
              enterKeyHint="next"
              value={newSportTitle}
              onChange={(e) => setNewSportTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.currentTarget.blur();
                  setHighlightStylePicker(true);
                  window.setTimeout(() => {
                    stylePickerRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }, 120);
                  window.setTimeout(() => {
                    setHighlightStylePicker(false);
                  }, 900);
                }
                if (e.key === 'Escape') setAddingSport(false);
              }}
              placeholder={t.newActivityPlaceholder}
              className="w-full rounded-lg bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none ring-1 ring-white/10 focus:ring-emerald-500/50"
            />

            {/* Contenedor de ícono + color con efecto de enfoque al apretar Enter */}
            <div
              ref={stylePickerRef}
              className={`mt-3 rounded-xl p-2 transition-all duration-300 ${
                highlightStylePicker
                  ? 'scale-[1.02] bg-zinc-950/70 ring-2 ring-emerald-400/70'
                  : 'ring-1 ring-transparent'
              }`}
            >
              {/* Selector de ícono */}
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  {t.iconLabel}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {SPORT_ICON_OPTIONS.map((opt) => {
                    const selected = newSportIcon === opt.id;
                    const label = t[opt.labelKey];
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNewSportIcon(opt.id)}
                        title={label}
                        aria-label={label}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-all active:scale-95 ${
                          selected
                            ? `${selectedTheme.cardBg} ${selectedTheme.badgeText} ring-1 ${selectedTheme.cardRing}`
                            : 'bg-zinc-950/80 text-zinc-400 ring-1 ring-white/5 hover:text-zinc-200'
                        }`}
                      >
                        <SportIcon icon={opt.id} className="h-4 w-4" />
                        <span className="max-w-full truncate px-1">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selector de color */}
              <div className="mt-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  {t.colorLabel}
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {SPORT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewSportColor(c.id)}
                      title={c.label}
                      aria-label={c.label}
                      className={`flex h-9 w-full items-center justify-center rounded-xl transition-transform active:scale-95 ${
                        c.swatch
                      } ${
                        newSportColor === c.id
                          ? 'scale-105 ring-2 ring-white ring-offset-2 ring-offset-zinc-900'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setAddingSport(false)}
                className="flex-1 rounded-lg bg-zinc-800 py-2 text-sm font-medium text-zinc-300 active:bg-zinc-700"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={submitNewSport}
                disabled={!newSportTitle.trim()}
                className="flex-1 rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-white transition-opacity active:bg-emerald-600 disabled:opacity-40"
              >
                {t.add}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setAddingSport(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900/80 py-3.5 text-sm font-semibold text-zinc-200 ring-1 ring-white/10 transition-colors active:bg-zinc-800"
          >
            <SportIcon icon="soccer" className="h-4 w-4 text-sky-400" /> {t.addActivity}
          </button>
        )}
      </section>

      <p className="mt-8 px-2 text-center text-xs text-zinc-600">{t.footerPrompt}</p>

      {/* Botón flotante de idioma en esquina inferior izquierda */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-30">
        {langMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setLangMenuOpen(false)}
            />
            <div className="relative z-30 mb-2 w-40 overflow-hidden rounded-2xl bg-zinc-900/95 p-1.5 shadow-2xl shadow-black/80 ring-1 ring-white/15 backdrop-blur-md animate-scale-in">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = opt.id === lang;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setLang(opt.id);
                      setLangMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active && <Check className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <button
          type="button"
          onClick={() => setLangMenuOpen((v) => !v)}
          className="relative z-30 flex items-center gap-1.5 rounded-full bg-zinc-900/95 px-3 py-2 text-xs font-bold text-zinc-300 shadow-lg shadow-black/60 ring-1 ring-white/15 backdrop-blur-md transition-colors active:bg-zinc-800"
          aria-label="Language"
        >
          <Globe className="h-3.5 w-3.5 text-emerald-400" />
          <span>{currentLangOption.short}</span>
        </button>
      </div>

      {confirmId && (
        <ConfirmDialog
          title={t.deleteDayTitle}
          message={t.deleteDayMsg}
          onConfirm={() => {
            onDeleteDay(confirmId);
            setConfirmId(null);
          }}
          onCancel={() => setConfirmId(null)}
        />
      )}

      {confirmSportId && (
        <ConfirmDialog
          title={t.deleteSportTitle}
          message={t.deleteSportMsg}
          onConfirm={() => {
            onDeleteSport(confirmSportId);
            setConfirmSportId(null);
          }}
          onCancel={() => setConfirmSportId(null)}
        />
      )}
    </div>
  );
}