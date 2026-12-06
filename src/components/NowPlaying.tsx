import { LuArrowUpRight, LuPause, LuPlay } from "react-icons/lu";
import type { Track } from "../lib/youtube";
import Artwork from "./Artwork";
import Equalizer from "./Equalizer";

type NowPlayingProps = {
  track: Track;
  position: number | null;
  total: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
};

export default function NowPlaying({
  track,
  position,
  total,
  isPlaying,
  onTogglePlay,
}: NowPlayingProps) {
  return (
    <section aria-label="Now playing" className="reveal">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-14">
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-4 scale-95 rounded-[2rem] bg-cover bg-center opacity-35 blur-3xl saturate-150"
            style={{ backgroundImage: `url(${track.thumbnail})` }}
          />

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.85)] sm:rounded-3xl">
            <Artwork
              key={track.id}
              videoId={track.id}
              thumbnail={track.thumbnail}
              alt={track.title}
              className="artwork-in aspect-video w-full object-cover"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
            />

            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-200 backdrop-blur">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPlaying ? "bg-accent" : "bg-zinc-400"
                }`}
              />
              {isPlaying ? "Playing" : "Paused"}
            </div>
          </div>
        </div>

        <div className="mx-auto w-full min-w-0 max-w-xl lg:max-w-none">
          <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
            <Equalizer active={isPlaying} className="text-accent" />
            <span>{isPlaying ? "Now playing" : "Paused"}</span>
            {position !== null && total > 0 && (
              <>
                <span className="h-3 w-px bg-white/10" />
                <span className="tabular-nums">
                  Track {String(position).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
              </>
            )}
          </div>

          <h1
            title={track.title}
            className="mt-4 line-clamp-3 text-balance text-[1.6rem] font-semibold leading-[1.15] tracking-[-0.025em] text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            {track.title}
          </h1>

          <p className="mt-3 text-sm text-zinc-400">{track.channel}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-[0_12px_30px_-12px_rgba(255,255,255,0.5)] transition hover:bg-zinc-200 active:scale-[0.98]"
            >
              {isPlaying ? (
                <LuPause className="h-4 w-4" />
              ) : (
                <LuPlay className="h-4 w-4 translate-x-px" />
              )}
              {isPlaying ? "Pause" : "Play"}
            </button>

            <a
              href={`https://www.youtube.com/watch?v=${track.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/5 hover:text-zinc-100"
            >
              <LuArrowUpRight className="h-4 w-4" />
              YouTube
            </a>

            <span className="hidden text-[11px] text-zinc-600 sm:inline">
              Space to play / pause
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
