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
- Keep System/Platform status data and worst-status logic in the browser-safe health module, rendered through HealthMenu, so status colors stay testable and both menus share one look.
