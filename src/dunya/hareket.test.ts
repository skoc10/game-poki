import { describe, expect, it } from "vitest";
import { ALAN_YARICAPI, Arazi, GOL } from "./arazi";
import { EngelIzgarasi } from "./carpisma";
import { YAYA_SINIRI, gecilebilir, hareketCozumle } from "./hareket";

const arazi = new Arazi();
const R = 0.32;

/** Bir varlığı sabit adımlarla bir yöne yürütür ve durduğu yeri döndürür. */
function yurut(
  engeller: EngelIzgarasi,
  x: number,
  z: number,
  yonX: number,
  yonZ: number,
  adimSayisi: number,
  adim = 0.1,
): { x: number; z: number } {
  let konum = { x, z };
  for (let i = 0; i < adimSayisi; i++) {
    konum = hareketCozumle(arazi, engeller, konum.x, konum.z, konum.x + yonX * adim, konum.z + yonZ * adim, R);
  }
  return konum;
}

describe("hareket", () => {
  it("düz ve boş arazide hedefe varır", () => {
    const varilan = hareketCozumle(arazi, new EngelIzgarasi(), 0, 0, 0.1, 0.05, R);
    expect(varilan.x).toBeCloseTo(0.1);
    expect(varilan.z).toBeCloseTo(0.05);
  });

  it("derin suya girmez", () => {
    // Gölün batı kıyısından ortasına doğru yürü.
    const baslangicX = GOL.x - GOL.r * 1.4;
    const varilan = yurut(new EngelIzgarasi(), baslangicX, GOL.z, 1, 0, 600);
    expect(varilan.x).toBeGreaterThan(baslangicX + 1);
    expect(varilan.x).toBeLessThan(GOL.x);
    expect(arazi.suDerinligi(varilan.x, varilan.z)).toBeLessThanOrEqual(YAYA_SINIRI.azamiSuDerinligi + 1e-6);
  });

  it("derin suda kalan varlık sığa doğru çıkabilir, daha derine gidemez", () => {
    const sinir = YAYA_SINIRI;
    expect(arazi.suDerinligi(GOL.x - 4, GOL.z)).toBeGreaterThan(sinir.azamiSuDerinligi);
    // Gölün ortasına doğru: daha derin.
    expect(gecilebilir(arazi, GOL.x - 4, GOL.z, GOL.x - 3.9, GOL.z, sinir)).toBe(false);
    // Kıyıya doğru: daha sığ.
    expect(gecilebilir(arazi, GOL.x - 10, GOL.z, GOL.x - 10.1, GOL.z, sinir)).toBe(true);
  });

  it("alanın dışına çıkmaz", () => {
    for (const [yonX, yonZ] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0.7, -0.7],
    ] as const) {
      const varilan = yurut(new EngelIzgarasi(), yonX * 95, yonZ * 95, yonX, yonZ, 400);
      expect(Math.hypot(varilan.x, varilan.z)).toBeLessThanOrEqual(ALAN_YARICAPI + 1e-6);
    }
  });

  it("alanın dışında kalan varlık içeri dönebilir", () => {
    const disarida = ALAN_YARICAPI + 2;
    expect(gecilebilir(arazi, disarida, 0, disarida + 0.1, 0, YAYA_SINIRI)).toBe(false);
    expect(gecilebilir(arazi, disarida, 0, disarida - 0.1, 0, { ...YAYA_SINIRI, azamiTirmanma: 99 })).toBe(true);
  });

  it("fazla dik yamaca tırmanmaz", () => {
    // Göl çukurunun yamacında yokuş yukarı adım, sıkı bir sınırla reddedilir.
    const x = GOL.x - GOL.r * 0.8;
    const sikiSinir = { azamiSuDerinligi: 99, azamiTirmanma: 0.1 };
    expect(gecilebilir(arazi, x, GOL.z, x - 0.1, GOL.z, sikiSinir)).toBe(false);
    // Aynı adım yokuş aşağı serbesttir.
    expect(gecilebilir(arazi, x - 0.1, GOL.z, x, GOL.z, sikiSinir)).toBe(true);
  });

  it("engelin içinden geçmez, kenarından kayarak ilerler", () => {
    const engeller = new EngelIzgarasi();
    engeller.ekle({ x: 3, z: 0.15, r: 0.5 });
    const varilan = yurut(engeller, 0, 0, 1, 0, 80);
    // Engelin ötesine geçmiş olmalı ve hiçbir adımda içine girmemeli.
    expect(varilan.x).toBeGreaterThan(4);
    expect(engeller.carpiyorMu(varilan.x, varilan.z, R)).toBe(false);

    let konum = { x: 0, z: 0 };
    for (let i = 0; i < 80; i++) {
      konum = hareketCozumle(arazi, engeller, konum.x, konum.z, konum.x + 0.1, konum.z, R);
      expect(engeller.carpiyorMu(konum.x, konum.z, R)).toBe(false);
    }
  });
});
