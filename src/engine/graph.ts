import type { Connectivity, RoadSegment } from "@/types";

export interface ConnectivityResult {
  status: Connectivity;
  reason: string;
  route: string[]; // node ids of the path to safety
  routeVia: string[]; // road ids
  alternativeRoutes: number;
  target?: string;
}

/** Breadth-first shortest path over usable road segments. */
function bfs(
  start: string,
  targets: string[],
  roads: RoadSegment[],
  usable: (r: RoadSegment) => boolean,
): { path: string[]; via: string[]; target: string } | null {
  const adj = new Map<string, { to: string; road: RoadSegment }[]>();
  for (const r of roads) {
    if (!usable(r)) continue;
    if (!adj.has(r.fromNode)) adj.set(r.fromNode, []);
    if (!adj.has(r.toNode)) adj.set(r.toNode, []);
    adj.get(r.fromNode)!.push({ to: r.toNode, road: r });
    adj.get(r.toNode)!.push({ to: r.fromNode, road: r });
  }
  const targetSet = new Set(targets);
  const prev = new Map<string, { node: string; road: RoadSegment }>();
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    if (targetSet.has(cur) && cur !== start) {
      const path: string[] = [cur];
      const via: string[] = [];
      let n = cur;
      while (prev.has(n)) {
        const p = prev.get(n)!;
        via.unshift(p.road.id);
        path.unshift(p.node);
        n = p.node;
      }
      return { path, via, target: cur };
    }
    for (const edge of adj.get(cur) ?? []) {
      if (seen.has(edge.to)) continue;
      seen.add(edge.to);
      prev.set(edge.to, { node: cur, road: edge.road });
      queue.push(edge.to);
    }
  }
  return null;
}

/**
 * Determines whether a village can still reach a lifeline node (district HQ or
 * hospital) over the current road network. Runs a real reachability search — no
 * hardcoded isolation labels.
 */
export function evaluateConnectivity(
  villageId: string,
  roads: RoadSegment[],
  lifelines: string[],
): ConnectivityResult {
  const open = bfs(villageId, lifelines, roads, (r) => r.status !== "BLOCKED");
  if (!open) {
    const blockedTouching = roads.filter(
      (r) => r.status === "BLOCKED" && (r.fromNode === villageId || r.toNode === villageId),
    );
    const anyPath = bfs(villageId, lifelines, roads, () => true);
    const culprit = blockedTouching[0] ?? anyPath?.via.map((id) => roads.find((r) => r.id === id)!).find((r) => r?.status === "BLOCKED");
    return {
      status: "ISOLATED",
      reason: culprit
        ? `No route to a lifeline node. Connecting segment ${culprit.id} (${culprit.name}) is blocked.`
        : "No route to district HQ or hospital exists on the current network.",
      route: [],
      routeVia: [],
      alternativeRoutes: 0,
    };
  }

  // Would the village survive the loss of any single currently at-risk segment?
  const atRiskOnPath = open.via
    .map((id) => roads.find((r) => r.id === id)!)
    .filter((r) => r.status === "AT_RISK" || r.riskLevel === "RED" || r.riskLevel === "ORANGE");

  let alternatives = 0;
  for (const r of atRiskOnPath) {
    const alt = bfs(villageId, lifelines, roads, (x) => x.status !== "BLOCKED" && x.id !== r.id);
    if (alt) alternatives++;
  }

  if (atRiskOnPath.length > 0 && alternatives < atRiskOnPath.length) {
    const weak = atRiskOnPath.find(
      (r) => !bfs(villageId, lifelines, roads, (x) => x.status !== "BLOCKED" && x.id !== r.id),
    )!;
    return {
      status: "AT_RISK",
      reason: `Single point of failure: if ${weak.id} (${weak.name}) fails, no alternative route exists.`,
      route: open.path,
      routeVia: open.via,
      alternativeRoutes: 0,
      target: open.target,
    };
  }

  return {
    status: "CONNECTED",
    reason: `Route to lifeline available via ${open.via.join(" → ")}.`,
    route: open.path,
    routeVia: open.via,
    alternativeRoutes: Math.max(alternatives, 1),
    target: open.target,
  };
}
