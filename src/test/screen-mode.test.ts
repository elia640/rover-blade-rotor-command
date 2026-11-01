import { describe, expect, it } from "vitest";
import { shouldShowScreenFrame } from "@/components/teleop/screenMode";

describe("12-inch screen frame", () => {
  it("shows the frame in the 'Open preview' tab", () => {
    expect(
      shouldShowScreenFrame({ embedded: false, raw: false, hostname: "id-preview--4d869477-7382-4f0c-9fd8-7f32977efc4b.lovable.app" }),
    ).toBe(true);
  });

  it("shows the frame inside the editor preview", () => {
    expect(shouldShowScreenFrame({ embedded: true, raw: false, hostname: "example.com" })).toBe(true);
  });

  it("renders the console itself on the published app", () => {
    expect(shouldShowScreenFrame({ embedded: false, raw: false, hostname: "my-console.lovable.app" })).toBe(false);
  });

  it("renders the console itself with ?raw, even on a preview host", () => {
    expect(
      shouldShowScreenFrame({ embedded: false, raw: true, hostname: "id-preview--4d869477-7382-4f0c-9fd8-7f32977efc4b.lovable.app" }),
    ).toBe(false);
  });
});
