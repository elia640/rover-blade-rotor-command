import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  foreignMarkerStyle,
  formatLatLng,
  ownMarkerStyle,
  stationLinks,
  type C2Settings,
  type ForeignC2Room,
  type LatLng,
  type MarkerStyle,
  type Tool,
} from "@/lib/c2";
import { taskMapPoints, DEFAULT_CONSTRUCTION, DEFAULT_BREACH, taskRouteColor, materialArrowAngle, type ClearingTask } from "@/lib/planning";
import { drawConstructionArea } from "../teleop/constructionMap";
import { drawBreachArea } from "../teleop/breachMap";
import { C2_ROOM_SVG, TOOL_SVG } from "./c2-icons";

export type MapViewProps = {
  tasks?: ClearingTask[];
  activeTaskId?: string | null;
  myC2Name: string;
  myTools: Tool[];
  rooms: ForeignC2Room[];
  visibleRoomIds: string[];
  settings: C2Settings;
  pickMode: boolean;
  onPick: (p: LatLng) => void;
  onCursor: (p: LatLng | null) => void;
  /** Double-click on a vehicle; roomId is null for my own (blue) tools. */
  onOpenVideo: (toolId: string, roomId: string | null) => void;
  /** Starting zoom (defaults to the full-screen C2 zoom). */
  zoom?: number;
  /** Keep my station, my tools and the visible stations in view whenever the map resizes. */
  fitToMarkers?: boolean;
  /** POP camera view of my first vehicle (PANDA 1): pan relative to its nose and field of view, in degrees. */
  popView?: { az: number; fov: number } | null;
};

const ORTHO_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const LINK_HINT = "Double-click the station to show or hide links to its tools";
const VIDEO_HINT = "Double-click the vehicle to open its video card";

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function ringStyle(style: MarkerStyle) {
  return style.ring ? ` style="--ring-color:${style.ring}"` : "";
}

function toolIcon(tool: Tool, style: MarkerStyle) {
  const variant = style.fill === "own" ? "own" : "foreign";
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    html: `<div class="c2-marker c2-tool c2-tool--${variant}"${ringStyle(style)}>
      <div class="c2-tool__body" style="transform:rotate(${tool.heading}deg)">${TOOL_SVG}</div>
      <span class="c2-label c2-label--${variant}">${escapeHtml(tool.name)}</span>
    </div>`,
  });
}

function roomIcon(name: string, style: MarkerStyle) {
  const variant = style.fill === "own" ? "own" : "foreign";
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    html: `<div class="c2-marker c2-room c2-room--${variant}"${ringStyle(style)}>
      <div class="c2-room__badge">${C2_ROOM_SVG}</div>
      <span class="c2-label c2-label--${variant}">${escapeHtml(name)}</span>
    </div>`,
  });
}

function popup(title: string, rows: [string, string][], hint?: string) {
  const body = rows
    .map(([k, v]) => `<span style="opacity:.7">${escapeHtml(k)}:</span> ${escapeHtml(v)}`)
    .join("<br/>");
  const footer = hint
    ? `<div style="margin-top:6px;opacity:.6;font-size:11px">${escapeHtml(hint)}</div>`
    : "";
  return `<strong style="font-size:13px">${escapeHtml(title)}</strong><br/>${body}${footer}`;
}

