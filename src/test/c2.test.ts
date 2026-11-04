import { describe, expect, it } from "vitest";

import {
  canOthersStreamVideo,
  foreignMarkerStyle,
  ownMarkerStyle,
  stationLinks,
  toggleLayer,
  validateCoordinates,
  ownVideoCardFor,
  videoCardFor,
} from "@/lib/c2";
import { MY_C2_NAME, MY_TOOLS, OTHER_C2_ROOMS } from "@/components/c2/c2-data";

describe("Control station color coding", () => {
  it("draws my tools and my control station in blue without a group border", () => {
    expect(ownMarkerStyle()).toEqual({ fill: "own", ring: null });
  });

  it("draws other control stations in purple with their group border color", () => {
    const room = OTHER_C2_ROOMS[0];
    if (!room) throw new Error("Expected a sample control station");
    expect(foreignMarkerStyle(room)).toEqual({ fill: "foreign", ring: room.ringColor });
  });

  it("gives every foreign control station a unique border color", () => {
    const colors = OTHER_C2_ROOMS.map((r) => r.ringColor);
    expect(new Set(colors).size).toBe(colors.length);
  });

  it("labels my controlled tool as PANDA 1", () => {
    expect(MY_TOOLS.map((t) => t.name)).toContain("PANDA 1");
  });
});

describe("Control station naming", () => {
  it("names every station as one word + Control Station", () => {
    for (const name of [MY_C2_NAME, ...OTHER_C2_ROOMS.map((r) => r.name)]) {
      expect(name).toMatch(/^\S+ Control Station$/);
    }
  });
});

describe("Video sharing permission", () => {
  it("lets other control stations stream only when streaming is allowed", () => {
    expect(canOthersStreamVideo({ videoSharing: "stream" })).toBe(true);
    expect(canOthersStreamVideo({ videoSharing: "location-only" })).toBe(false);
  });
});

describe("Control station location coordinates", () => {
  it("accepts decimal degrees", () => {
    expect(validateCoordinates("32.003445", "34.911947")).toEqual({
      ok: true,
      value: { lat: 32.003445, lng: 34.911947 },
    });
  });

  it("rejects latitude outside -90..90", () => {
    const r = validateCoordinates("95", "34.9");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.lat).toBeDefined();
  });

  it("rejects longitude outside -180..180", () => {
    const r = validateCoordinates("32", "181");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.lng).toBeDefined();
  });

  it("rejects non-numeric input", () => {
    expect(validateCoordinates("abc", "").ok).toBe(false);
  });
});

describe("Control station layers", () => {
  it("shows a hidden room and hides a shown room", () => {
    expect(toggleLayer(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleLayer(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("Control station links", () => {
  it("draws one line from the station to each of its own tools", () => {
    const room = OTHER_C2_ROOMS[0];
    if (!room) throw new Error("Expected a sample control station");
    const links = stationLinks(room.position, room.tools);
    expect(links).toHaveLength(room.tools.length);
    expect(links.map(([from]) => from)).toEqual(room.tools.map(() => room.position));
    expect(links.map(([, to]) => to)).toEqual(room.tools.map((t) => t.position));
  });
});

describe("Foreign vehicle video card", () => {
  const gefen = OTHER_C2_ROOMS.find((r) => r.id === "gefen");
  const tamar = OTHER_C2_ROOMS.find((r) => r.id === "tamar");

  it("titles the card with the tool name and its control station name", () => {
    if (!gefen?.tools[0]) throw new Error("Expected Gefen sample data");
    expect(videoCardFor(gefen.tools[0], gefen).title).toBe("PANDA 2 - Gefen · Gefen Control Station");
  });

  it("shows the feed only when that station shares video", () => {
    if (!gefen?.tools[0] || !tamar?.tools[0]) throw new Error("Expected sample data");
    expect(videoCardFor(gefen.tools[0], gefen).streamAllowed).toBe(true);
    expect(videoCardFor(tamar.tools[0], tamar).streamAllowed).toBe(false);
  });
});

describe("Own vehicle video card", () => {
  it("titles my vehicle's card with its name and my station, in blue, with the feed shown", () => {
    const sim = MY_TOOLS.find((t) => t.name === "PANDA 1");
    if (!sim) throw new Error("Expected PANDA 1");
    expect(ownVideoCardFor(sim, MY_C2_NAME)).toEqual({
      toolId: sim.id,
      title: "PANDA 1 · MY Control Station",
      streamAllowed: true,
      variant: "own",
    });
  });

  it("gives other stations' vehicle cards the purple variant", () => {
    const gefen = OTHER_C2_ROOMS[0];
    if (!gefen?.tools[0]) throw new Error("Expected sample data");
    expect(videoCardFor(gefen.tools[0], gefen).variant).toBe("foreign");
  });
});

describe("tool naming", () => {
  it("numbers every PANDA tool in sequence and tags it with its station name only", () => {
    const pandas = [...MY_TOOLS, ...OTHER_C2_ROOMS.flatMap((r) => r.tools)]
      .map((t) => t.name)
      .filter((n) => n.startsWith("PANDA"));
    expect(pandas).toEqual([
      "PANDA 1",
      "PANDA 2 - Gefen",
      "PANDA 3 - Gefen",
      "PANDA 4 - Tamar",
      "PANDA 5 - Tamar",
      "PANDA 6 - Oren",
      "PANDA 7 - Oren",
      "PANDA 8 - Dekel",
    ]);
    expect([...MY_TOOLS, ...OTHER_C2_ROOMS.flatMap((r) => r.tools)].some((t) => t.name.includes("LR3"))).toBe(false);
  });
});
