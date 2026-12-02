import { useState, useEffect, useRef } from 'react';
import { Timer } from 'lucide-react';

interface Props {
  seconds?: number;
  defaultSeconds: number;
  onChange: (seconds: number | undefined) => void;
  ariaLabel: string;
  title: string;
  variant?: 'emerald' | 'zinc';
}

export function formatRestMMSS(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function RestInput({
  seconds,
  defaultSeconds,
  onChange,
  ariaLabel,
  title,
  variant = 'emerald',
}: Props) {
  const effective = seconds ?? defaultSeconds;
  const [minsStr, setMinsStr] = useState(() => String(Math.floor(effective / 60)));
  const [secsStr, setSecsStr] = useState(() => String(effective % 60).padStart(2, '0'));

  const minsRef = useRef<HTMLInputElement>(null);
  const secsRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (
      document.activeElement !== minsRef.current &&
      document.activeElement !== secsRef.current
    ) {
      setMinsStr(String(Math.floor(effective / 60)));
      setSecsStr(String(effective % 60).padStart(2, '0'));
    }
  }, [effective]);

  const commit = (rawMins: string, rawSecs: string) => {
    const cleanM = rawMins.replace(/\D/g, '');
    const cleanS = rawSecs.replace(/\D/g, '');

    if (!cleanM && !cleanS) {
      onChange(undefined);
      setMinsStr(String(Math.floor(defaultSeconds / 60)));
      setSecsStr(String(defaultSeconds % 60).padStart(2, '0'));
      return;
    }

    const m = Math.min(59, parseInt(cleanM || '0', 10));
    const s = Math.min(59, parseInt(cleanS || '0', 10));
    const total = Math.max(5, m * 60 + s);

    onChange(total);
    setMinsStr(String(Math.floor(total / 60)));
    setSecsStr(String(total % 60).padStart(2, '0'));
  };

  const handleBlur = () => {
    requestAnimationFrame(() => {
      if (
        document.activeElement !== minsRef.current &&
        document.activeElement !== secsRef.current
      ) {
        commit(minsStr, secsStr);
      }
    });
  };

  const isEmerald = variant === 'emerald';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          minsRef.current?.focus();
          minsRef.current?.select();
        }
      }}
      className={
        isEmerald
          ? 'flex items-center gap-0.5 pl-2 pr-1.5 py-1 text-xs text-emerald-400 cursor-text'
          : 'flex items-center gap-0.5 rounded-lg bg-zinc-900/80 px-2 py-1 text-[11px] text-zinc-400 ring-1 ring-white/5 focus-within:ring-emerald-500/40 cursor-text'
      }
      title={title}
      aria-label={ariaLabel}
    >
      <Timer
        className={
          isEmerald
            ? 'mr-1 h-3.5 w-3.5 shrink-0 text-emerald-400'
            : 'mr-1 h-3 w-3 shrink-0 text-emerald-400/80'
        }
      />

      {/* Campo Minutos */}
      <input
        ref={minsRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={2}
        value={minsStr}
        aria-label={`${ariaLabel} - minutos`}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, '').slice(0, 2);
          setMinsStr(val);
          if (val.length === 2) {
            secsRef.current?.focus();
            secsRef.current?.select();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ':' || e.key === 'ArrowRight') {
            e.preventDefault();
            secsRef.current?.focus();
            secsRef.current?.select();
          }
        }}
        onBlur={handleBlur}
        className={
          isEmerald
            ? 'w-5 bg-transparent text-right font-mono text-xs font-bold text-emerald-300 outline-none selection:bg-emerald-500/30'
            : 'w-4 bg-transparent text-right font-mono text-xs font-semibold text-zinc-200 outline-none selection:bg-emerald-500/30'
        }
      />

      {/* Dos puntos fijos en el medio */}
      <span
        className={
          isEmerald
            ? 'select-none font-mono text-xs font-bold text-emerald-400/80'
            : 'select-none font-mono text-xs font-semibold text-zinc-500'
        }
      >
        :
      </span>

      {/* Campo Segundos */}
      <input
        ref={secsRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={2}
        value={secsStr}
        aria-label={`${ariaLabel} - segundos`}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, '').slice(0, 2);
          setSecsStr(val);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          } else if (e.key === 'Backspace' && secsStr === '') {
            e.preventDefault();
            minsRef.current?.focus();
            minsRef.current?.select();
          } else if (e.key === 'ArrowLeft' && e.currentTarget.selectionStart === 0) {
            e.preventDefault();
            minsRef.current?.focus();
            minsRef.current?.select();
          }
        }}
        onBlur={handleBlur}
        className={
          isEmerald
            ? 'w-5 bg-transparent text-left font-mono text-xs font-bold text-emerald-300 outline-none selection:bg-emerald-500/30'
            : 'w-5 bg-transparent text-left font-mono text-xs font-semibold text-zinc-200 outline-none selection:bg-emerald-500/30'
        }
      />
    </div>
  );
}