/** Builds a station's link lines in its border color (CSS var, so set via style, not the SVG attribute). */
function buildLinks(station: LatLng, tools: Tool[], color: string) {
  const group = L.layerGroup();
  const lines = stationLinks(station, tools).map(([from, to]) => {
    const line = L.polyline(
      [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      { className: "c2-link", interactive: false },
    );
    line.on("add", () => {
      (line.getElement() as SVGElement | undefined)?.style.setProperty("--link-color", color);
    });
    return line.addTo(group);
  });
  return { group, lines };
}

/** Double-click toggles the links; the popup opened by the first click is closed. */
function toggleLinksOnDblClick(
  marker: L.Marker,
  links: L.LayerGroup,
  parent: () => L.Map | L.LayerGroup,
) {
  marker.on("dblclick", (e: L.LeafletMouseEvent) => {
    L.DomEvent.stop(e.originalEvent);
    marker.closePopup();
    const owner = parent();
    if (owner.hasLayer(links)) owner.removeLayer(links);
    else owner.addLayer(links);
  });
}

export default function MapView(props: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const roomLayersRef = useRef(new Map<string, L.LayerGroup>());
  const myC2MarkerRef = useRef<L.Marker | null>(null);
  const myLinksRef = useRef<L.Polyline[]>([]);
  const propsRef = useRef(props);
  propsRef.current = props;

  // Build the map once.
  useEffect(() => {
    if (!containerRef.current) return;
    const { settings, myTools, rooms, myC2Name } = propsRef.current;

    const map = L.map(containerRef.current, {
      center: [32.0042, 34.9105],
      zoom: propsRef.current.zoom ?? 17,
      maxZoom: 19,
      zoomControl: false,
    });
    // Bottom-right is taken by the map controls; keep the imagery credit visible on the left.
    map.attributionControl.setPosition("bottomleft");
    L.tileLayer(ORTHO_URL, {
      maxZoom: 19,
      attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
    }).addTo(map);

    const own = ownMarkerStyle();
    const ownSharingLabel = () =>
      propsRef.current.settings.videoSharing === "stream"
        ? "Video + location"
        : "Location only";

    for (const tool of myTools) {
      const toolMarker = L.marker([tool.position.lat, tool.position.lng], { icon: toolIcon(tool, own) })
        .bindPopup(() =>
          popup(
            tool.name,
            [
              ["Owner", `${myC2Name} (mine)`],
              ["Position", formatLatLng(tool.position)],
              ["Shared with other control stations", ownSharingLabel()],
            ],
            VIDEO_HINT,
          ),
        )
        .addTo(map);
      toolMarker.on("dblclick", (e: L.LeafletMouseEvent) => {
        L.DomEvent.stop(e.originalEvent);
        toolMarker.closePopup();
        propsRef.current.onOpenVideo(tool.id, null);
      });
    }

    const myLinks = buildLinks(settings.location, myTools, "var(--own)");
    myLinksRef.current = myLinks.lines;
    const myMarker = L.marker([settings.location.lat, settings.location.lng], {
      icon: roomIcon(myC2Name, own),
      zIndexOffset: 1000,
    })
      .bindPopup(() =>
        popup(
          myC2Name,
          [
            ["Type", "My control station"],
            ["Position", formatLatLng(propsRef.current.settings.location)],
            ["Shared with other control stations", ownSharingLabel()],
          ],
          LINK_HINT,
        ),
      )
      .addTo(map);
    toggleLinksOnDblClick(myMarker, myLinks.group, () => map);
    myC2MarkerRef.current = myMarker;

    for (const room of rooms) {
      const style = foreignMarkerStyle(room);
      const group = L.layerGroup();
      const video = room.sharesVideo ? "Available" : "Location only";
      // Links live inside the room's layer so hiding the room hides its links too.
      const links = buildLinks(room.position, room.tools, room.ringColor);
      const marker = L.marker([room.position.lat, room.position.lng], {
        icon: roomIcon(room.name, style),
        zIndexOffset: 500,
      })
        .bindPopup(
          popup(
            room.name,
            [
              ["Type", "Other control station"],
              ["Tools", String(room.tools.length)],
              ["Position", formatLatLng(room.position)],
              ["Video", video],
            ],
            LINK_HINT,
          ),
        )
        .addTo(group);
      toggleLinksOnDblClick(marker, links.group, () => group);
      for (const tool of room.tools) {
        const toolMarker = L.marker([tool.position.lat, tool.position.lng], {
          icon: toolIcon(tool, style),
        })
          .bindPopup(
            popup(
              tool.name,
              [
                ["Owner", room.name],
                ["Position", formatLatLng(tool.position)],
                ["Video", video],
              ],
              VIDEO_HINT,
            ),
          )
          .addTo(group);
        toolMarker.on("dblclick", (e: L.LeafletMouseEvent) => {
          L.DomEvent.stop(e.originalEvent);
          toolMarker.closePopup();
          propsRef.current.onOpenVideo(tool.id, room.id);
        });
      }
      roomLayersRef.current.set(room.id, group);
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (propsRef.current.pickMode) {
        propsRef.current.onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    });
    map.on("mousemove", (e: L.LeafletMouseEvent) =>
      propsRef.current.onCursor({ lat: e.latlng.lat, lng: e.latlng.lng }),
    );
    map.on("mouseout", () => propsRef.current.onCursor(null));

    mapRef.current = map;
    // Small or initially hidden containers (e.g. the console mini map) need a size refresh.
    const resize = new ResizeObserver(() => {
      map.invalidateSize();
      const p = propsRef.current;
      if (!p.fitToMarkers || !map.getSize().x) return;
      const routes = (p.tasks ?? []).flatMap(taskMapPoints);
      if (routes.length) { map.fitBounds(L.latLngBounds(routes.map((pt) => [pt.lat, pt.lng] as [number, number])), { padding: [60, 40], maxZoom: 18, animate: false }); return; }
      const shown = p.rooms.filter((r) => p.visibleRoomIds.includes(r.id));
      const points = [ ...(p.tasks ?? []).flatMap(taskMapPoints), p.settings.location, ...p.myTools.map((t) => t.position), ...shown.flatMap((r) => [r.position, ...r.tools.map((t) => t.position)])];
      map.fitBounds(L.latLngBounds(points.map((pt) => [pt.lat, pt.lng] as [number, number])), { paddingTopLeft: [80, 40], paddingBottomRight: [50, 30], animate: false });
    });
    resize.observe(containerRef.current);
    const layers = roomLayersRef.current;
    return () => {
      resize.disconnect();
      map.remove();
      mapRef.current = null;
      layers.clear();
      myLinksRef.current = [];
    };
  }, []);

  // Sync control station layer visibility.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const [id, group] of roomLayersRef.current) {
      const shouldShow = props.visibleRoomIds.includes(id);
      if (shouldShow && !map.hasLayer(group)) group.addTo(map);
      if (!shouldShow && map.hasLayer(group)) map.removeLayer(group);
    }
  }, [props.visibleRoomIds]);

  // Move my control station (and its links) when its location setting changes.
  const { lat, lng } = props.settings.location;
  const firstLocation = useRef(true);
  useEffect(() => {
    const marker = myC2MarkerRef.current;
    const map = mapRef.current;
    if (!marker || !map) return;
    marker.setLatLng([lat, lng]);
    myLinksRef.current.forEach((line, i) => {
      const tool = propsRef.current.myTools[i];
      if (tool) line.setLatLngs([[lat, lng], [tool.position.lat, tool.position.lng]]);
    });
    if (firstLocation.current) {
      firstLocation.current = false;
      return;
    }
    map.panTo([lat, lng], { animate: true });
  }, [lat, lng]);

  // POP camera field of view, drawn as a wedge from PANDA 1.
  const fovRef = useRef<L.Polygon | null>(null);
  const az = props.popView?.az, fovDeg = props.popView?.fov;
  useEffect(() => {
    const map = mapRef.current;
    const tool = propsRef.current.myTools[0];
    fovRef.current?.remove();
    fovRef.current = null;
    if (!map || !tool || az === undefined || fovDeg === undefined) return;
    const range = 350; // metres, display only
    const { lat: la, lng: ln } = tool.position;
    const pts: [number, number][] = [[la, ln]];
    const center = tool.heading + az;
    for (let i = 0; i <= 12; i++) {
      const b = ((center - fovDeg / 2 + (fovDeg * i) / 12) * Math.PI) / 180;
      pts.push([la + (range * Math.cos(b)) / 111320, ln + (range * Math.sin(b)) / (111320 * Math.cos((la * Math.PI) / 180))]);
    }
    fovRef.current = L.polygon(pts, { color: "var(--own)", weight: 1.5, fillColor: "var(--own)", fillOpacity: 0.25, interactive: false }).addTo(map);
  }, [az, fovDeg]);

  // Committed planning routes share the vehicle orthophoto, without replacing C2 stations or FOV.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const group = L.layerGroup().addTo(map);
    const tasks = props.tasks ?? [];
    tasks.forEach((task) => {
      const points = task.route.points.map((p) => [p.lat, p.lng] as [number, number]);
      const color = taskRouteColor(task.kind);
      L.polyline(points, { color, weight: task.id === props.activeTaskId ? 5 : 3, className: "vehicle-task-route", interactive: false }).bindTooltip(task.name).addTo(group);
      if (task.kind === "construction") drawConstructionArea(group, task.route.points, task.construction ?? DEFAULT_CONSTRUCTION, task);
      if (task.kind === "breach") drawBreachArea(group, task.route.points, task.breach ?? DEFAULT_BREACH);
      points.forEach((point) => (task.kind === "breach" || task.kind === "construction") ? L.marker(point, { interactive: false, icon: L.divIcon({ className: "", iconSize: [12, 12], iconAnchor: [6, 6], html: '<span style="display:block;width:12px;height:12px;background:var(--breach-point);border-radius:50%"></span>' }) }).addTo(group) : L.circleMarker(point, { radius: 5, color: "var(--destructive)", fillOpacity: 1, interactive: false }).addTo(group));
      if (!task.kind || task.kind === "clearing") task.route.points.slice(1).forEach((b, index) => {
        const a = task.route.points[index];
        if (!a || (a.lat === b.lat && a.lng === b.lng)) return;
        const angle = materialArrowAngle(a, b, task.direction);
        L.marker([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], { interactive: false, icon: L.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], html: `<span title="Material clearing: ${task.direction}" style="display:block;transform:rotate(${angle}deg);color:var(--foreground);font-size:24px;text-shadow:0 1px 4px black">↑</span>` }) }).addTo(group);
      });
    });
    const points = tasks.flatMap(taskMapPoints);
    if (points.length && map.getSize().x) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [60, 40], maxZoom: 18, animate: false });
    return () => { group.remove(); };
  }, [props.tasks, props.activeTaskId]);

  // Leaflet owns the inner container's classes, so pick-mode styling lives on a wrapper.
  return (
    <div className={props.pickMode ? "c2-pick-mode absolute inset-0" : "absolute inset-0"}>
      <div ref={containerRef} className="absolute inset-0" data-testid="ortho-map" />
    </div>
  );
}
