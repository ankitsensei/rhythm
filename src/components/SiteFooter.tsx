import { LuGithub } from "react-icons/lu";
import Brand from "./Brand";

export default function SiteFooter() {
  return (
    <footer className="mt-auto flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-7 text-[11px] text-zinc-600 sm:flex-row">
      <div className="flex items-center gap-2.5">
        <Brand compact />
        <span>© {new Date().getFullYear()} Rhythm</span>
      </div>

      <div className="flex items-center gap-5">
        <a
          href="https://github.com/ankitsensei/rhythm"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-zinc-300"
        >
          <LuGithub className="h-3.5 w-3.5" />
          GitHub
        </a>
        <span>Audio via YouTube</span>
      </div>
    </footer>
  );
}
