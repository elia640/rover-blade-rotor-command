import type { C2Settings, ForeignC2Room, Tool } from "@/lib/c2";

// Demo data for the operating area. Replace with live feed data when available.

export const MY_C2_NAME = "MY Control Station";

export const INITIAL_SETTINGS: C2Settings = {
  videoSharing: "stream",
  location: { lat: 32.00505, lng: 34.90855 },
};

export const MY_TOOLS: Tool[] = [
  {
    id: "lr3-sim",
    name: "PANDA 1",
    kind: "ugv",
    position: { lat: 32.003445, lng: 34.911947 },
    heading: 70,
  },
];

export const OTHER_C2_ROOMS: ForeignC2Room[] = [
  {
    id: "gefen",
    name: "Gefen Control Station",
    position: { lat: 32.00712, lng: 34.91342 },
    ringColor: "var(--c2-ring-1)",
    sharesVideo: true,
    tools: [
      { id: "gefen-1", name: "PANDA 2 - Gefen", kind: "ugv", position: { lat: 32.00648, lng: 34.91512 }, heading: 140 },
      { id: "gefen-2", name: "PANDA 3 - Gefen", kind: "ugv", position: { lat: 32.00791, lng: 34.91466 }, heading: 20 },
      { id: "gefen-m", name: "Mast - Gefen", kind: "mast", position: { lat: 32.00745, lng: 34.91221 }, heading: 0 },
    ],
  },
  {
    id: "tamar",
    name: "Tamar Control Station",
    position: { lat: 32.00168, lng: 34.90632 },
    ringColor: "var(--c2-ring-2)",
    sharesVideo: false,
    tools: [
      { id: "tamar-1", name: "PANDA 4 - Tamar", kind: "ugv", position: { lat: 32.00234, lng: 34.90791 }, heading: 300 },
      { id: "tamar-2", name: "PANDA 5 - Tamar", kind: "ugv", position: { lat: 32.00092, lng: 34.90744 }, heading: 210 },
    ],
  },
  {
    id: "oren",
    name: "Oren Control Station",
    position: { lat: 32.00098, lng: 34.91487 },
    ringColor: "var(--c2-ring-3)",
    sharesVideo: true,
    tools: [
      { id: "oren-1", name: "PANDA 6 - Oren", kind: "ugv", position: { lat: 32.00186, lng: 34.91602 }, heading: 95 },
      { id: "oren-2", name: "PANDA 7 - Oren", kind: "ugv", position: { lat: 32.00012, lng: 34.91358 }, heading: 250 },
    ],
  },
  {
    id: "dekel",
    name: "Dekel Control Station",
    position: { lat: 32.00862, lng: 34.90612 },
    ringColor: "var(--c2-ring-4)",
    sharesVideo: false,
    tools: [
      { id: "dekel-1", name: "PANDA 8 - Dekel", kind: "ugv", position: { lat: 32.00781, lng: 34.90738 }, heading: 160 },
    ],
  },
];

export const INITIAL_VISIBLE_ROOMS: string[] = ["gefen", "tamar"];
