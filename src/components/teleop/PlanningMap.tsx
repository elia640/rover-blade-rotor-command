import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "@/lib/c2";
import type { AreaDraft } from "@/lib/planning";

export default function PlanningMap(props: { area: AreaDraft; name: string; onPoint: (point: LatLng) => void; onFinish: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const current = useRef(props);
  current.current = props;
  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { center: [32.0042, 34.9105], zoom: 17, maxZoom: 19, doubleClickZoom: false, zoomControl: false });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }).addTo(map);
    map.on("click", (e: L.LeafletMouseEvent) => { if (current.current.area.drawing) current.current.onPoint({ lat: e.latlng.lat, lng: e.latlng.lng }); });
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
  return <div ref={el} data-testid="planning-map" aria-label="Planning orthophoto" className={`absolute inset-0 overflow-hidden [&_.leaflet-tile]:!max-w-none ${props.area.drawing ? "cursor-crosshair" : ""}`} />;
}