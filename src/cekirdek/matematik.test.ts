import { describe, expect, it } from "vitest";
import { aciFarki, kistir, parcayaUzaklik, yumusakAdim, yumusatma } from "./matematik";
import { gurultu2B, katmanliGurultu, rastgeleUret } from "./rastgele";

describe("matematik", () => {
  it("kistir değeri aralıkta tutar", () => {
    expect(kistir(5, 0, 3)).toBe(3);
    expect(kistir(-2, 0, 3)).toBe(0);
    expect(kistir(1.5, 0, 3)).toBe(1.5);
  });

  it("yumusakAdim uçlarda 0 ve 1, ortada 0.5 verir", () => {
    expect(yumusakAdim(10, 20, 5)).toBe(0);
    expect(yumusakAdim(10, 20, 25)).toBe(1);
    expect(yumusakAdim(10, 20, 15)).toBeCloseTo(0.5);
  });

  it("aciFarki en kısa yolu seçer", () => {
    expect(aciFarki(0.1, -0.1)).toBeCloseTo(0.2);
    // 350 dereceden 10 dereceye gitmek 20 derece ileri dönmektir, 340 geri değil.
    const derece = Math.PI / 180;
    expect(aciFarki(10 * derece, 350 * derece)).toBeCloseTo(20 * derece);
    expect(aciFarki(350 * derece, 10 * derece)).toBeCloseTo(-20 * derece);
    expect(Math.abs(aciFarki(100, -100))).toBeLessThanOrEqual(Math.PI);
  });

  it("yumusatma 0 ile 1 arasındadır ve süreyle büyür", () => {
    expect(yumusatma(10, 0)).toBe(0);
    expect(yumusatma(10, 0.016)).toBeGreaterThan(0);
    expect(yumusatma(10, 0.016)).toBeLessThan(yumusatma(10, 0.033));
    expect(yumusatma(10, 100)).toBeCloseTo(1);
  });

  it("parcayaUzaklik parçanın ucunu aşan noktalarda uca olan uzaklığı verir", () => {
    expect(parcayaUzaklik(5, 3, 0, 0, 10, 0)).toBeCloseTo(3);
    expect(parcayaUzaklik(13, 4, 0, 0, 10, 0)).toBeCloseTo(5);
    expect(parcayaUzaklik(3, 4, 0, 0, 0, 0)).toBeCloseTo(5);
  });
});

describe("rastgele", () => {
  it("aynı tohum aynı diziyi üretir", () => {
    const a = rastgeleUret(42);
    const b = rastgeleUret(42);
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });

  it("farklı tohum farklı dizi üretir", () => {
    const a = rastgeleUret(1);
    const b = rastgeleUret(2);
    const ayni = Array.from({ length: 10 }, () => a() === b()).filter(Boolean).length;
    expect(ayni).toBeLessThan(3);
  });

  it("üretilen sayılar 0 ile 1 arasında ve dengeli dağılır", () => {
    const rastgele = rastgeleUret(7);
    let toplam = 0;
    for (let i = 0; i < 5000; i++) {
      const deger = rastgele();
      expect(deger).toBeGreaterThanOrEqual(0);
      expect(deger).toBeLessThan(1);
      toplam += deger;
    }
    expect(toplam / 5000).toBeCloseTo(0.5, 1);
  });

  it("gürültü 0 ile 1 arasında, sürekli ve tekrarlanabilirdir", () => {
    for (let i = 0; i < 200; i++) {
      const x = i * 0.37 - 30;
      const z = i * 0.53 - 40;
      const deger = katmanliGurultu(x, z, 5, 4);
      expect(deger).toBeGreaterThanOrEqual(0);
      expect(deger).toBeLessThanOrEqual(1);
      expect(katmanliGurultu(x, z, 5, 4)).toBe(deger);
      // Çok yakın iki noktada değer sıçramaz.
      expect(Math.abs(gurultu2B(x + 0.001, z, 5) - gurultu2B(x, z, 5))).toBeLessThan(0.01);
    }
  });
});
