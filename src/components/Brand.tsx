import rhythmMark from "../assets/rhythm-mark.png";

type BrandProps = {
  compact?: boolean;
};

export default function Brand({ compact = false }: BrandProps) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={rhythmMark}
        alt=""
        draggable={false}
        className={
          compact
            ? "h-5 w-5 select-none object-contain"
            : "h-8 w-8 select-none object-contain sm:h-9 sm:w-9"
        }
      />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[22px] italic leading-none text-zinc-50">
            rhythm
          </span>
          <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.32em] text-zinc-500">
            music player
          </span>
        </span>
      )}
    </div>
  );
}
