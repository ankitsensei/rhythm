import { useCallback, useEffect, useRef, useState } from "react";
import YouTube from "react-youtube";
import Brand from "./components/Brand";
import Hero from "./components/Hero";
import NowPlaying from "./components/NowPlaying";
import PlayerBar from "./components/PlayerBar";
import Results from "./components/Results";
import SearchBar from "./components/SearchBar";
import SiteFooter from "./components/SiteFooter";
import type { RepeatMode } from "./lib/player";
import type { Track } from "./lib/youtube";
import { searchTracks } from "./lib/youtube";

type SearchStatus = "idle" | "loading" | "ready" | "error";

type PlayerApi = {
  playVideo: () => unknown;
  pauseVideo: () => unknown;
  seekTo: (seconds: number, allowSeekAhead: boolean) => unknown;
  getPlayerState: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  getVolume: () => number;
  setVolume: (volume: number) => unknown;
};

const PLAYER_OPTIONS = {
  width: "0",
  height: "0",
  playerVars: {
    autoplay: 1,
    playsinline: 1,
    controls: 0,
    disablekb: 1,
    rel: 0,
  },
};

export default function App() {
  const [query, setQuery] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(100);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");

  const playerRef = useRef<PlayerApi | null>(null);
  const lastVolumeRef = useRef(100);
  const searchIdRef = useRef(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  const position = selectedTrack
    ? tracks.findIndex((track) => track.id === selectedTrack.id)
    : -1;
  const currentPosition = position >= 0 ? position + 1 : null;
  const canSkip = tracks.length > 1;

  const runSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;

    const searchId = ++searchIdRef.current;
    setStatus("loading");
    setError(null);
    setLastQuery(trimmed);

    try {
      const nextTracks = await searchTracks(trimmed);
      if (searchId !== searchIdRef.current) return;

      setTracks(nextTracks);
      setStatus("ready");

      if (nextTracks.length > 0) {
        const firstTrack = nextTracks[0];

        if (selectedTrack?.id !== firstTrack.id) {
          setSelectedTrack(firstTrack);
          setCurrentTime(0);
          setDuration(0);
          setIsPlaying(true);
        }
      }
    } catch (caught) {
      if (searchId !== searchIdRef.current) return;

      setTracks([]);
      setStatus("error");
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong while searching. Please try again.",
      );
    }
  };

  const handleSearch = (term: string) => {
    setQuery(term);
    void runSearch(term);
  };

  const handleSelectTrack = (track: Track) => {
    if (selectedTrack?.id === track.id) {
      togglePlayPause();
      return;
    }

    setSelectedTrack(track);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);
  };

  const playNext = (direction: 1 | -1) => {
    if (!selectedTrack || tracks.length === 0) return;

    const index = tracks.findIndex((track) => track.id === selectedTrack.id);
    if (index === -1) return;

    const nextTrack =
      tracks[(index + direction + tracks.length) % tracks.length];

    if (nextTrack.id === selectedTrack.id) {
      playerRef.current?.seekTo(0, true);
      playerRef.current?.playVideo();
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    setSelectedTrack(nextTrack);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);
  };

  const togglePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    if (player.getPlayerState() === 1) {
      player.pauseVideo();
      setIsPlaying(false);
    } else {
      player.playVideo();
      setIsPlaying(true);
    }
  }, []);

  const seekTo = useCallback((value: number) => {
    const player = playerRef.current;
    if (!player) return;

    player.seekTo(value, true);
    setCurrentTime(value);
  }, []);

  const handleVolumeChange = useCallback((value: number) => {
    const player = playerRef.current;
    if (player) player.setVolume(value);

    if (value > 0) lastVolumeRef.current = value;
    setVolume(value);
  }, []);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    const current = player.getVolume();

    if (current > 0) {
      lastVolumeRef.current = current;
      player.setVolume(0);
      setVolume(0);
    } else {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : 80;
      player.setVolume(restored);
      setVolume(restored);
    }
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((current) =>
      current === "off" ? "one" : current === "one" ? "all" : "off",
    );
  }, []);

  const handlePlayerReady = (event: { target: PlayerApi }) => {
    playerRef.current = event.target;
    event.target.setVolume(volume);
    event.target.playVideo();
    setIsPlaying(true);
  };

  const handleEnded = () => {
    if (repeatMode === "one") {
      playerRef.current?.seekTo(0, true);
      playerRef.current?.playVideo();
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    if (repeatMode === "all") {
      playNext(1);
      return;
    }

    setIsPlaying(false);
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

      const activeElement = document.activeElement;
      if (
        activeElement instanceof HTMLInputElement &&
        activeElement.type === "range"
      ) {
        return;
      }

      setCurrentTime(player.getCurrentTime());

      const nextDuration = player.getDuration();
      if (Number.isFinite(nextDuration) && nextDuration > 0) {
        setDuration(nextDuration);
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    document.title = selectedTrack
      ? `${selectedTrack.title} · Rhythm`
      : "Rhythm — a calm music player";
  }, [selectedTrack]);

  useEffect(() => {
    const hasFeedback =
      status === "error" || (status === "ready" && tracks.length === 0);

    if (!hasFeedback) return;

    resultsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [status, tracks.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) {
        return;
      }

      if (event.code === "Space") {
        if (target?.closest("button, a")) return;
        event.preventDefault();
        togglePlayPause();
        return;
      }

      if (event.code === "ArrowRight" || event.code === "ArrowLeft") {
        const player = playerRef.current;
        if (!player) return;

        event.preventDefault();
        const total = player.getDuration();
        const delta = event.code === "ArrowRight" ? 5 : -5;
        const nextTime = player.getCurrentTime() + delta;
        const clamped = Math.max(
          0,
          total > 0 ? Math.min(nextTime, total) : nextTime,
        );

        seekTo(clamped);
        return;
      }

      if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [seekTo, toggleMute, togglePlayPause]);

  const handleQuickSearch = (term: string) => {
    setQuery(term);
    void runSearch(term);
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      <BackgroundDecor />

      <header className="relative z-30">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 py-5 sm:px-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8 md:py-6 lg:grid-cols-[1fr_minmax(0,34rem)_1fr] lg:px-8">
          <Brand />

          <div className="w-full md:max-w-xl md:justify-self-end lg:max-w-none">
            <SearchBar
              query={query}
              onQueryChange={setQuery}
              onSearch={handleSearch}
              isLoading={status === "loading"}
            />
          </div>

          <div className="hidden items-center justify-end gap-2 text-[11px] text-zinc-500 lg:flex">
            <span>Press</span>
            <kbd className="kbd">/</kbd>
            <span>to search</span>
          </div>
        </div>
      </header>

      <main
        id="main"
        className={`relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 pt-2 sm:gap-16 sm:px-6 sm:pt-6 lg:px-8 ${
          selectedTrack ? "pb-44 sm:pb-48" : "pb-12"
        }`}
      >
        <p role="status" aria-live="polite" className="sr-only">
          {status === "loading"
            ? "Searching YouTube"
            : status === "error"
              ? "Search failed"
              : status === "ready"
                ? `${tracks.length} results`
                : ""}
        </p>

        {selectedTrack ? (
          <NowPlaying
            key={selectedTrack.id}
            track={selectedTrack}
            position={currentPosition}
            total={tracks.length}
            isPlaying={isPlaying}
            onTogglePlay={togglePlayPause}
          />
        ) : (
          <Hero onQuickSearch={handleQuickSearch} />
        )}

        {status !== "idle" && (
          <div ref={resultsRef} className="scroll-mt-6">
            <Results
              key={lastQuery}
              query={lastQuery}
              tracks={tracks}
              status={status}
              error={error}
              selectedId={selectedTrack?.id ?? null}
              isPlaying={isPlaying}
              onSelect={handleSelectTrack}
              onSearch={handleQuickSearch}
              onRetry={() => void runSearch(lastQuery)}
            />
          </div>
        )}

        <SiteFooter />
      </main>

      {selectedTrack && (
        <PlayerBar
          track={selectedTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          repeatMode={repeatMode}
          canSkip={canSkip}
          onTogglePlay={togglePlayPause}
          onPrevious={() => playNext(-1)}
          onNext={() => playNext(1)}
          onSeek={seekTo}
          onVolumeChange={handleVolumeChange}
          onToggleMute={toggleMute}
          onToggleRepeat={toggleRepeat}
        />
      )}

      {selectedTrack && (
        <YouTube
          videoId={selectedTrack.id}
          onReady={handlePlayerReady}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnd={handleEnded}
          opts={PLAYER_OPTIONS}
          className="pointer-events-none fixed bottom-0 left-0 h-0 w-0 overflow-hidden opacity-0"
        />
      )}
    </div>
  );
}

function BackgroundDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.18),transparent)]" />

      <div
        className="absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,black,transparent_80%)]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="absolute -bottom-48 -right-40 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.1),transparent)]" />
    </div>
  );
}
