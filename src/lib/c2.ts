// Pure C2 (Command & Control) rules: entities, color coding, coordinates, layers.

export type LatLng = { lat: number; lng: number };

/** What other C2 rooms may do with my tools. */
export type VideoSharing = "stream" | "location-only";

export type ToolKind = "ugv" | "mast";

export type Tool = {
  id: string;
  name: string;
  kind: ToolKind;
  position: LatLng;
  heading: number;
};

export type ForeignC2Room = {
  id: string;
  name: string;
  position: LatLng;
  /** CSS color for the outer border shared by the room and all of its tools. */
  ringColor: string;
  /** Whether this room lets us stream video from its tools. */
  sharesVideo: boolean;
  tools: Tool[];
};

export type C2Settings = {
  videoSharing: VideoSharing;
  location: LatLng;
};

export type MarkerStyle = {
  fill: "own" | "foreign";
  ring: string | null;
};

/** My C2 room and my controlled tools: blue, no group border. */
export function ownMarkerStyle(): MarkerStyle {
  return { fill: "own", ring: null };
}

/** A foreign C2 room and every one of its tools: purple, with the room's border color. */
export function foreignMarkerStyle(room: Pick<ForeignC2Room, "ringColor">): MarkerStyle {
  return { fill: "foreign", ring: room.ringColor };
}

export function canOthersStreamVideo(settings: Pick<C2Settings, "videoSharing">): boolean {
  return settings.videoSharing === "stream";
}

export type CoordinateErrors = { lat?: string; lng?: string };

export type CoordinateResult =
  | { ok: true; value: LatLng }
  | { ok: false; errors: CoordinateErrors };

function parseNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "" || !/^[-+]?\d+(\.\d+)?$/.test(trimmed)) return null;
  return Number(trimmed);
}

/** Validates manually typed coordinates (decimal degrees, WGS84). */
export function validateCoordinates(latRaw: string, lngRaw: string): CoordinateResult {
  const errors: CoordinateErrors = {};
  const lat = parseNumber(latRaw);
  const lng = parseNumber(lngRaw);

  if (lat === null) errors.lat = "Enter latitude in decimal degrees";
  else if (lat < -90 || lat > 90) errors.lat = "Latitude must be between -90 and 90";

  if (lng === null) errors.lng = "Enter longitude in decimal degrees";
  else if (lng < -180 || lng > 180) errors.lng = "Longitude must be between -180 and 180";

  if (errors.lat || errors.lng || lat === null || lng === null) return { ok: false, errors };
  return { ok: true, value: { lat, lng } };
}

/** Toggles one C2 room layer on/off. */
export function toggleLayer(visibleIds: string[], id: string): string[] {
  return visibleIds.includes(id) ? visibleIds.filter((v) => v !== id) : [...visibleIds, id];
}

/** Connecting lines from a control station to each of its subordinate tools. */
export function stationLinks(station: LatLng, tools: Pick<Tool, "position">[]): [LatLng, LatLng][] {
  return tools.map((t) => [station, t.position]);
}

export type VideoCardInfo = {
  toolId: string;
  /** Card heading: tool name + the control station it belongs to. */
  title: string;
  /** False when that station shares location only, so no feed may be shown. */
  streamAllowed: boolean;
  /** Card border color: blue for my tools, purple for other stations' tools. */
  variant: "own" | "foreign";
};

/** Video card for a foreign station's tool (opened by double-clicking the purple vehicle). */
export function videoCardFor(
  tool: Pick<Tool, "id" | "name">,
  room: Pick<ForeignC2Room, "name" | "sharesVideo">,
): VideoCardInfo {
  return {
    toolId: tool.id,
    title: `${tool.name} · ${room.name}`,
    streamAllowed: room.sharesVideo,
    variant: "foreign",
  };
}

/** Video card for one of my own tools (blue vehicle); my own feed is always viewable. */
export function ownVideoCardFor(tool: Pick<Tool, "id" | "name">, myStationName: string): VideoCardInfo {
  return { toolId: tool.id, title: `${tool.name} · ${myStationName}`, streamAllowed: true, variant: "own" };
}

export function formatCoord(value: number): string {
  return value.toFixed(6);
}

export function formatLatLng(p: LatLng): string {
  return `${formatCoord(p.lat)}, ${formatCoord(p.lng)}`;
}
