import { describe, expect, it } from "vitest";
import { EngelIzgarasi, parcaKutuyuKeserMi } from "./carpisma";

describe("EngelIzgarasi", () => {
  it("engel yokken konumu değiştirmez", () => {
    const izgara = new EngelIzgarasi();
    expect(izgara.cozumle(3, -4, 0.5)).toEqual({ x: 3, z: -4 });
    expect(izgara.carpiyorMu(3, -4, 0.5)).toBe(false);
  });

  it("çakışan daireyi tam temas mesafesine iter", () => {
    const izgara = new EngelIzgarasi();
    izgara.ekle({ x: 0, z: 0, r: 1 });
    const cozum = izgara.cozumle(0.6, 0, 0.5);
    expect(cozum.x).toBeCloseTo(1.5);
    expect(cozum.z).toBeCloseTo(0);
    expect(izgara.carpiyorMu(cozum.x, cozum.z, 0.5)).toBe(false);
  });

  it("çakışmayan daireye dokunmaz", () => {
    const izgara = new EngelIzgarasi();
    izgara.ekle({ x: 0, z: 0, r: 1 });
    expect(izgara.cozumle(2, 0, 0.5)).toEqual({ x: 2, z: 0 });
  });

  it("engelin tam merkezindeki daireyi de dışarı çıkarır", () => {
    const izgara = new EngelIzgarasi();
    izgara.ekle({ x: 5, z: 5, r: 1 });
    const cozum = izgara.cozumle(5, 5, 0.5);
    expect(Math.hypot(cozum.x - 5, cozum.z - 5)).toBeCloseTo(1.5);
  });

  it("yan yana iki engelin arasına sıkışan daireyi ikisinden de kurtarır", () => {
    const izgara = new EngelIzgarasi();
    izgara.ekle({ x: -0.9, z: 0, r: 1 });
    izgara.ekle({ x: 0.9, z: 0, r: 1 });
    const cozum = izgara.cozumle(0, 0.3, 0.4);
    expect(izgara.carpiyorMu(cozum.x, cozum.z, 0.4)).toBe(false);
  });

  it("birden çok hücreye yayılan büyük engeli her yanından bulur", () => {
    const izgara = new EngelIzgarasi(8);
    izgara.ekle({ x: 0, z: 0, r: 20 });
    expect(izgara.sayi).toBe(1);
    for (const [x, z] of [
      [18, 0],
      [-18, 0],
      [0, 18],
      [0, -18],
      [13, 13],
    ] as const) {
      expect(izgara.carpiyorMu(x, z, 0.5)).toBe(true);
      const cozum = izgara.cozumle(x, z, 0.5);
      expect(Math.hypot(cozum.x, cozum.z)).toBeCloseTo(20.5);
    }
  });

  it("negatif koordinatlarda da çalışır", () => {
    const izgara = new EngelIzgarasi();
    izgara.ekle({ x: -100.2, z: -77.7, r: 0.5 });
    expect(izgara.carpiyorMu(-100, -77.5, 0.3)).toBe(true);
    expect(izgara.carpiyorMu(-90, -77.5, 0.3)).toBe(false);
  });
});

describe("EngelIzgarasi: kutu engeller", () => {
  const duvar = { x: 0, z: 0, yariEn: 3, yariBoy: 0.2 };

  it("duvara yandan giren daireyi yüzeyine iter", () => {
    const izgara = new EngelIzgarasi();
    izgara.kutuEkle(duvar);
    const cozum = izgara.cozumle(1, 0.5, 0.4);
    expect(cozum.x).toBeCloseTo(1);
    expect(cozum.z).toBeCloseTo(0.6);
    expect(izgara.carpiyorMu(cozum.x, cozum.z, 0.4)).toBe(false);
  });

  it("duvara değmeyen daireye dokunmaz", () => {
    const izgara = new EngelIzgarasi();
    izgara.kutuEkle(duvar);
    expect(izgara.cozumle(1, 0.61, 0.4)).toEqual({ x: 1, z: 0.61 });
    expect(izgara.carpiyorMu(1, 0.61, 0.4)).toBe(false);
    expect(izgara.carpiyorMu(1, 0.59, 0.4)).toBe(true);
  });

  it("köşeye çarpan daireyi köşeden uzaklaştırır", () => {
    const izgara = new EngelIzgarasi();
    izgara.kutuEkle(duvar);
    // Köşe (3, 0.2) noktasında; daire çaprazdan yaklaşıyor.
    const cozum = izgara.cozumle(3.2, 0.4, 0.4);
    expect(Math.hypot(cozum.x - 3, cozum.z - 0.2)).toBeCloseTo(0.4);
    expect(cozum.x).toBeGreaterThan(3.2);
    expect(cozum.z).toBeGreaterThan(0.4);
  });

  it("merkezi duvarın içinde kalan daireyi en yakın yüzden çıkarır", () => {
    const izgara = new EngelIzgarasi();
    izgara.kutuEkle(duvar);
    const cozum = izgara.cozumle(1, 0.05, 0.4);
    expect(cozum.x).toBeCloseTo(1);
    expect(cozum.z).toBeCloseTo(0.6);
  });

  it("birden çok hücreye yayılan uzun duvarı her yerinden bulur", () => {
    const izgara = new EngelIzgarasi(8);
    izgara.kutuEkle({ x: 0, z: 0, yariEn: 30, yariBoy: 0.2 });
    expect(izgara.sayi).toBe(1);
    for (const x of [-29, -12, 0, 17, 29]) {
      expect(izgara.carpiyorMu(x, 0.3, 0.4)).toBe(true);
    }
    expect(izgara.carpiyorMu(31, 0, 0.4)).toBe(false);
  });

  it("iki duvarın birleştiği iç köşede daireyi ikisinden de kurtarır", () => {
    const izgara = new EngelIzgarasi();
    izgara.kutuEkle({ x: 0, z: 2.2, yariEn: 2.4, yariBoy: 0.2 });
    izgara.kutuEkle({ x: 2.2, z: 0, yariEn: 0.2, yariBoy: 2.4 });
    const cozum = izgara.cozumle(1.9, 1.9, 0.4);
    expect(izgara.carpiyorMu(cozum.x, cozum.z, 0.4)).toBe(false);
    expect(cozum.x).toBeCloseTo(1.6);
    expect(cozum.z).toBeCloseTo(1.6);
  });
});

