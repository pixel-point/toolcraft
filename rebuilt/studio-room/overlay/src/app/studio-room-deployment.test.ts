import { describe, expect, it } from "vitest";
import { appIdentity } from "./app-identity";
import { appSchema } from "./app-schema";

describe("Studio Room gallery deployment", () => {
  it("keeps settings transfer without Apply or artifact export actions", () => {
    const controls = appSchema.panels.controls?.sections.flatMap(
      (section) => Object.values(section.controls),
    ) ?? [];
    expect(controls.some((control) => control.type === "settingsTransfer")).toBe(true);
    expect(controls.filter((control) => control.type === "panelActions")).toEqual([]);
    expect(appSchema.settingsTransfer.enabled).toBe(true);
    // The identity is generated with the app and is not a product decision.
    expect(appSchema.identity).toEqual(appIdentity);
  });
});
