import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { INITIAL_SETTINGS, INITIAL_VISIBLE_ROOMS, MY_C2_NAME, MY_TOOLS, OTHER_C2_ROOMS } from "./c2-data";

import type { ClearingTask } from "@/lib/planning";

const MapView = lazy(() => import("./MapView"));
const noop = () => {};

/** Command & Control orthophoto map shrunk into a small console window (zoomed out so every station fits). */
export function C2MiniMap({ popView, tasks = [], activeTaskId }: { popView?: { az: number; fov: number } | null; tasks?: ClearingTask[]; activeTaskId?: string | null }) {
  return (
    <div className="c2-mini absolute inset-0 isolate z-0" aria-label="Command & Control map">
      <ClientOnly fallback={<div className="absolute inset-0 bg-panel" />}>
        <Suspense fallback={<div className="absolute inset-0 bg-panel" />}>
          <MapView
            tasks={tasks}
            activeTaskId={activeTaskId ?? null}
            myC2Name={MY_C2_NAME}
            myTools={MY_TOOLS}
            rooms={OTHER_C2_ROOMS}
            visibleRoomIds={INITIAL_VISIBLE_ROOMS}
            settings={INITIAL_SETTINGS}
            pickMode={false}
            zoom={15}
            fitToMarkers
            popView={popView ?? null}
            onPick={noop}
            onCursor={noop}
            onOpenVideo={noop}
          />
        </Suspense>
      </ClientOnly>
    </div>
  );
}
