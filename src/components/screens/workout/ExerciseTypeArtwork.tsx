import { cn } from "@/lib/cn";

type ArtworkVariant = "thumbnail" | "large" | "hero";

interface ExerciseTypeArtworkProps {
  name: string;
  badge: string;
  variant?: ArtworkVariant;
  className?: string;
}

function buildArtworkLines(name: string, variant: ArtworkVariant): string[] {
  const words = name
    .replace(/^Day\s+\d+\s*-\s*/i, "")
    .replace(/\s*\+\s*/g, " + ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const maxCharacters = variant === "thumbnail" ? 9 : 13;
  const maxLines = variant === "thumbnail" ? 4 : 5;
  const lines: string[] = [];

  for (const word of words) {
    const lastLine = lines.at(-1);
    if (lastLine && `${lastLine} ${word}`.length <= maxCharacters) {
      lines[lines.length - 1] = `${lastLine} ${word}`;
    } else {
      lines.push(word);
    }
  }

  if (lines.length > maxLines) {
    return [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join(" ")];
  }

  return lines.length > 0 ? lines : ["Movement"];
}

export default function ExerciseTypeArtwork({
  name,
  badge,
  variant = "thumbnail",
  className,
}: ExerciseTypeArtworkProps) {
  const lines = buildArtworkLines(name, variant);
  const isThumbnail = variant === "thumbnail";

  return (
    <div
      className={cn(
        "exercise-type-art relative isolate h-full w-full overflow-hidden bg-[#07090d] text-white",
        variant === "thumbnail" && "rounded-[1.2rem] border border-white/9",
        variant === "large" && "rounded-[1.9rem] border border-white/9",
        className
      )}
      aria-label={`${name} exercise artwork`}
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(85%_58%_at_100%_0%,rgba(214,174,93,0.24),transparent_70%),radial-gradient(80%_60%_at_0%_100%,rgba(239,214,140,0.08),transparent_72%)]"
        aria-hidden
      />
      <div className="absolute -right-[18%] top-[-5%] h-[76%] w-[44%] -rotate-[12deg] border-l border-white/[0.055] bg-white/[0.018]" aria-hidden />
      <div className="absolute inset-y-0 left-[17%] w-px bg-white/[0.045]" aria-hidden />
      <div className="absolute inset-y-0 right-[17%] w-px bg-white/[0.035]" aria-hidden />

      <div className={cn("absolute z-20 flex items-center gap-2", isThumbnail ? "left-3 top-3" : "left-5 top-5")}>
        <span className={cn("grid grid-cols-2 gap-0.5", isThumbnail ? "h-4 w-3" : "h-5 w-4")} aria-hidden>
          <span className="-skew-x-[14deg] rounded-[1px] bg-[#efd68c]" />
          <span className="-skew-x-[14deg] rounded-[1px] bg-[#b88a35]" />
        </span>
        <span className={cn("font-semibold uppercase text-white/56", isThumbnail ? "text-[0.5rem] tracking-[0.14em]" : "text-[0.62rem] tracking-[0.2em]")}>
          {badge}
        </span>
      </div>

      <div
        className={cn(
          "absolute z-10 flex w-full flex-col justify-center",
          variant === "thumbnail" && "inset-x-2 bottom-5 top-8",
          variant === "large" && "inset-x-4 bottom-10 top-14",
          variant === "hero" && "inset-x-5 bottom-[7.5rem] top-16"
        )}
      >
        {lines.map((line, index) => (
          <span
            key={`${line}-${index}`}
            className={cn(
              "exercise-type-art__line block whitespace-nowrap font-black uppercase text-white",
              variant === "thumbnail" && "text-[1.12rem]",
              variant === "large" && "text-[clamp(2.7rem,12vw,4.2rem)]",
              variant === "hero" && "text-[clamp(3.1rem,14vw,5.1rem)]",
              index % 2 === 1 && "text-white/88"
            )}
          >
            {line}
          </span>
        ))}
      </div>

      <div className={cn("absolute inset-x-0 bottom-0 z-10 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.9))]", isThumbnail ? "h-9" : "h-24")} aria-hidden />
      <p className={cn("absolute z-20 font-semibold uppercase text-white/32", isThumbnail ? "bottom-2.5 left-3 text-[0.43rem] tracking-[0.16em]" : "bottom-5 left-5 text-[0.56rem] tracking-[0.24em]")}>
        GrOd movement system
      </p>
    </div>
  );
}
