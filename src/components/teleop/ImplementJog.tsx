import { ArrowLeft, ArrowLeftRight, MoveVertical, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BladeCommand } from "./implements";

interface Props {
  command: BladeCommand;
  onCommand: (command: "float" | "tilt" | "pitch") => void;
}

export function ImplementJog({ command, onCommand }: Props) {
  const controls = [
    { key: "float" as const, label: "Float Blade", icon: Waves, active: command === "float" },
    { key: "tilt" as const, label: command === "tilt-left" ? "Tilt left" : "Tilt both directions", icon: command === "tilt-left" ? ArrowLeft : ArrowLeftRight, active: command === "tilt-left" || command === "tilt-both" },
    { key: "pitch" as const, label: "Blade pitch", icon: MoveVertical, active: command === "pitch" },
  ];
  return (
    <div className="mt-1 flex w-full flex-col gap-1">
      {controls.map(({ key, label, icon: Icon, active }) => (
        <Button key={key} variant="ghost" size="icon" aria-label={label} title={label} aria-pressed={active}
          onClick={() => onCommand(key)}
          className={cn("h-9 w-full rounded-sm border-2 border-input bg-btn-idle text-muted-foreground", active && "border-active bg-gradient-active text-foreground shadow-glow-active")}>
          <Icon />
        </Button>
      ))}
    </div>
  );
}
