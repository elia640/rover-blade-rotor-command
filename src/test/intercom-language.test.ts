import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useIntercom } from "@/components/intercom/useIntercom";

describe("intercom language", () => {
  it("is English only", () => {
    const { result } = renderHook(() => useIntercom());
    expect(result.current.lang).toBe("en");
    expect(result.current.dir).toBe("ltr");
    expect(result.current.roleLabel("commander")).toBe("Commander");
    expect(result.current.currentRoom?.name).toBe("Force 100");
  });

  it("ignores a request to switch to Hebrew", () => {
    const { result } = renderHook(() => useIntercom());
    result.current.setLang("he");
    expect(result.current.lang).toBe("en");
  });
});
