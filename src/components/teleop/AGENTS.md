- Keep breach midpoint rotation and distance normalization in browser-safe src/lib/planning.ts, and use PlanningValueControl for touch editors, so geometry stays testable and endpoint dragging remains rigid translation.
- Derive breach arrow direction from the shorter rectangle half in planning.ts and rotate the SVG path about its center in breachMap, so both map hosts agree after every geometry edit.
- Keep construction metric geometry, fixed height/depth, tapped belt length, progress counts and save locking in browser-safe planning.ts; keep normalized draft endpoints on the belt edge and share constructionMap rendering between lazy map hosts so completed strips agree with the AUTO counter.

- Construction arrows point toward the belt edge; expose draft rotation with an orthophoto handle only, committing its center-preserving transform on drag end so saved geometry remains locked.
- Draw orthophoto rotate/move handles through teleop/mapHandles.ts and material-direction icons through clearingIcons.tsx so both map hosts and the AUTO rail share one look.
- Keep task compatibility and completion predicates in browser-safe planning.ts; guard both task entry and upsert, and derive stage completion from recorded progress rather than selection order so rejected additions and completed feedback stay consistent.
- Style centered planning warnings with the NADAV&IZHAKI/intercom alert pattern (panel/90, severity-colored outline and icon, bold heading, muted explanation, ghost action) so operator alerts share one visual language.
- Keep clearing blade-height names and per-segment results (pending/done/unknown) in browser-safe planning.ts and draw them through clearingSegments.ts in both map hosts, so labels and segment colors agree between Planning, Vehicle and Simulation.

- Derive stage-strip states (done/active/upcoming stages and the arrows between them) in browser-safe planning.ts via stageFlow and render them through StatusBar, mounted once in the index route below every screen (screen areas stay isolated stacking contexts so the opened strip overlays them); on Vehicle its left cell reuses the left-column width constant so the strip stays under the video.
