import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from "react-leaflet";
import { useStore } from "@/store/appStore";
import { sevHex } from "@/components/severity";
import type { RoadSegment } from "@/types";

const roadColor = (r: RoadSegment) =>
  r.status === "BLOCKED" ? sevHex.RED : r.status === "AT_RISK" ? sevHex.ORANGE : sevHex[r.riskLevel];

export default function LeafletMap({
  onSelectVillage,
  onSelectRoad,
  selectedVillage,
  showSensors = true,
  showReports = true,
}: {
  onSelectVillage?: (id: string) => void;
  onSelectRoad?: (id: string) => void;
  selectedVillage?: string | null;
  showSensors?: boolean;
  showReports?: boolean;
}) {
  const { villageViews, roads, sensors, nodes, reports } = useStore();
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <MapContainer
      center={[25.3, 91.78]}
      zoom={10}
      scrollWheelZoom
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors — demo road network'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      {roads.map((r) => {
        const a = nodeById[r.fromNode];
        const b = nodeById[r.toNode];
        if (!a || !b) return null;
        return (
          <Polyline
            key={r.id}
            positions={[
              [a.latitude, a.longitude],
              [b.latitude, b.longitude],
            ]}
            pathOptions={{
              color: roadColor(r),
              weight: r.status === "BLOCKED" ? 5 : 3,
              dashArray: r.status === "BLOCKED" ? "6 6" : undefined,
              opacity: 0.9,
            }}
            eventHandlers={{ click: () => onSelectRoad?.(r.id) }}
          >
            <Tooltip sticky>
              <strong>
                {r.id} · {r.name}
              </strong>
              <br />
              Status: {r.status.replace("_", " ")} · Risk: {r.riskLevel}
              <br />
              {r.lengthKm} km
            </Tooltip>
          </Polyline>
        );
      })}

      {nodes
        .filter((n) => n.kind === "DISTRICT_HQ" || n.kind === "HOSPITAL" || n.kind === "JUNCTION")
        .map((n) => (
          <CircleMarker
            key={n.id}
            center={[n.latitude, n.longitude]}
            radius={n.kind === "JUNCTION" ? 4 : 7}
            pathOptions={{
              color: "#cfd8e3",
              weight: 2,
              fillColor: n.kind === "JUNCTION" ? "#5a6a80" : "#8fb3e0",
              fillOpacity: 0.9,
            }}
          >
            <Tooltip>
              {n.name} · {n.kind.replace("_", " ")}
            </Tooltip>
          </CircleMarker>
        ))}

      {villageViews.map(({ village: v, observation: o, connectivity: c }) => (
        <CircleMarker
          key={v.id}
          center={[v.latitude, v.longitude]}
          radius={selectedVillage === v.id ? 15 : 10}
          pathOptions={{
            color: c.status === "ISOLATED" ? "#ffffff" : sevHex[o.severity],
            weight: c.status === "ISOLATED" ? 3 : 1.5,
            dashArray: c.status === "ISOLATED" ? "4 3" : undefined,
            fillColor: sevHex[o.severity],
            fillOpacity: 0.55,
          }}
          eventHandlers={{ click: () => onSelectVillage?.(v.id) }}
        >
          <Tooltip direction="top">
            <strong>{v.name}</strong> · {o.severity}
            <br />
            Risk score {o.riskScore}/100
            <br />
            Connectivity: {c.status.replace("_", " ")}
          </Tooltip>
        </CircleMarker>
      ))}

      {showSensors &&
        sensors.map((s) => (
          <CircleMarker
            key={s.id}
            center={[s.latitude, s.longitude]}
            radius={3.5}
            pathOptions={{
              color:
                s.status === "CRITICAL"
                  ? sevHex.RED
                  : s.status === "ELEVATED"
                    ? sevHex.YELLOW
                    : s.status === "NORMAL"
                      ? "#7de2b8"
                      : "#8b96a8",
              fillOpacity: 1,
              weight: 2,
            }}
          >
            <Tooltip>
              {s.id} · {s.type}
              <br />
              {s.value ?? "—"} {s.unit} · {s.status}
            </Tooltip>
          </CircleMarker>
        ))}

      {showReports &&
        reports.slice(0, 12).map((r, i) => {
          const v = villageViews.find((x) => x.village.id === r.locationId);
          if (!v) return null;
          return (
            <CircleMarker
              key={r.id}
              center={[v.village.latitude + 0.006 + i * 0.001, v.village.longitude + 0.008]}
              radius={4}
              pathOptions={{ color: "#ffffff", weight: 1, fillColor: sevHex[r.severity], fillOpacity: 0.9 }}
            >
              <Tooltip>
                {r.id} · {r.type}
                <br />
                {r.location} · {r.severity}
              </Tooltip>
            </CircleMarker>
          );
        })}
    </MapContainer>
  );
}
