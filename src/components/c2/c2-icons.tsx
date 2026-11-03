import type { SVGProps } from "react";

// Command-room glyph: a command post with antenna. Shared by the map markers
// (as an HTML string for Leaflet) and React UI (as a component).

const PATHS = [
  "M3.5 21V11.5L12 6l8.5 5.5V21Z",
  "M12 6V2.5",
  "M9.2 3.6a4 4 0 0 1 5.6 0",
  "M7.5 21v-5.5h9V21",
  "M10 18.2h4",
];

export const C2_ROOM_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS.map(
  (d) => `<path d="${d}"/>`,
).join("")}</svg>`;

export function C2RoomIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// Top-down tool (vehicle) marker, copied from the user's reference: upright hull,
// wheel stubs at the corners and side midpoints, front bar and center slot.
// Hull fill and mark color come from CSS (.c2-tool__hull / .c2-tool__mark).
export const TOOL_SVG = `<svg class="c2-tool__svg" viewBox="0 0 24 40" aria-hidden="true">
  <rect class="c2-tool__hull" x="1.5" y="1.5" width="21" height="37" rx="1.2"/>
  <rect class="c2-tool__mark" x="3" y="0.4" width="4.5" height="2.2" rx="0.4"/>
  <rect class="c2-tool__mark" x="16.5" y="0.4" width="4.5" height="2.2" rx="0.4"/>
  <rect class="c2-tool__mark" x="3" y="37.4" width="4.5" height="2.2" rx="0.4"/>
  <rect class="c2-tool__mark" x="16.5" y="37.4" width="4.5" height="2.2" rx="0.4"/>
  <rect class="c2-tool__mark" x="0.4" y="12.5" width="2.2" height="4.5" rx="0.4"/>
  <rect class="c2-tool__mark" x="21.4" y="12.5" width="2.2" height="4.5" rx="0.4"/>
  <rect class="c2-tool__mark" x="7.5" y="4.2" width="9" height="3" rx="0.5"/>
  <rect class="c2-tool__mark" x="10.6" y="18" width="2.8" height="6.5" rx="0.6"/>
</svg>`;

/**
 * Force Positions control glyph: a location pin holding a command post, flanked by
 * a blue (mine) and purple (others) tool — "set where tools and stations are".
 */
export function ForcePositionsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 22.5s6.5-5.9 6.5-11.6a6.5 6.5 0 1 0-13 0c0 5.7 6.5 11.6 6.5 11.6Z"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path
        d="M9 13.2V9.9l3-2 3 2v3.3Z"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <rect x="0.8" y="15.5" width="3.2" height="5.5" rx="0.6" className="fill-own-tool" />
      <rect x="20" y="15.5" width="3.2" height="5.5" rx="0.6" className="fill-foreign" />
    </svg>
  );
}
