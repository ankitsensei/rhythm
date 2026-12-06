import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  LuArrowRight,
  LuCornerDownLeft,
  LuLoader,
  LuSearch,
  LuX,
} from "react-icons/lu";
import { searchSuggestions } from "../lib/youtube";

type SearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: (term: string) => void;
  isLoading: boolean;
};

export default function SearchBar({
  query,
  onQueryChange,
  onSearch,
  isLoading,
}: SearchBarProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (raw: string) => {
    const term = raw.trim();
    if (!term) return;

    setIsOpen(false);
    setSuggestions([]);
    setActiveIndex(-1);
    inputRef.current?.blur();
    onSearch(term);
  };

  const chooseSuggestion = (term: string) => {
    onQueryChange(term);
    submit(term);
  };

  const clear = () => {
    onQueryChange("");
    setSuggestions([]);
    setActiveIndex(-1);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit(query);
  };

  const handleInputChange = (value: string) => {
    onQueryChange(value);
    setIsOpen(true);

    if (value.trim().length < 3) {
      setSuggestions([]);
      setActiveIndex(-1);
    }
  };

  const handleInputKeyDown = (
    event: ReactKeyboardEvent<HTMLInputElement>,
  ) => {
    if (!showSuggestions) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
    } else if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
    } else if (
      event.key === "Enter" &&
      activeIndex >= 0 &&
      suggestions[activeIndex]
    ) {
      event.preventDefault();
      chooseSuggestion(suggestions[activeIndex]);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        target?.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }

      event.preventDefault();
      inputRef.current?.focus();
      setIsOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!formRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    const term = query.trim();

    if (!isOpen || term.length < 3) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const results = await searchSuggestions(term, controller.signal);
      if (!controller.signal.aborted) {
        setSuggestions(results);
        setActiveIndex(-1);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const showSuggestions = isOpen && suggestions.length > 0;
  const canSubmit = query.trim().length > 0;

  return (
    <form
      ref={formRef}
      role="search"
      aria-label="Search music"
      onSubmit={handleSubmit}
      className="relative w-full"
    >
      <div
        className={`flex items-center gap-1.5 rounded-full border bg-white/[0.035] py-1 pl-4 pr-1 transition-all duration-200 ${
          isOpen
            ? "border-accent/30 bg-white/[0.05] shadow-[0_0_0_4px_rgba(139,92,246,0.08)]"
            : "border-white/10 hover:border-white/20"
        }`}
      >
        <LuSearch className="h-4 w-4 shrink-0 text-zinc-500" />

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search songs, artists, or moods"
          aria-expanded={showSuggestions}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `search-suggestion-${activeIndex}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder="Search songs, artists…"
          value={query}
          onChange={(event) => handleInputChange(event.target.value)}
          onFocus={() => {
            setIsOpen(true);
            if (query.trim().length < 3) setSuggestions([]);
          }}
          onBlur={() => {
            setIsOpen(false);
            setSuggestions([]);
            setActiveIndex(-1);
          }}
          onKeyDown={handleInputKeyDown}
          className="h-10 w-full min-w-0 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none"
        />

        {query.length > 0 && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear search"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-zinc-200"
          >
            <LuX className="h-3.5 w-3.5" />
          </button>
        )}

        <kbd className="kbd hidden sm:inline-flex">/</kbd>

        <button
          type="submit"
          aria-label="Search"
          disabled={!canSubmit}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-black transition hover:bg-zinc-200 disabled:opacity-40"
        >
          {isLoading ? (
            <LuLoader className="h-4 w-4 animate-spin" />
          ) : (
            <LuArrowRight className="h-4 w-4" />
          )}
        </button>
      </div>

      {showSuggestions && (
        <div
          id="search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute inset-x-0 top-[calc(100%+0.6rem)] z-50 overflow-hidden rounded-2xl border border-white/10 bg-surface/95 p-1.5 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion}
              id={`search-suggestion-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => chooseSuggestion(suggestion)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition-colors ${
                index === activeIndex
                  ? "bg-white/[0.07] text-zinc-100"
                  : "text-zinc-300 hover:bg-white/[0.05]"
              }`}
            >
              <LuSearch className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <span className="truncate">{suggestion}</span>
              {index === activeIndex && (
                <LuCornerDownLeft className="ml-auto h-3.5 w-3.5 shrink-0 text-zinc-500" />
              )}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
