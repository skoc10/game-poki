import { describe, expect, it } from "vitest";
import { YASAM_ALANLARI } from "../veri/yasamAlanlari";
import { ARENALAR, ARENA_DILIMI, ARENA_YARICAPI, MEYDANLAR, OBALAR } from "../veri/yerler";
import { ALAN_YARICAPI, Arazi, GOL, SU_SEVIYESI, yolUzakligi } from "./arazi";
import { EngelIzgarasi } from "./carpisma";
import { DEKOR_ALANLARI } from "./dekorDuzeni";
import {
  arenaEngelleri,
  arenaNoktasi,
  arenaOrnekleri,
  bekciYeri,
  evKutusu,
  evOrnekleri,
  kadroYeri,
  kapiOnu,
  obadaMi,
  obaSusleri,
  yapiAlanindaMi,
  yapiEngelleri,
  yapiOrnekleri,
} from "./yapiDuzeni";
import { yerlesimUret } from "./yerlesim";

const arazi = new Arazi();

/** Bütün yapı engellerini taşıyan ızgara. */
function engelIzgarasi(): EngelIzgarasi {
  const izgara = new EngelIzgarasi();
  const { daireler, kutular } = yapiEngelleri();
  for (const daire of daireler) izgara.ekle(daire);
  for (const kutu of kutular) izgara.kutuEkle(kutu);
  return izgara;
}

/** Yerleşimlerin kapladığı daireler: obalar ve arenalar. */
const YERLER = [
  ...OBALAR.map((oba) => ({ ad: oba.ad, x: oba.x, z: oba.z, r: oba.r })),
  ...ARENALAR.map((arena) => ({ ad: arena.ad, x: arena.x, z: arena.z, r: ARENA_YARICAPI + 1 })),
];

describe("yerleşimlerin yeri", () => {
  it("hepsi dolaşılabilen alanın içinde, kuru ve düz zemindedir", () => {
    for (const yer of YERLER) {
      expect(Math.hypot(yer.x, yer.z) + yer.r, yer.ad).toBeLessThan(ALAN_YARICAPI - 4);
      const orta = arazi.yukseklik(yer.x, yer.z);
      expect(orta, yer.ad).toBeGreaterThan(SU_SEVIYESI + 1);
      for (let i = 0; i < 12; i++) {
        const aci = (i / 12) * Math.PI * 2;
        for (const oran of [0.5, 1]) {
          const y = arazi.yukseklik(yer.x + Math.sin(aci) * yer.r * oran, yer.z + Math.cos(aci) * yer.r * oran);
          expect(Math.abs(y - orta), `${yer.ad} düz değil`).toBeLessThan(0.02);
        }
      }
    }
  });

  it("birbirine, göle, süs alanlarına ve yaşam alanlarına girmez", () => {
    for (let i = 0; i < YERLER.length; i++) {
      const yer = YERLER[i]!;
      for (const oteki of YERLER.slice(i + 1)) {
        expect(Math.hypot(yer.x - oteki.x, yer.z - oteki.z), `${yer.ad} / ${oteki.ad}`).toBeGreaterThan(yer.r + oteki.r);
      }
      expect(Math.hypot(yer.x - GOL.x, yer.z - GOL.z), yer.ad).toBeGreaterThan(yer.r + GOL.r * 1.2);
      for (const alan of DEKOR_ALANLARI) {
        expect(Math.hypot(yer.x - alan.x, yer.z - alan.z), `${yer.ad} / ${alan.ad}`).toBeGreaterThan(yer.r + alan.r);
      }
      for (const alan of YASAM_ALANLARI) {
        expect(Math.hypot(yer.x - alan.x, yer.z - alan.z), `${yer.ad} / ${alan.kimlik}`).toBeGreaterThan(yer.r + alan.r);
      }
    }
  });

  it("içlerine ağaç, kaya, çalı serpilmez", () => {
    for (const yerlesim of yerlesimUret(arazi)) {
      expect(yapiAlanindaMi(yerlesim.x, yerlesim.z), `${yerlesim.tur} ${yerlesim.x},${yerlesim.z}`).toBe(false);
    }
  });

  it("arenaların kapısına ve iki büyük obaya toprak yol çıkar", () => {
    for (const arena of ARENALAR) {
      const kapi = arenaNoktasi(arena, 0, ARENA_YARICAPI + 1.5);
      expect(yolUzakligi(kapi.x, kapi.z), arena.ad).toBeLessThan(1.5);
    }
    for (const oba of OBALAR.filter((aday) => aday.evler.length > 1)) {
      expect(yolUzakligi(oba.ocak.x, oba.ocak.z), oba.ad).toBe(0);
      // Obanın kenarında da yol vardır: yol meydanla bitmez, dışarıya uzanır.
      let enYakin = Infinity;
      for (let i = 0; i < 72; i++) {
        const aci = (i / 72) * Math.PI * 2;
        enYakin = Math.min(enYakin, yolUzakligi(oba.x + Math.sin(aci) * oba.r, oba.z + Math.cos(aci) * oba.r));
      }
      expect(enYakin, oba.ad).toBeLessThan(1);
    }
    expect(MEYDANLAR).toHaveLength(OBALAR.length + ARENALAR.length);
  });
});

