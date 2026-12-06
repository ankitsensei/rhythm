import rhythmMark from "../assets/rhythm-mark.png";
import { QUICK_SEARCHES } from "../lib/constants";
import Equalizer from "./Equalizer";

type HeroProps = {
  onQuickSearch: (term: string) => void;
};

export default function Hero({ onQuickSearch }: HeroProps) {
  return (
    <section className="relative grid items-center gap-14 py-2 sm:gap-16 sm:py-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-12">
      <div className="reveal max-w-xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_rgba(189,166,255,0.8)]" />
          Music, minus the noise
        </p>

        <h1 className="mt-7 text-[clamp(3rem,9vw,5.5rem)] font-semibold leading-[0.92] tracking-[-0.045em] text-zinc-50">
          Find your
          <span className="mt-1 block font-display font-normal italic tracking-[-0.02em] text-accent">
            rhythm.
          </span>
        </h1>

        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-zinc-400 sm:text-base">
          A calm little home for your music. Search anything on{" "}
          <span className="text-zinc-200">YouTube</span>, press play, and let
          the rest fade out.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-600">
            Try
          </span>
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onQuickSearch(term)}
              className="rounded-full border border-white/10 bg-white/[0.025] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-accent/40 hover:bg-accent/[0.08] hover:text-zinc-50 active:scale-[0.97]"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="mt-10 hidden flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-zinc-500 sm:flex">
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">Space</kbd> Play / pause
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">←</kbd>
            <kbd className="kbd">→</kbd> Seek 5s
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">M</kbd> Mute
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="kbd">/</kbd> Search
          </span>
        </div>
      </div>

      <div className="reveal reveal-delayed">
        <VinylVisual />
      </div>
    </section>
  );
}

function VinylVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[17rem] sm:max-w-[22rem] lg:max-w-[25rem]">
      <div
        aria-hidden="true"
        className="absolute inset-10 rounded-full bg-accent-strong/25 blur-[90px]"
      />

      <div
        className="vinyl-spin relative aspect-square rounded-full border border-white/10 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)]"
        style={{
          backgroundImage:
            "repeating-radial-gradient(circle at center, #16111f 0px, #16111f 1.5px, #0a0810 1.5px, #0a0810 3.5px)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            backgroundImage:
              "conic-gradient(from 140deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.07) 45deg, transparent 110deg, transparent 210deg, rgba(189,166,255,0.16) 280deg, transparent 340deg)",
          }}
        />

        <div
          className="absolute inset-[30%] flex flex-col items-center justify-center gap-1 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_24px_60px_rgba(0,0,0,0.55)]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 32% 24%, #c4b5fd, #8b5cf6 48%, #5b21b6 100%)",
          }}
        >
          <img
            src={rhythmMark}
            alt=""
            draggable={false}
            className="h-8 w-8 select-none opacity-95 sm:h-10 sm:w-10"
          />
          <span className="font-display text-lg italic leading-none text-white/95 sm:text-xl">
            rhythm
          </span>
          <span className="mt-0.5 text-[7px] font-semibold uppercase tracking-[0.32em] text-white/60 sm:text-[8px]">
            33⅓ rpm
          </span>
        </div>

        <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-canvas ring-1 ring-white/25" />
      </div>

      <div className="absolute -right-1 top-8 flex items-center gap-2 rounded-full border border-white/10 bg-surface/80 py-2 pl-3 pr-4 text-[11px] font-medium text-zinc-300 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:top-12">
        <Equalizer className="text-accent" />
        Now spinning
      </div>

      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-surface/70 px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-zinc-500 shadow-lg backdrop-blur-xl">
        Side A · Rhythm
      </div>
    </div>
  );
}
