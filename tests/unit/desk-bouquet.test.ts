import { describe, expect, it } from "vitest";
import { BOUQUET_DIMENSIONS, buildBouquet } from "@/components/studio3d/DeskFlowerBouquet3D";

describe("3D desk bouquet geometry", () => {
  it("builds mergeable daisy, sunflower, greenery, and filler meshes", () => {
    const bouquet = buildBouquet();
    const entries = Object.entries(bouquet);
    expect(entries).toHaveLength(9);

    for (const [, geometry] of entries) {
      expect(geometry.getAttribute("position").count).toBeGreaterThan(0);
      expect(geometry.getAttribute("normal")).toBeDefined();
      expect(geometry.getAttribute("uv")).toBeDefined();
    }

    // Petals and centers are separate merges, so both must be valid buffers.
    expect(bouquet.daisyPetals.getAttribute("position").count).toBeGreaterThan(
      bouquet.daisyCenters.getAttribute("position").count
    );

    entries.forEach(([, geometry]) => geometry.dispose());
  });

  it("keeps the sunflowers clearly larger than the daisies", () => {
    const daisyHeadRadius = BOUQUET_DIMENSIONS.daisyPetal * BOUQUET_DIMENSIONS.daisyMaxScale;
    const sunflowerHeadRadius =
      BOUQUET_DIMENSIONS.sunflowerPetal * BOUQUET_DIMENSIONS.sunflowerMinScale;
    expect(sunflowerHeadRadius).toBeGreaterThan(daisyHeadRadius * 1.5);
  });

  it("is deterministic across rebuilds", () => {
    const first = buildBouquet();
    const second = buildBouquet();
    const firstPositions = Array.from(
      first.daisyPetals.getAttribute("position").array as Float32Array
    );
    const secondPositions = Array.from(
      second.daisyPetals.getAttribute("position").array as Float32Array
    );
    expect(secondPositions).toEqual(firstPositions);
    Object.values(first).forEach((geometry) => geometry.dispose());
    Object.values(second).forEach((geometry) => geometry.dispose());
  });
});
