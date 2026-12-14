import { describe, expect, it } from "vitest";

import { assertNotIdentityTargeted } from "../src/utils/content-policy.js";

describe("assertNotIdentityTargeted", () => {
  it("allows object-targeted prompts", () => {
    expect(() => assertNotIdentityTargeted("the red car")).not.toThrow();
    expect(() => assertNotIdentityTargeted("all phone screens")).not.toThrow();
  });

  it("rejects prompts targeting a person's face or identity", () => {
    expect(() => assertNotIdentityTargeted("the person's face")).toThrow(/blur_faces/);
    expect(() => assertNotIdentityTargeted("every face in the crowd")).toThrow(/blur_faces/);
    expect(() => assertNotIdentityTargeted("the woman on the left")).toThrow(/blur_faces/);
  });
});
