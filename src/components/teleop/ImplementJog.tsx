import { CommandIcon } from "./CommandIcon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BladeCommand } from "./implements";

interface Props {
  command: BladeCommand;
  onCommand: (command: "float" | "tilt" | "pitch") => void;
}

export function ImplementJog({ command, onCommand }: Props) {
  const controls = [
    { key: "float" as const, label: "Float Blade", shape: "float" as const, active: command === "float" },
    { key: "tilt" as const, label: command === "tilt-left" ? "Tilt left" : "Tilt both directions", shape: command === "tilt-left" ? "tilt-left" as const : "tilt-both" as const, active: command === "tilt-left" || command === "tilt-both" },
    { key: "pitch" as const, label: "Blade pitch", shape: "pitch" as const, active: command === "pitch" },
  ];
  return (
    <div className="flex w-full flex-col gap-0.5 border-t border-active/40 pt-1" onPointerDown={(e) => e.stopPropagation()}>
      {controls.map(({ key, label, shape, active }) => (
        <Button key={key} variant="ghost" size="icon" aria-label={label} title={label} aria-pressed={active}
          onClick={() => onCommand(key)}
          className={cn("h-10 w-full rounded-sm px-0 text-muted-foreground hover:text-primary [&_svg]:size-7", active && "bg-gradient-active text-foreground shadow-glow-active")}>
          <CommandIcon command={shape} />
        </Button>
      ))}
    </div>
  );
}
