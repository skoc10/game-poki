import { NullEngine, Scene, FreeCamera, Vector3 } from "@babylonjs/core";
import { describe, expect, it, vi } from "vitest";

// Görüntü ve ses gerekmez: efektler susturulur, dövüşün kuralları gerçek kodla oynar.
vi.mock("./efektler", async (asil) => {
  const gercek = await asil<typeof import("./efektler")>();
  return Object.fromEntries(Object.keys(gercek).map((ad) => [ad, ad === "izBirak" ? () => ({ stop() {} }) : () => () => {}]));
});
vi.mock("./elementEfektleri", async (asil) => {
  const gercek = await asil<typeof import("./elementEfektleri")>();
  return Object.fromEntries(
    Object.entries(gercek).map(([ad, deger]) => [ad, typeof deger === "function" ? () => {} : deger]),
  );
});
vi.mock("./buyukGucler", () => ({ agirGucAt: () => null }));

import { EngelIzgarasi } from "../dunya/carpisma";
import type { Dunya } from "../dunya/dunya";
import { bireyOlustur, type YarenBireyi } from "../kurallar/birey";
import { hasarHizi, kazanmaOlasiligi } from "../kurallar/karsilastirma";
import { Yaren } from "../varliklar/yaren";
import { YAREN_TURLERI, type YarenKimligi } from "../veri/yarenler";
import { rastgeleUret } from "../cekirdek/rastgele";
import { Dovus } from "./dovus";
import { GucMermisi } from "./gucMermisi";

vi.spyOn(GucMermisi.prototype as unknown as { elementIzi: () => void }, "elementIzi").mockImplementation(() => {});

const sahne = new Scene(new NullEngine());
new FreeCamera("kamera", new Vector3(0, 5, -5), sahne);
const dunya = {
  arazi: { yukseklik: () => 3, egim: () => 0, suDerinligi: () => 0 },
  engeller: new EngelIzgarasi(),
  golgeler: undefined,
} as unknown as Dunya;

/** İki yareni gerçek dövüş koduyla dövüştürür; bizimkinin güçleri hazır oldukça kullanılır. */
function dovustur(bizim: YarenBireyi, rakip: YarenBireyi, tohum: number): { kazandik: boolean; sure: number } {
  const rastgele = rastgeleUret(tohum);
  const kur = (birey: YarenBireyi, z: number): Yaren => {
    const yaren = new Yaren(sahne, dunya, YAREN_TURLERI[birey.tur], 0, z, 0, 0, { birey });
    if (yaren.tur.alfa) yaren.donustur(true);
    return yaren;
  };
  const a = kur(bizim, -4);
  const b = kur(rakip, 4);
  const dovus = new Dovus(sahne, dunya, [a], b, rastgele);
  const dt = 1 / 30;
  let sure = 0;
  let komut = 0;
  while (!dovus.bitti && sure < 240) {
    sure += dt;
    komut -= dt;
    if (komut <= 0) {
      // Oyuncu en ağır hazır gücünü seçer, yarım saniyede bir bakar.
      komut = 0.5;
      for (let sira = a.gucler.length - 1; sira >= 0; sira--) if (dovus.gucAt(sira) === "atildi") break;
    }
    dovus.guncelle(dt);
    a.guncelle(dt, a);
    b.guncelle(dt, b);
    dovus.olaylar.length = 0;
    dovus.anlar.length = 0;
  }
  a.kaldir();
  b.kaldir();
  return { kazandik: dovus.kazandik === true, sure };
}

const TURLER = Object.keys(YAREN_TURLERI) as YarenKimligi[];

describe("dövüş benzetimi", () => {
  it("danışmanın kazanma tahmini gerçek dövüşlerin sonucuyla uyuşur", { timeout: 60000 }, () => {
    const rastgele = rastgeleUret(77);
    const sec = <T>(liste: readonly T[]): T => liste[Math.floor(rastgele() * liste.length)]!;
    let dogru = 0;
    let kesin = 0;
    let kareHata = 0;
    let adet = 0;
    while (adet < 260) {
      const seviye = 4 + Math.floor(rastgele() * 14);
      const bizim = bireyOlustur(1, sec(TURLER), seviye);
      const rakip = bireyOlustur(0, sec(TURLER), Math.max(2, seviye + Math.floor(rastgele() * 9) - 4));
      const tahmin = kazanmaOlasiligi([bizim], rakip);
      // Sonucu baştan belli eşleşmeler ölçüye bir şey katmaz.
      if (tahmin <= 0.02 || tahmin >= 0.98) continue;
      const { kazandik } = dovustur(bizim, rakip, 1000 + adet);
      adet++;
      kareHata += (tahmin - (kazandik ? 1 : 0)) ** 2;
      if (Math.abs(tahmin - 0.5) < 0.15) continue;
      kesin++;
      if (tahmin > 0.5 === kazandik) dogru++;
    }
    expect(dogru / kesin).toBeGreaterThan(0.82);
    expect(kareHata / adet).toBeLessThan(0.17);
  });

  it("dövüşler ne bir anda biter ne de uzayıp gider", () => {
    const { sure } = dovustur(bireyOlustur(1, "korpul", 6), bireyOlustur(0, "pitrak", 6), 5);
    expect(sure).toBeGreaterThan(5);
    expect(sure).toBeLessThan(70);
    expect(hasarHizi(bireyOlustur(1, "korpul", 6), bireyOlustur(0, "pitrak", 6))).toBeGreaterThan(0);
  });
});
