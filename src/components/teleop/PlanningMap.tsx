import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/c2";
import { constructionGeometry, breachRotation, rotateConstructionRoute, DEFAULT_CONSTRUCTION, DEFAULT_BREACH, translateBreachRoute, taskRouteColor, materialArrowAngle, type ConstructionSettings, type BreachSettings, type AreaDraft, type ClearingTask, type TaskKind, type ClearingDirection } from "@/lib/planning";

import { drawConstructionArea } from "./constructionMap";
import { drawBreachArea } from "./breachMap";

type NestedCoordinates = L.LatLng | NestedCoordinates[];
function shiftCoordinates(coordinates: NestedCoordinates, dlat: number, dlng: number): NestedCoordinates {
  return Array.isArray(coordinates) ? coordinates.map((p) => shiftCoordinates(p, dlat, dlng)) : L.latLng(coordinates.lat + dlat, coordinates.lng + dlng);
}

function drawMaterialArrows(group: L.LayerGroup, points: AreaDraft["points"], direction: ClearingDirection) {
  points.slice(1).forEach((b, index) => {
    const a = points[index];
    if (!a || (a.lat === b.lat && a.lng === b.lng)) return;
    const angle = materialArrowAngle(a, b, direction);
    L.marker([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], { interactive: false, icon: L.divIcon({ className: "", iconSize: [48, 48], iconAnchor: [24, 24], html: `<div title="Material clearing: ${direction}" style="width:48px;height:48px;display:grid;place-items:center"><span style="display:block;transform:rotate(${angle}deg);color:var(--foreground);font-size:34px;text-shadow:0 1px 4px black">↑</span></div>` }) }).addTo(group);
  });
}

