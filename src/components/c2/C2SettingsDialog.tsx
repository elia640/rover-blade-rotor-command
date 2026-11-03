import { useEffect, useState } from "react";
import { Crosshair, MapPin, Radio, Video } from "lucide-react";
import { UI_ZOOM_CLASS } from "@/components/teleop/uiScale";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import {
  formatCoord,
  validateCoordinates,
  type C2Settings,
  type CoordinateErrors,
  type VideoSharing,
} from "@/lib/c2";

export type SettingsDraft = {
  videoSharing: VideoSharing;
  lat: string;
  lng: string;
};

export function draftFromSettings(s: C2Settings): SettingsDraft {
  return {
    videoSharing: s.videoSharing,
    lat: formatCoord(s.location.lat),
    lng: formatCoord(s.location.lng),
  };
}

type Props = {
  open: boolean;
  draft: SettingsDraft;
  onDraftChange: (d: SettingsDraft) => void;
  onCancel: () => void;
  onApply: (s: C2Settings) => void;
  onPickOnMap: () => void;
};

const OPTIONS: { value: VideoSharing; title: string; body: string; icon: typeof Video }[] = [
  {
    value: "stream",
    title: "Allow video streaming",
    body: "Other control stations can stream live video from my tools and see their locations.",
    icon: Video,
  },
  {
    value: "location-only",
    title: "Location only",
    body: "Other control stations only see where my control station and my tools are. No video.",
    icon: MapPin,
  },
];

export function C2SettingsDialog({
  open,
  draft,
  onDraftChange,
  onCancel,
  onApply,
  onPickOnMap,
}: Props) {
  const [errors, setErrors] = useState<CoordinateErrors>({});

  useEffect(() => {
    if (open) setErrors({});
  }, [open]);

  const apply = () => {
    const result = validateCoordinates(draft.lat, draft.lng);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    onApply({ videoSharing: draft.videoSharing, location: result.value });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className={`${UI_ZOOM_CLASS} max-w-lg border-border bg-popover sm:rounded-lg`}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <Radio className="size-5" />
            Control Station Settings
          </DialogTitle>
          <DialogDescription>
            Control what other control stations can see and where your control station is placed.
          </DialogDescription>
        </DialogHeader>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Video sharing with other control stations</h3>
          <RadioGroup
            value={draft.videoSharing}
            onValueChange={(v) => onDraftChange({ ...draft, videoSharing: v as VideoSharing })}
            className="grid gap-2"
          >
            {OPTIONS.map((opt) => {
              const selected = draft.videoSharing === opt.value;
              const Icon = opt.icon;
              return (
                <Label
                  key={opt.value}
                  htmlFor={`share-${opt.value}`}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-md border-2 p-3 font-normal transition-colors",
                    selected
                      ? "border-active bg-active/15 shadow-[var(--shadow-active)]"
                      : "border-border bg-muted hover:bg-accent",
                  )}
                >
                  <RadioGroupItem id={`share-${opt.value}`} value={opt.value} className="mt-0.5" />
                  <Icon className={cn("mt-0.5 size-4 shrink-0", selected ? "text-primary" : "text-muted-foreground")} />
                  <span className="space-y-0.5">
                    <span className="block text-sm font-medium text-foreground">{opt.title}</span>
                    <span className="block text-xs text-muted-foreground">{opt.body}</span>
                  </span>
                </Label>
              );
            })}
          </RadioGroup>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              My control station location <span className="font-normal text-muted-foreground">(נ.צ)</span>
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={onPickOnMap} className="gap-1.5">
              <Crosshair className="size-4" />
              Click on map
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="c2-lat" className="text-xs text-muted-foreground">
                Latitude
              </Label>
              <Input
                id="c2-lat"
                inputMode="decimal"
                value={draft.lat}
                aria-invalid={!!errors.lat}
                onChange={(e) => onDraftChange({ ...draft, lat: e.target.value })}
                className="bg-muted font-mono"
              />
              {errors.lat && <p className="text-xs text-destructive">{errors.lat}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c2-lng" className="text-xs text-muted-foreground">
                Longitude
              </Label>
              <Input
                id="c2-lng"
                inputMode="decimal"
                value={draft.lng}
                aria-invalid={!!errors.lng}
                onChange={(e) => onDraftChange({ ...draft, lng: e.target.value })}
                className="bg-muted font-mono"
              />
              {errors.lng && <p className="text-xs text-destructive">{errors.lng}</p>}
            </div>
          </div>
        </section>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={apply} className="bg-[image:var(--gradient-active)] text-foreground hover:opacity-90">
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
