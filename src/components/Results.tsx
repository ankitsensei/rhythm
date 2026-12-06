import {
  LuCircleAlert,
  LuLoader,
  LuPlay,
  LuRefreshCw,
  LuSearch,
} from "react-icons/lu";
import { QUICK_SEARCHES } from "../lib/constants";
import type { Track } from "../lib/youtube";
import Equalizer from "./Equalizer";

type SearchStatus = "idle" | "loading" | "ready" | "error";

type ResultsProps = {
  query: string;
  tracks: Track[];
  status: SearchStatus;
  error: string | null;
  selectedId: string | null;
  isPlaying: boolean;
  onSelect: (track: Track) => void;
  onSearch: (term: string) => void;
  onRetry: () => void;
};

export default function Results({
  query,
  tracks,
  status,
  error,
  selectedId,
  isPlaying,
  onSelect,
  onSearch,
  onRetry,
}: ResultsProps) {
  return (
    <section aria-labelledby="results-heading">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
            Search results
          </p>
          <h2
            id="results-heading"
            className="mt-2 truncate text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl"
          >
            {query ? `“${query}”` : "Your queue"}
          </h2>
        </div>

        {status === "loading" ? (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-[11px] text-zinc-500">
            <LuLoader className="h-3 w-3 animate-spin" />
            Searching
          </span>
        ) : (
          status === "ready" &&
          tracks.length > 0 && (
            <span className="shrink-0 rounded-full border border-white/10 px-3 py-1 text-[11px] tabular-nums text-zinc-500">
              {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
            </span>
          )
        )}
      </div>

      {status === "loading" && <ResultsSkeleton />}

      {status === "error" && (
        <ErrorState message={error} onRetry={onRetry} />
      )}

      {status === "ready" && tracks.length === 0 && (
        <EmptyState query={query} onSearch={onSearch} />
      )}

      {status === "ready" && tracks.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
          {tracks.map((track, index) => {
            const isCurrent = selectedId === track.id;

            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelect(track)}
                aria-current={isCurrent ? "true" : undefined}
                className={`group flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors sm:gap-4 sm:px-4 ${
                  index > 0 ? "border-t border-white/[0.05]" : ""
                } ${
                  isCurrent
                    ? "bg-white/[0.055]"
                    : "hover:bg-white/[0.035] focus-visible:bg-white/[0.035]"
                }`}
              >
                <span className="hidden w-5 shrink-0 justify-center text-xs tabular-nums text-zinc-600 sm:flex">
                  {isCurrent ? (
                    <Equalizer active={isPlaying} className="text-accent" />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>

                <span className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-900 sm:w-24">
                  <img
                    src={track.thumbnail}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={`line-clamp-2 text-[13px] font-medium leading-snug sm:text-sm ${
                      isCurrent ? "text-accent" : "text-zinc-100"
                    }`}
                  >
                    {track.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-zinc-500 sm:text-xs">
                    {track.channel}
                  </span>
                </span>

                <span className="hidden shrink-0 items-center justify-end gap-2 sm:flex">
                  {isCurrent ? (
                    <span className="text-[11px] font-medium text-accent">
                      {isPlaying ? "Playing" : "Paused"}
                    </span>
                  ) : (
                    <LuPlay className="h-4 w-4 text-zinc-500 opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                </span>

                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-500 sm:hidden">
                  {isCurrent ? (
                    <Equalizer active={isPlaying} className="text-accent" />
                  ) : (
                    <LuPlay className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ResultsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className={`flex items-center gap-4 px-3 py-3 sm:px-4 ${
            index > 0 ? "border-t border-white/[0.05]" : ""
          }`}
        >
          <div className="hidden h-3 w-5 rounded-full bg-white/5 sm:block" />
          <div className="aspect-video w-20 shrink-0 animate-pulse rounded-lg bg-white/5 sm:w-24" />
          <div className="flex-1 space-y-2.5">
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-white/5" />
            <div className="h-2.5 w-1/3 animate-pulse rounded-full bg-white/[0.04]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (term: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400">
        <LuSearch className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-zinc-100">
        Nothing found for “{query}”
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-zinc-500">
        Try a different spelling, a shorter phrase, or one of these searches.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {QUICK_SEARCHES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => onSearch(term)}
            className="rounded-full border border-white/10 bg-white/[0.025] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-accent/40 hover:bg-accent/[0.08] hover:text-zinc-50 active:scale-[0.97]"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-12 text-center"
    >
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-red-400/20 bg-red-400/[0.06] text-red-300">
        <LuCircleAlert className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-zinc-100">
        Couldn't load results
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-zinc-500">
        {message ?? "Something went wrong while searching. Please try again."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.98]"
      >
        <LuRefreshCw className="h-3.5 w-3.5" />
        Try again
      </button>
    </div>
  );
}
