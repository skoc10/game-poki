import { describe, expect, it } from "vitest";
import { AZAMI_OLASILIK, YIRTICI_ESIGI, kristaliKirarMi, yakalamaOlasiligi } from "./yakalama";

const taban = { canOrani: 0.5, seviye: 3, yoldasSeviyesi: 5, mizac: "uysal" } as const;

describe("yakalama", () => {
  it("can azaldıkça tutma olasılığı artar", () => {
    const dolu = yakalamaOlasiligi({ ...taban, canOrani: 1 });
    const yari = yakalamaOlasiligi({ ...taban, canOrani: 0.5 });
    const az = yakalamaOlasiligi({ ...taban, canOrani: 0.1 });
    expect(dolu).toBeLessThan(0.1);
    expect(yari).toBeGreaterThan(dolu);
    expect(az).toBeGreaterThan(yari);
    expect(az).toBeGreaterThan(0.8);
  });

  it("olasılık 0 ile azami arasında kalır", () => {
    for (const canOrani of [-1, 0, 0.3, 1, 5]) {
      const olasilik = yakalamaOlasiligi({ ...taban, canOrani });
      expect(olasilik).toBeGreaterThanOrEqual(0);
      expect(olasilik).toBeLessThanOrEqual(AZAMI_OLASILIK);
    }
  });

  it("yoldaştan yüksek seviyeli yaren daha zor tutulur", () => {
    const denk = yakalamaOlasiligi({ ...taban, seviye: 5 });
    const yuksek = yakalamaOlasiligi({ ...taban, seviye: 8 });
    const cokYuksek = yakalamaOlasiligi({ ...taban, seviye: 30 });
    expect(yuksek).toBeLessThan(denk);
    expect(cokYuksek).toBeGreaterThan(0);
    expect(yakalamaOlasiligi({ ...taban, seviye: 2 })).toBe(denk);
  });

  it("uysal yaren inatçıdan kolay tutulur", () => {
    expect(yakalamaOlasiligi({ ...taban, mizac: "uysal" })).toBeGreaterThan(
      yakalamaOlasiligi({ ...taban, mizac: "inatci" }),
    );
  });

  it("yırtıcı, canı eşiğin üstündeyken kristali her zaman kırar", () => {
    expect(kristaliKirarMi("yirtici", YIRTICI_ESIGI + 0.01)).toBe(true);
    expect(kristaliKirarMi("yirtici", YIRTICI_ESIGI)).toBe(false);
    expect(kristaliKirarMi("uysal", 1)).toBe(false);
    expect(yakalamaOlasiligi({ ...taban, mizac: "yirtici", canOrani: 0.8 })).toBe(0);
    expect(yakalamaOlasiligi({ ...taban, mizac: "yirtici", canOrani: 0.2 })).toBeGreaterThan(0.4);
  });
});
