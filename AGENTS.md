<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep blade subcommand transitions in the browser-safe implements module so exclusivity and tilt cycling are testable independently of rendering.
- Keep vehicle attitude separate from implement state and pass it into the video HUD; rotor telemetry must not drive the HUD profile.
- Keep simulation inputs in a separate in-page panel, with rotor preview confined to that panel, so operator controls and blade-only telemetry retain their meaning.
- Reuse CommandIcon for rail subcommands and selected-command HUD feedback so their visual language stays consistent.
- Make floating video overlays movable with DraggableWindow, which only drags after a short movement so the buttons inside still respond to taps.
- Keep System/Platform/Location status data, worst-status logic and the satellite/ZUPT countdown rules in the browser-safe health module, rendered through HealthMenu (and ZuptAlert for the bar alert), so status colors stay testable and all menus share one look.
- Size the console for a 12-inch finger-touch screen on a 1440×960 design layout (the device at 150% scaling): uiScale publishes `--ui-zoom` so larger viewports (e.g. 2160×1440 at 100%) zoom the console root and keep the same physical size; floating windows convert pointer/viewport coordinates with toLayoutPx/layoutViewport, and portaled popovers apply UI_ZOOM_CLASS themselves because a zoomed <html> breaks their positioning. Targets stay ≥44 layout px, side-column widths flex, the top-left map stays square (left column ≈ half the main height), and the `short:` variant (max-height 760px) tightens spacing instead of moving controls.
- Preview device sizes through ScreenFrame, which frames the real console (/?raw=1) in an iframe at true CSS-pixel size and only scales it to fit; the screenMode module decides when "/" shows it (embedded or on a preview host, never with ?raw), so the editor preview and "Open preview" tabs match the device while the published app renders the console directly.
- Instantiate the intercom hook (copied from the "Internal communication system" project, its bilingual strings locked to English and the language switch hidden; its icon file is the single source for horn/quiet-mode/QuietLock icons) only in the index route and share it with the top-bar IntercomToolbar, video alerts and simulation panel so all views use one session.
- Keep quiet mode and the horn in the shared intercom hook (it already owns vehicle PA) and light rules in the browser-safe vehicleSignals module, so quiet mode blocks only the lights (horn and PA stay allowed) from one place and stays testable.
- Keep running-hour counters (start values, hh:mm:ss formatting) in the browser-safe runHours module and tick them in SystemsCenter's always-mounted trigger, so they keep running while the window is closed and stay testable.
- Switch screens from the top-bar ScreenMenu: the top bar (clock, intercom, alerts) is shared, only the area below it changes; the vehicle screen stays mounted but hidden so its state survives a visit to another screen.
- The blue folder selects Planning through the same screen state as ScreenMenu so both entry points retain the shared header and vehicle session.
- Keep AO geometry rules in browser-safe planning.ts, render Leaflet lazily through PlanningMap and retain PlanningPanel mounted across screen changes for session drafts.
- Keep the Command & Control screen (ported from "Command Center Layers") presentation under src/components/c2 and its pure coordinate/layer/sharing rules in src/lib/c2.ts; load Leaflet lazily behind ClientOnly (browser globals break SSR) and keep its viewport in an isolated stacking context; its sample data and sharing choices are session-only demos, not enforced permissions.
- Draw the on-video driving gauge (under CLICK TO HIDE) through DrivingGauge, fed by the shared vehicle attitude, so its pitch/roll readouts and limit colors match the HUD.
- The vehicle console's lower-left map reuses the C2 MapView through C2MiniMap (lazy, ClientOnly, fit-to-markers, shrunk markers) so both screens show the same stations and tools.
- Keep auto-drive settings (limits, gears, obstacle policies) in the browser-safe autoDrive module, rendered by AutoControls in place of ImplementControl while AUTO is selected, so the ranges stay testable.
- Reuse ObstacleIcon for obstacle-policy choices and the current rail selection so their reference-based vehicle/log drawings and signs stay consistent.
- Use ExpandedPanel for double-tap presentation views with live shared menu state and zoom-aware sizing; presentation views must not reset or unlock implements.
- Keep Xbox controller inputs, assignable platform actions, normalized two/three-button combination keys and independent TO/AUTO saved profiles in the browser-safe xboxMapping module, shown by the floating XboxController window, so assignments remain order-independent and mode isolation is testable; switching the editor profile does not command the vehicle.
- Keep Route clearing depth bounds and open-route completion in browser-safe planning.ts; PlanningPanel owns the session draft while PlanningRouteTask presents it, so map and menu share state without changing the AO.
- Store committed tasks by session ID in the index session owner and upsert through planning.ts; route completion stays separate from SAVE, so editing does not duplicate tasks and Phase1 lists only committed tasks below Timeline.
- Navigation planning reuses autoDrive limits and ObstacleIcon without commanding Vehicle; saved task kinds choose route colors and icons, and material arrows derive their side from ordered route geometry in planning.ts.

- Share committed tasks between PlanningPanel, C2MiniMap and TaskBehavior through the index session owner; Phase1 READY returns to Vehicle starting at the first task, and updateTaskBehavior enforces kind-specific AUTO edits without commanding the vehicle.
- Select the current task in SimulationPanel through the index session owner; render its AUTO behavior only in the existing rail and use the same ID for the orthophoto stage strip, avoiding duplicate operator panels.
