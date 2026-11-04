import { CommandIcon } from "./CommandIcon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BladeCommand } from "./implements";

interface Props {
  command: BladeCommand;
  onCommand: (command: "float" | "tilt") => void;
}

export function ImplementJog({ command, onCommand }: Props) {
  const controls = [
    { key: "float" as const, label: "Float Blade", shape: "float" as const, active: command === "float" },
    { key: "tilt" as const, label: command === "tilt-left" ? "Tilt left" : "Tilt both directions", shape: command === "tilt-left" ? "tilt-left" as const : "tilt-both" as const, active: command === "tilt-left" || command === "tilt-both" },
  ];
  return (
    <div className="flex w-full flex-col gap-0.5 border-t border-active/40 pt-1" onPointerDown={(e) => e.stopPropagation()}>
      {controls.map(({ key, label, shape, active }) => (
        <Button key={key} variant="ghost" size="icon" aria-label={label} title={label} aria-pressed={active}
          onClick={() => onCommand(key)}
          aria-disabled={key === "tilt" && command === "float"}
          className={cn("h-11 short:h-10 w-full touch-manipulation rounded-sm px-0 text-muted-foreground hover:text-primary [&_svg]:size-7", active && "bg-gradient-active text-foreground shadow-glow-active", key === "tilt" && command === "float" && "opacity-40 hover:text-muted-foreground")}>
          <CommandIcon command={shape} />
        </Button>
      ))}
    </div>
  );
}
