import type { ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_ZOOM_CLASS } from "./uiScale";

/** Shared, live presentation view; closing it never resets the underlying console. */
export function ExpandedPanel({ title, open, onOpenChange, children }: {
  title: string; open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode;
}) {
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-panel/80" />
      <DialogPrimitive.Content aria-describedby={undefined} data-implement-ui
        className={`${UI_ZOOM_CLASS} fixed left-1/2 top-1/2 z-[101] flex max-h-[calc(100dvh/var(--ui-zoom,1)-32px)] w-[min(1100px,calc(100vw/var(--ui-zoom,1)-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-sm border border-input bg-panel text-foreground shadow-2xl`}>
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-input px-6 py-3">
          <DialogPrimitive.Title className="text-2xl font-semibold">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Close asChild><Button variant="ghost" size="icon" aria-label={`Close expanded ${title}`} className="size-12 shrink-0 [&_svg]:size-7"><X /></Button></DialogPrimitive.Close>
        </header>
        <div className="overflow-y-auto p-6">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}