describe("evler", () => {
  const evler = OBALAR.flatMap((oba) => oba.evler.map((ev) => ({ oba, ev })));

  it("her ev duvarları, kapısı, çatısı ve bacasıyla kurulur", () => {
    for (const { ev } of evler) {
      const ornekler = evOrnekleri(ev, 2);
      const say = (...modeller: string[]): number => ornekler.filter((ornek) => modeller.includes(ornek.model)).length;
      expect(say("duvarKapi", "ahsapKapi")).toBe(1);
      expect(say("duvar", "duvarKapi", "duvarPencere", "ahsapDuvar", "ahsapKapi", "ahsapPencere")).toBe(ev.en * 2 + 4);
      expect(say("catiBesik")).toBe(ev.en === 3 ? 2 : 1);
      expect(say("baca")).toBe(1);
      // Ahşap ev ahşap, taş ev taş duvarlıdır.
      expect(say(...(ev.ahsap ? ["duvar", "duvarKapi", "duvarPencere"] : ["ahsapDuvar", "ahsapKapi", "ahsapPencere"]))).toBe(0);
    }
  });

  it("duvar parçaları evin kutusunun içinde, çatı duvarların üstünde durur", () => {
    for (const { ev } of evler) {
      const kutu = evKutusu(ev);
      for (const ornek of evOrnekleri(ev, 2)) {
        if (ornek.model === "baca") continue;
        expect(Math.abs(ornek.x - kutu.x)).toBeLessThanOrEqual(kutu.yariEn + 1e-6);
        expect(Math.abs(ornek.z - kutu.z)).toBeLessThanOrEqual(kutu.yariBoy + 1e-6);
        if (ornek.model === "catiBesik") expect(ornek.y).toBeGreaterThan(2 + 2.5);
        else expect(ornek.y).toBeLessThan(2);
      }
    }
  });

  it("obanın içinde durur, birbirine değmez", () => {
    for (const { oba, ev } of evler) {
      const kutu = evKutusu(ev);
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        const kose = Math.hypot(kutu.x + sx * kutu.yariEn - oba.x, kutu.z + sz * kutu.yariBoy - oba.z);
        expect(kose, oba.ad).toBeLessThan(oba.r);
      }
      for (const { ev: oteki } of evler) {
        if (oteki === ev) continue;
        const b = evKutusu(oteki);
        const ayrik =
          Math.abs(kutu.x - b.x) > kutu.yariEn + b.yariEn + 0.8 || Math.abs(kutu.z - b.z) > kutu.yariBoy + b.yariBoy + 0.8;
        expect(ayrik, oba.ad).toBe(true);
      }
    }
  });

  it("kapının önü açıktır: eşikten köy ateşine yürünür", () => {
    const izgara = engelIzgarasi();
    for (const { oba, ev } of evler) {
      const esik = kapiOnu(ev, 0.6);
      expect(izgara.carpiyorMu(esik.x, esik.z, 0.32), oba.ad).toBe(false);
      // Kapı köy ateşine doğru bakar.
      const uzak = kapiOnu(ev, 3);
      expect(Math.hypot(uzak.x - oba.ocak.x, uzak.z - oba.ocak.z)).toBeLessThan(Math.hypot(ev.x - oba.ocak.x, ev.z - oba.ocak.z));
    }
  });

  it("ev sahibi ve süsler evlerin dışında, obanın içinde durur", () => {
    for (const oba of OBALAR) {
      const noktalar = [oba.evSahibi, ...obaSusleri(oba)];
      for (const nokta of noktalar) {
        expect(obadaMi(nokta.x, nokta.z), oba.ad).toBe(true);
        for (const ev of oba.evler) {
          const kutu = evKutusu(ev);
          const icinde = Math.abs(nokta.x - kutu.x) < kutu.yariEn + 0.2 && Math.abs(nokta.z - kutu.z) < kutu.yariBoy + 0.2;
          expect(icinde, oba.ad).toBe(false);
        }
      }
      // Ev sahibi ateşin ve kütüklerin içinde durmaz.
      for (const sus of obaSusleri(oba)) {
        if (!sus.r) continue;
        expect(Math.hypot(sus.x - oba.evSahibi.x, sus.z - oba.evSahibi.z), oba.ad).toBeGreaterThan(sus.r + 0.4);
      }
    }
  });
});

