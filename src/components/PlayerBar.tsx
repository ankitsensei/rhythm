import type { CSSProperties } from "react";
import {
  LuPause,
  LuPlay,
  LuRepeat,
  LuRepeat1,
  LuSkipBack,
  LuSkipForward,
  LuVolume1,
  LuVolume2,
  LuVolumeX,
} from "react-icons/lu";
import type { RepeatMode } from "../lib/player";
import { formatTime } from "../lib/player";
import type { Track } from "../lib/youtube";

type PlayerBarProps = {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  repeatMode: RepeatMode;
  canSkip: boolean;
  onTogglePlay: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (value: number) => void;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
  onToggleRepeat: () => void;
};

export default function PlayerBar({
  track,
  isPlaying,
  currentTime,
  duration,
  volume,
  repeatMode,
  canSkip,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleRepeat,
}: PlayerBarProps) {
  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const seekStyle = { "--range-progress": `${progress}%` } as CSSProperties;
  const volumeStyle = { "--range-progress": `${volume}%` } as CSSProperties;
  const VolumeIcon =
    volume === 0 ? LuVolumeX : volume <= 55 ? LuVolume1 : LuVolume2;
  const RepeatIcon = repeatMode === "one" ? LuRepeat1 : LuRepeat;
  const repeatLabel =
    repeatMode === "one"
      ? "Repeat one"
      : repeatMode === "all"
        ? "Repeat all"
        : "Repeat off";
  const seekDisabled = duration <= 0;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:px-6 sm:pb-5">
      <div className="player-enter pointer-events-auto mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-white/10 bg-surface/95 shadow-[0_-10px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:rounded-3xl">
        {/* Desktop player */}
        <div className="hidden items-center gap-6 px-5 py-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(15rem,1.25fr)_minmax(0,1fr)] lg:gap-10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
              <img
                src={track.thumbnail}
                alt=""
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p
                className="truncate text-sm font-medium text-zinc-100"
                title={track.title}
              >
                {track.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                {track.channel}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={onPrevious}
                disabled={!canSkip}
                aria-label="Previous track"
                title="Previous track"
                className="grid h-9 w-9 place-items-center rounded-full text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400"
              >
                <LuSkipBack className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="grid h-11 w-11 place-items-center rounded-full bg-white text-black shadow-[0_8px_24px_-8px_rgba(255,255,255,0.45)] transition hover:scale-[1.04] hover:bg-zinc-200 active:scale-95"
              >
                {isPlaying ? (
                  <LuPause className="h-4 w-4" />
                ) : (
                  <LuPlay className="h-4 w-4 translate-x-px" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!canSkip}
                aria-label="Next track"
                title="Next track"
                className="grid h-9 w-9 place-items-center rounded-full text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400"
              >
                <LuSkipForward className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="w-9 text-right text-[10px] font-medium tabular-nums text-zinc-500">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 0}
                step={1}
                value={Math.min(currentTime, duration > 0 ? duration : 0)}
                onChange={(event) => onSeek(Number(event.target.value))}
                disabled={seekDisabled}
                aria-label="Seek"
                aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
                className="range flex-1"
                style={seekStyle}
              />
              <span className="w-9 text-[10px] font-medium tabular-nums text-zinc-500">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label={repeatLabel}
              aria-pressed={repeatMode !== "off"}
              title={repeatLabel}
              className={`relative grid h-9 w-9 place-items-center rounded-full transition ${
                repeatMode === "off"
                  ? "text-zinc-500 hover:bg-white/5 hover:text-white"
                  : "text-accent hover:bg-accent/10"
              }`}
            >
              <RepeatIcon className="h-[18px] w-[18px]" />
              {repeatMode !== "off" && (
                <span className="absolute bottom-1.5 right-1.5 h-1 w-1 rounded-full bg-accent" />
              )}
            </button>

            <div className="ml-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={volume === 0 ? "Unmute" : "Mute"}
                title={volume === 0 ? "Unmute" : "Mute"}
                className="grid h-9 w-9 place-items-center rounded-full text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                <VolumeIcon className="h-[18px] w-[18px]" />
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(event) => onVolumeChange(Number(event.target.value))}
                aria-label="Volume"
                className="range w-24 lg:w-28"
                style={volumeStyle}
              />

              <span className="hidden w-8 text-right text-[10px] font-medium tabular-nums text-zinc-500 xl:block">
                {volume}%
              </span>
            </div>
          </div>
        </div>

        {/* Mobile player */}
        <div className="md:hidden">
          <div className="flex items-center gap-2 px-3 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-zinc-900">
                <img
                  src={track.thumbnail}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p
                  className="truncate text-xs font-medium text-zinc-100"
                  title={track.title}
                >
                  {track.title}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                  {track.channel}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={onPrevious}
                disabled={!canSkip}
                aria-label="Previous track"
                className="grid h-9 w-9 place-items-center rounded-full text-zinc-400 transition active:bg-white/5 disabled:opacity-30"
              >
                <LuSkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-black transition active:scale-95"
              >
                {isPlaying ? (
                  <LuPause className="h-4 w-4" />
                ) : (
                  <LuPlay className="h-4 w-4 translate-x-px" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!canSkip}
                aria-label="Next track"
                className="grid h-9 w-9 place-items-center rounded-full text-zinc-400 transition active:bg-white/5 disabled:opacity-30"
              >
                <LuSkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-white/[0.06] px-3 py-1.5">
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label={repeatLabel}
              aria-pressed={repeatMode !== "off"}
              className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full transition ${
                repeatMode === "off"
                  ? "text-zinc-500"
                  : "text-accent active:bg-accent/10"
              }`}
            >
              <RepeatIcon className="h-3.5 w-3.5" />
              {repeatMode !== "off" && (
                <span className="absolute bottom-1 right-1 h-0.5 w-0.5 rounded-full bg-accent" />
              )}
            </button>

            <span className="text-[10px] font-medium tabular-nums text-zinc-500">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 0}
              step={1}
              value={Math.min(currentTime, duration > 0 ? duration : 0)}
              onChange={(event) => onSeek(Number(event.target.value))}
              disabled={seekDisabled}
              aria-label="Seek"
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              className="range flex-1"
              style={seekStyle}
            />

            <span className="text-[10px] font-medium tabular-nums text-zinc-500">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
