import { describe, expect, it } from "vitest";
import { ZamanAkisi } from "./zamanAkisi";

const ilerlet = (akis: ZamanAkisi, sure: number): void => {
  for (let t = 0; t < sure; t += 1 / 60) akis.guncelle(1 / 60);
};

describe("zaman akışı", () => {
  it("olağan hızda başlar", () => {
    const akis = new ZamanAkisi();
    ilerlet(akis, 1);
    expect(akis.olcek).toBe(1);
    expect(akis.yavas).toBe(false);
  });

  it("ağır çekimde hızla yavaşlar, süre bitince olağan hıza döner", () => {
    const akis = new ZamanAkisi();
    akis.agirCekim(0.2, 0.5);
    ilerlet(akis, 0.15);
    expect(akis.olcek).toBeLessThan(0.25);
    expect(akis.yavas).toBe(true);
    ilerlet(akis, 0.45);
    expect(akis.yavas).toBe(false);
    expect(akis.olcek).toBeGreaterThan(0.2);
    ilerlet(akis, 1.5);
    expect(akis.olcek).toBe(1);
  });

  it("sürmekte olan daha ağır çekimi hafif olanla bozmaz, süreyi uzatır", () => {
    const akis = new ZamanAkisi();
    akis.agirCekim(0.15, 0.2);
    akis.agirCekim(0.5, 0.6);
    ilerlet(akis, 0.4);
    expect(akis.olcek).toBeLessThan(0.2);
    expect(akis.yavas).toBe(true);
  });

  it("hiçbir zaman sıfıra ya da olağanın üstüne çıkmaz", () => {
    const akis = new ZamanAkisi();
    akis.agirCekim(0.1, 0.3);
    for (let i = 0; i < 200; i++) {
      akis.guncelle(1 / 30);
      expect(akis.olcek).toBeGreaterThan(0.05);
      expect(akis.olcek).toBeLessThanOrEqual(1);
    }
  });

  it("donma akışı neredeyse durdurur, bitince eski hızına hemen döner", () => {
    const zaman = new ZamanAkisi();
    zaman.don(0.06);
    zaman.guncelle(0.016);
    expect(zaman.olcek).toBeLessThan(0.1);
    expect(zaman.olcek).toBeGreaterThan(0);
    for (let i = 0; i < 4; i++) zaman.guncelle(0.016);
    expect(zaman.olcek).toBeGreaterThan(0.95);
  });
});