describe("arenalar", () => {
  it("çit, kapının iki parçası dışında halkayı kapatır", () => {
    for (const arena of ARENALAR) {
      const ornekler = arenaOrnekleri(arena, 3);
      expect(ornekler.filter((ornek) => ornek.model === "citParca")).toHaveLength(ARENA_DILIMI - 2);
      expect(ornekler.filter((ornek) => ornek.model === "tasDirek")).toHaveLength(5);
      expect(ornekler.filter((ornek) => ornek.model === "flamaKirmizi")).toHaveLength(2);
      expect(arenaEngelleri(arena)).toHaveLength((ARENA_DILIMI - 2) * 3 + 5);
    }
  });

  it("kapıdan girilir, başka yerden girilmez", () => {
    const izgara = engelIzgarasi();
    for (const arena of ARENALAR) {
      // Kapı yönünde, dışarıdan ortaya kadar yol açıktır.
      for (let uzaklik = ARENA_YARICAPI + 3; uzaklik >= 0; uzaklik -= 0.25) {
        const nokta = arenaNoktasi(arena, 0, uzaklik);
        expect(izgara.carpiyorMu(nokta.x, nokta.z, 0.32), `${arena.ad} kapısı ${uzaklik}`).toBe(false);
      }
      // Öbür yönlerde çit yolu keser.
      for (let dilim = 2; dilim < ARENA_DILIMI - 1; dilim++) {
        for (const kayma of [0, 0.25, 0.5, 0.75]) {
          const aci = ((dilim + kayma) / ARENA_DILIMI) * Math.PI * 2;
          let kesildi = false;
          for (let uzaklik = ARENA_YARICAPI + 2; uzaklik >= ARENA_YARICAPI - 2; uzaklik -= 0.1) {
            const nokta = arenaNoktasi(arena, aci, uzaklik);
            if (izgara.carpiyorMu(nokta.x, nokta.z, 0.3)) kesildi = true;
          }
          expect(kesildi, `${arena.ad} ${dilim}+${kayma}`).toBe(true);
        }
      }
    }
  });

  it("bekçi ve yarenler çitin içinde, birbirinden ayrı durur", () => {
    const izgara = engelIzgarasi();
    for (const arena of ARENALAR) {
      const bekci = bekciYeri(arena);
      const yerler = [bekci, ...arena.kadro.map((_, sira) => kadroYeri(arena, sira))];
      for (let i = 0; i < yerler.length; i++) {
        const yer = yerler[i]!;
        expect(Math.hypot(yer.x - arena.x, yer.z - arena.z)).toBeLessThan(ARENA_YARICAPI - 1.5);
        expect(izgara.carpiyorMu(yer.x, yer.z, 0.5), arena.ad).toBe(false);
        for (const oteki of yerler.slice(i + 1)) {
          expect(Math.hypot(yer.x - oteki.x, yer.z - oteki.z), arena.ad).toBeGreaterThan(1.6);
        }
      }
      // Bekçi kapının karşısında durur ve kapıya bakar.
      const kapi = arenaNoktasi(arena, 0, ARENA_YARICAPI);
      expect(Math.hypot(bekci.x - kapi.x, bekci.z - kapi.z)).toBeGreaterThan(ARENA_YARICAPI);
      expect(bekci.yon).toBeCloseTo(arena.kapiYonu);
    }
  });
});

describe("bütün yapılar", () => {
  it("her kopya zeminin hemen üstünde ya da çatı yüksekliğinde durur", () => {
    for (const ornek of yapiOrnekleri(arazi)) {
      const zemin = arazi.yukseklik(ornek.x, ornek.z);
      expect(ornek.y - zemin).toBeGreaterThan(-0.3);
      expect(ornek.y - zemin).toBeLessThan(3.2);
    }
  });
});