export default function PlanningMap(props: { construction: ConstructionSettings; breach: BreachSettings; area: AreaDraft; name: string; route: AreaDraft; routeName: string; kind: TaskKind; direction: ClearingDirection; savedTasks: ClearingTask[]; onRouteMove: (route: AreaDraft) => void; onRoutePoint: (point: LatLng) => void; onRouteFinish: () => void; onPoint: (point: LatLng) => void; onFinish: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const current = useRef(props);
  current.current = props;
  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { center: [32.0042, 34.9105], zoom: 17, maxZoom: 19, doubleClickZoom: false, zoomControl: false });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }).addTo(map);
    map.on("click", (e: L.LeafletMouseEvent) => {
      const point = { lat: e.latlng.lat, lng: e.latlng.lng };
      if (current.current.route.drawing) current.current.onRoutePoint(point);
      else if (current.current.area.drawing) current.current.onPoint(point);
    });
    mapRef.current = map;
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(el.current);
    return () => { resize.disconnect(); map.remove(); mapRef.current = null; };
  }, []);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const group = L.layerGroup().addTo(map);
    const pts = props.area.points.map((p) => [p.lat, p.lng] as [number, number]);
    const style = { color: "var(--destructive)", weight: 3, interactive: false };
    if (props.area.complete) L.polygon(pts, { ...style, fillOpacity: 0.15 }).bindTooltip(props.name, { permanent: true, direction: "top" }).addTo(group);
    else if (pts.length > 1) L.polyline(pts, style).addTo(group);
    props.area.points.forEach((point, i) => {
      const last = i === props.area.points.length - 1;
      const marker = L.marker([point.lat, point.lng], { bubblingMouseEvents: false, icon: L.divIcon({ className: "", iconSize: [44, 44], iconAnchor: [22, 22], html: `<span aria-hidden="true" style="width:44px;height:44px;display:grid;place-items:center;background:transparent;border:0;touch-action:manipulation"><span style="width:14px;height:14px;border-radius:50%;background:var(--foreground);border:3px solid var(--destructive)"></span></span>` }) }).addTo(group);
      marker.getElement()?.setAttribute("aria-label", `AO point ${i + 1}${last ? " (last)" : ""}`);
      let lastTap = 0;
      marker.on("click", (e: L.LeafletMouseEvent) => {
        L.DomEvent.stop(e.originalEvent);
        const now = Date.now();
        if (last && current.current.area.drawing && now - lastTap < 400) current.current.onFinish();
        lastTap = now;
      });
      marker.on("dblclick", (e: L.LeafletMouseEvent) => { L.DomEvent.stop(e.originalEvent); if (last) current.current.onFinish(); });
    });
    return () => { group.remove(); };
  }, [props.area, props.name]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const group = L.layerGroup().addTo(map);
    const pts = props.route.points.map((p) => [p.lat, p.lng] as [number, number]);
    const color = taskRouteColor(props.kind);
    if (pts.length > 1) {
      L.polyline(pts, { color, weight: 12, opacity: 0.35, interactive: false }).addTo(group);
      const line = L.polyline(pts, { color, weight: 3, interactive: false }).addTo(group);
      if (props.route.complete && props.kind !== "breach" && props.kind !== "construction") line.bindTooltip(props.routeName, { permanent: true, direction: "top" });
    }
    if (props.kind === "construction") {
      drawConstructionArea(group, props.route.points, props.construction);
      const geometry = constructionGeometry(props.route.points, props.construction);
      if (geometry && props.route.complete) {
        const handle = L.marker(geometry.rotationHandle, { draggable: true, bubblingMouseEvents: false, icon: L.divIcon({ className: "", iconSize: [48, 48], iconAnchor: [24, 24], html: '<span style="display:grid;place-items:center;width:48px;height:48px;background:var(--panel);color:var(--info);border:2px solid var(--info);border-radius:50%;font-size:32px;touch-action:none">↻</span>' }) }).addTo(group);
        handle.getElement()?.setAttribute("aria-label", "Rotate construction work area");
        const initialBearing = breachRotation([geometry.center, geometry.rotationHandle]);
        const initialRotation = breachRotation(props.route.points);
        const preview = L.layerGroup().addTo(group);
        let rotated = props.route;
        handle.on("drag", () => {
          const position = handle.getLatLng();
          const bearing = breachRotation([geometry.center, position]);
          rotated = rotateConstructionRoute(props.route, props.construction, initialRotation + bearing - initialBearing);
          preview.clearLayers();
          // Hide original layers while the live rotated area follows the handle.
          group.eachLayer((layer) => { if (layer !== handle && layer !== preview) { if (layer instanceof L.Polyline) layer.getElement()?.setAttribute("visibility", "hidden"); else if (layer instanceof L.Marker) { const element = layer.getElement(); if (element) element.style.visibility = "hidden"; } } });
          drawConstructionArea(preview, rotated.points, props.construction);
        });
        handle.on("dragend", () => current.current.onRouteMove(rotated));
        handle.getElement()?.addEventListener("keydown", (event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault(); event.stopPropagation();
          current.current.onRouteMove(rotateConstructionRoute(props.route, props.construction, initialRotation + (event.key === "ArrowRight" ? 5 : -5)));
        });
      }
    }
    if (props.kind === "breach") drawBreachArea(group, props.route.points, props.breach);
    props.route.points.forEach((point, i) => {
      const last = i === props.route.points.length - 1;
      const marker = L.marker([point.lat, point.lng], { draggable: (props.kind === "breach" || props.kind === "construction") && props.route.complete, bubblingMouseEvents: false, icon: L.divIcon({ className: "", iconSize: [44, 44], iconAnchor: [22, 22], html: `<span style="width:44px;height:44px;display:grid;place-items:center;touch-action:manipulation"><span style="background:${(props.kind === "breach" || props.kind === "construction") ? "var(--breach-point)" : "var(--destructive)"};color:var(--foreground);width:22px;height:22px;border-radius:50%;text-align:center">${i + 1}</span></span>` }) }).addTo(group);
      marker.getElement()?.setAttribute("aria-label", `Route point ${i + 1}${last ? " (last)" : ""}`);
      if ((props.kind === "breach" || props.kind === "construction") && props.route.complete) {
        let moveLayers: ((dlat: number, dlng: number) => void)[] = [];
        marker.on("dragstart", () => {
          moveLayers = [];
          group.eachLayer((layer) => {
            if (layer === marker) return;
            if (layer instanceof L.Marker) {
              const origin = layer.getLatLng();
              moveLayers.push((dlat, dlng) => layer.setLatLng([origin.lat + dlat, origin.lng + dlng]));
            } else if (layer instanceof L.Polyline) {
              const original = layer.getLatLngs();
              moveLayers.push((dlat, dlng) => layer.setLatLngs(shiftCoordinates(original, dlat, dlng) as L.LatLngExpression[]));
            }
          });
        });
        marker.on("drag", () => {
          const target = marker.getLatLng();
          if (props.kind === "construction") {
            const pts = props.route.points.map((p, j) => j === i ? { lat: target.lat, lng: target.lng } : p);
            group.eachLayer((layer) => { if (!(layer instanceof L.Marker)) group.removeLayer(layer); });
            drawConstructionArea(group, pts, props.construction);
            return;
          }
          moveLayers.forEach((move) => move(target.lat - point.lat, target.lng - point.lng));
        });
        marker.on("dragend", () => {
          const target = marker.getLatLng();
          current.current.onRouteMove(props.kind === "construction"
            ? { ...props.route, points: props.route.points.map((p, j) => j === i ? { lat: target.lat, lng: target.lng } : p) }
            : translateBreachRoute(props.route, i, { lat: target.lat, lng: target.lng }));
        });
      }

      let lastTap = 0;
      marker.on("click", (e: L.LeafletMouseEvent) => {
        L.DomEvent.stop(e.originalEvent);
        const now = Date.now();
        if (last && current.current.route.drawing && now - lastTap < 400) current.current.onRouteFinish();
        lastTap = now;
      });
      marker.on("dblclick", (e: L.LeafletMouseEvent) => { L.DomEvent.stop(e.originalEvent); if (last && current.current.route.drawing) current.current.onRouteFinish(); });
    });
    if (props.kind === "clearing") drawMaterialArrows(group, props.route.points, props.direction);
    return () => { group.remove(); };
  }, [props.route, props.routeName, props.kind, props.direction, props.breach, props.construction]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const group = L.layerGroup().addTo(map);
    props.savedTasks.forEach((task) => {
      const pts = task.route.points.map((p) => [p.lat, p.lng] as [number, number]);
      const color = taskRouteColor(task.kind);
      L.polyline(pts, { color, weight: 12, opacity: 0.35, interactive: false }).addTo(group);
      const line = L.polyline(pts, { color, weight: 3, interactive: false }).addTo(group);
      line.bindTooltip(task.name, { permanent: task.kind !== "breach", direction: "top" });
      if (task.kind === "construction") drawConstructionArea(group, task.route.points, task.construction ?? DEFAULT_CONSTRUCTION);
      if (task.kind === "breach") drawBreachArea(group, task.route.points, task.breach ?? DEFAULT_BREACH);
      if (!task.kind || task.kind === "clearing") drawMaterialArrows(group, task.route.points, task.direction);
      pts.forEach((point) => (task.kind === "breach" || task.kind === "construction") ? L.marker(point, { interactive: false, icon: L.divIcon({ className: "", iconSize: [16, 16], iconAnchor: [8, 8], html: '<span style="display:block;width:16px;height:16px;background:var(--breach-point);border-radius:50%"></span>' }) }).addTo(group) : L.circleMarker(point, { radius: 7, color: "var(--destructive)", fillColor: "var(--destructive)", fillOpacity: 1, interactive: false }).addTo(group));
    });
    return () => { group.remove(); };
  }, [props.savedTasks]);
  return <div ref={el} data-testid="planning-map" aria-label="Planning orthophoto" className={`absolute inset-0 overflow-hidden [&_.leaflet-tile]:!max-w-none ${props.area.drawing || props.route.drawing ? "cursor-crosshair" : ""}`} />;
}