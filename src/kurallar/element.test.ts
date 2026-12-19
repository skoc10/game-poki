import { describe, expect, it } from "vitest";
import { ELEMENT_CARKI, type ElementKimligi } from "../veri/elementler";
import { GUCLU_CARPANI, ZAYIF_CARPANI, elementCarpani, elementIliskisi } from "./element";

/** Tasarım planındaki tablo: her elementin güçlü olduğu iki element. */
const GUCLU_OLDUGU: Record<ElementKimligi, [ElementKimligi, ElementKimligi]> = {
  kor: ["ayaz", "filiz"],
  ayaz: ["filiz", "firtina"],
  filiz: ["firtina", "dalga"],
  firtina: ["dalga", "kaya"],
  dalga: ["kaya", "kor"],
  kaya: ["kor", "ayaz"],
};

describe("element çarkı", () => {
  it("plandaki üstünlük tablosuyla birebir aynıdır", () => {
    for (const saldiran of ELEMENT_CARKI) {
      for (const savunan of ELEMENT_CARKI) {
        const beklenen = GUCLU_OLDUGU[saldiran].includes(savunan)
          ? "guclu"
          : GUCLU_OLDUGU[savunan].includes(saldiran)
            ? "zayif"
            : "notr";
        expect(elementIliskisi(saldiran, savunan), `${saldiran} -> ${savunan}`).toBe(beklenen);
      }
    }
  });

  it("her element tam iki elemente güçlü, iki elemente zayıftır", () => {
    for (const element of ELEMENT_CARKI) {
      const iliskiler = ELEMENT_CARKI.map((diger) => elementIliskisi(element, diger));
      expect(iliskiler.filter((i) => i === "guclu")).toHaveLength(2);
      expect(iliskiler.filter((i) => i === "zayif")).toHaveLength(2);
      expect(elementIliskisi(element, element)).toBe("notr");
    }
  });

  it("üstünlük karşılıklıdır: biri güçlüyse öbürü zayıftır", () => {
    for (const a of ELEMENT_CARKI) {
      for (const b of ELEMENT_CARKI) {
        if (elementIliskisi(a, b) === "guclu") expect(elementIliskisi(b, a)).toBe("zayif");
      }
    }
  });

  it("çarpanlar plandaki değerlerdir", () => {
    expect(elementCarpani("dalga", "kor")).toBe(GUCLU_CARPANI);
    expect(elementCarpani("kor", "dalga")).toBe(ZAYIF_CARPANI);
    expect(elementCarpani("kor", "firtina")).toBe(1);
    expect(GUCLU_CARPANI).toBe(1.5);
    expect(ZAYIF_CARPANI).toBe(0.67);
  });
});
