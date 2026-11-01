/**
 * Decides whether "/" shows the console inside the 12" 2160×1440 screen frame.
 * Editor preview (embedded) and "Open preview" tabs (preview hosts) get the frame;
 * the published app on the real device, or any URL with ?raw, renders the console itself.
 */
export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host.includes("preview--") || host.endsWith(".lovableproject.com");
}

export function shouldShowScreenFrame(opts: { embedded: boolean; raw: boolean; hostname: string }): boolean {
  if (opts.raw) return false;
  return opts.embedded || isPreviewHost(opts.hostname);
}
