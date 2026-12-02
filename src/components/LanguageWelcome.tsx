import { Dumbbell, Globe, ChevronRight } from 'lucide-react';
import { LANGUAGE_OPTIONS, useI18n } from '@/lib/i18n';

export function LanguageWelcome() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between overflow-hidden bg-zinc-950 px-5 pb-10 pt-[max(3rem,env(safe-area-inset-top))] text-zinc-100">
      {/* Animación de entrada para el bloque superior */}
      <style>{`
        @keyframes heroEntrance {
          0% {
            opacity: 0;
            transform: translateY(18px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-hero-entrance {
          animation: heroEntrance 1.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
      `}</style>

      {/* Halo verde ambiental sutil detrás del logo */}
      <div className="pointer-events-none absolute left-1/2 top-24 h-52 w-52 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

      <div />

      <div className="relative z-10">
        {/* Bloque superior animado */}
        <div className="animate-hero-entrance mb-9 flex flex-col items-center text-center">
          <p className="mb-3.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-emerald-400/90">
            Te damos la bienvenida a
          </p>

          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/25 to-emerald-500/5 shadow-xl shadow-emerald-500/15 ring-1 ring-emerald-500/35">
            <Dumbbell className="h-8 w-8 text-emerald-400" />
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-white">
            GymNotes<span className="font-extrabold text-emerald-400">+</span>
          </h1>

          {/* Frase llamativa con degradado y mejor jerarquía */}
        <p className="mt-2.5 max-w-xs text-sm font-bold leading-snug tracking-wide text-zinc-200">
            Todos tus entrenamientos en un solo lugar,{' '}
            <span className="font-black text-emerald-400">llevados al siguiente nivel</span>.
        </p>

          <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-zinc-200">
            <Globe className="h-4 w-4 text-emerald-400" />
            <span>{t.welcomeTitle}</span>
          </div>
          <p className="mt-1 max-w-xs text-xs text-zinc-500">{t.welcomeSubtitle}</p>
        </div>

        {/* Botones de idioma */}
        <div className="space-y-3">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isCurrent = lang === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`group flex w-full items-center gap-3.5 rounded-2xl p-4 text-left transition-all active:scale-[0.98] ${
                  isCurrent
                    ? 'bg-zinc-900/90 ring-1 ring-emerald-500/40'
                    : 'bg-zinc-900/60 ring-1 ring-white/10 hover:bg-zinc-900'
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-xs font-extrabold tracking-wider text-emerald-400 ring-1 ring-emerald-500/25">
                  {opt.short}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold text-white">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{opt.subtitle}</p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
              </button>
            );
          })}
        </div>
      </div>

      <p className="relative z-10 text-center text-[11px] font-medium tracking-wide text-zinc-600">
        ES · EN · PT
      </p>
    </div>
  );
}