describe("EngelIzgarasi: görüş hattı", () => {
  const izgara = new EngelIzgarasi();
  izgara.kutuEkle({ x: 0, z: 0, yariEn: 3, yariBoy: 0.2 });
  izgara.ekle({ x: 10, z: 0, r: 1 });

  it("arada duvar varsa görüş kapalıdır", () => {
    expect(izgara.parcaKesiyorMu(0, -1, 0, 1)).toBe(true);
    expect(izgara.parcaKesiyorMu(-2.5, 1, 2.5, -1)).toBe(true);
  });

  it("duvarın aynı yanındaki iki nokta birbirini görür", () => {
    expect(izgara.parcaKesiyorMu(-2, 1, 2, 1)).toBe(false);
    expect(izgara.parcaKesiyorMu(0, 0.3, 0, 4)).toBe(false);
  });

  it("duvarın ucundan dolanan görüş açıktır", () => {
    expect(izgara.parcaKesiyorMu(3.5, -1, 3.5, 1)).toBe(false);
  });

  it("daire engel de görüşü keser", () => {
    expect(izgara.parcaKesiyorMu(10, -3, 10, 3)).toBe(true);
    expect(izgara.parcaKesiyorMu(8, -3, 12, 3)).toBe(true);
    expect(izgara.parcaKesiyorMu(11.2, -3, 11.2, 3)).toBe(false);
  });

  it("uzaktaki engeller görüşü etkilemez", () => {
    expect(izgara.parcaKesiyorMu(-40, 20, -30, 25)).toBe(false);
  });
});

describe("parcaKutuyuKeserMi", () => {
  const kutu = { x: 0, z: 0, yariEn: 2, yariBoy: 0.5 };

  it("kutunun içinden geçen parçayı yakalar", () => {
    expect(parcaKutuyuKeserMi(0, -3, 0, 3, kutu)).toBe(true);
    expect(parcaKutuyuKeserMi(-5, -1, 5, 1, kutu)).toBe(true);
  });

  it("kutuya ulaşmadan biten parçayı saymaz", () => {
    expect(parcaKutuyuKeserMi(0, -3, 0, -0.6, kutu)).toBe(false);
    expect(parcaKutuyuKeserMi(0, 3, 0, 0.6, kutu)).toBe(false);
  });

  it("kutunun yanından geçen parçayı saymaz", () => {
    expect(parcaKutuyuKeserMi(2.5, -3, 2.5, 3, kutu)).toBe(false);
    expect(parcaKutuyuKeserMi(-5, 1, 5, 1, kutu)).toBe(false);
    // Köşenin dışından çapraz geçiş
    expect(parcaKutuyuKeserMi(1.5, 2, 3.5, 0, kutu)).toBe(false);
  });

  it("bir ucu kutunun içinde olan parçayı yakalar", () => {
    expect(parcaKutuyuKeserMi(0, 0, 7, 7, kutu)).toBe(true);
    expect(parcaKutuyuKeserMi(7, 7, 1, 0.2, kutu)).toBe(true);
  });

  it("tek noktaya inen parçada noktanın içeride olup olmadığına bakar", () => {
    expect(parcaKutuyuKeserMi(1, 0.2, 1, 0.2, kutu)).toBe(true);
    expect(parcaKutuyuKeserMi(3, 0.2, 3, 0.2, kutu)).toBe(false);
  });
});
