type EqualizerProps = {
  active?: boolean;
  className?: string;
};

export default function Equalizer({
  active = true,
  className = "",
}: EqualizerProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-3.5 w-3 items-end gap-[2px] ${
        active ? "" : "eq-paused"
      } ${className}`}
    >
      <span className="eq-bar" />
      <span className="eq-bar" />
      <span className="eq-bar" />
    </span>
  );
}
