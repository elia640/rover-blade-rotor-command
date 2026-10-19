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
