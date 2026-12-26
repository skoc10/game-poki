import { describe, expect, it } from "vitest";
import { yanindaYurur, yoldasYeri, type YoldasYani } from "./yoldasYeri";

const yuruyen = { x: 0, z: 0, yon: 0, hiz: 4 };
const duran = { ...yuruyen, hiz: 0 };

describe("iri yoldaşın yeri", () => {
  it("yalnızca iri yarenler yanda yürür", () => {
    expect(yanindaYurur(0.5, 0.3)).toBe(false);
    expect(yanindaYurur(3.4, 1.4)).toBe(true);
  });

  it("eğitmenin yanındadır, kameranın önünü kesmez", () => {
    const durum: YoldasYani = { yon: 0, yan: 1 };
    const yer = yoldasYeri(durum, yuruyen, 0, { x: 2, z: -2, yaricap: 1.2 });
    expect(yer.x).toBeCloseTo(2.4);
    expect(yer.z).toBeGreaterThan(0);
  });

  it("yakın olduğu yanı seçer, arada kararsız kalmaz", () => {
    const durum: YoldasYani = { yon: 0, yan: 1 };
    expect(yoldasYeri(durum, yuruyen, 0, { x: -3, z: 0, yaricap: 1 }).x).toBeLessThan(0);
    yoldasYeri(durum, yuruyen, 0, { x: 0.1, z: 0, yaricap: 1 });
    expect(durum.yan).toBe(-1);
  });

  it("eğitmen dururken kamera dönse de yerinde kalır; ancak arada kalınca çekilir", () => {
    const durum: YoldasYani = { yon: 0, yan: 1 };
    const yaren = { x: 2.2, z: 0, yaricap: 1 };
    yoldasYeri(durum, duran, 0.4, yaren);
    expect(durum.yon).toBe(0);
    // Kamera yarenin arkasına geçti: bakış -X yönünde.
    yoldasYeri(durum, duran, -Math.PI / 2, yaren);
    expect(durum.yon).toBeCloseTo(-Math.PI / 2);
  });
});
