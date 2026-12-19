import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { glbCoz } from "../cekirdek/glb";
import { dokuOrnekleyici, modelKur, type RenkSorusu } from "../cekirdek/modelVerisi";
import {
  BITKI_MODELLERI,
  KASABA_DOKUSU,
  MODEL_KIMLIKLERI,
  MODELLER,
  bitkiModeli,
  kasabaRenginiUyarla,
  renkSeciciOlustur,
} from "./modeller";

const buDosya = new URL(import.meta.url);
const MODEL_KLASORU = new URL("../../public/modeller/", buDosya);

function dosyaOku(yol: string): ArrayBuffer {
  const baytlar = readFileSync(new URL(yol, MODEL_KLASORU));
  const kopya = new Uint8Array(baytlar.byteLength);
  kopya.set(baytlar);
  return kopya.buffer;
}

const GRI_DOKU = (): [number, number, number] => [0.5, 0.5, 0.5];

function soru(ekler: Partial<RenkSorusu>): RenkSorusu {
  return { malzeme: "", malzemeRengi: [1, 1, 1], dokulu: false, u: 0, v: 0, yOrani: 0.5, ...ekler };
}

describe("model kataloğu", () => {
  it("her modelin dosyası okunur, kurulur ve yere oturur", () => {
    for (const kimlik of MODEL_KIMLIKLERI) {
      const tanim = MODELLER[kimlik];
      const model = modelKur(glbCoz(dosyaOku(tanim.dosya)), tanim.olcek, renkSeciciOlustur(tanim, GRI_DOKU));
      const boyut = [0, 1, 2].map((eksen) => model.enCok[eksen]! - model.enAz[eksen]!);

      expect(model.ucgenSayisi, kimlik).toBeGreaterThan(0);
      expect(model.enAz[1], kimlik).toBeCloseTo(0, 5);
      // Metreye çevrilmiş boyutlar akla yatkın: ne toz tanesi ne dağ.
      expect(Math.max(...boyut), kimlik).toBeGreaterThan(0.2);
      expect(Math.max(...boyut), kimlik).toBeLessThan(9);
      expect(model.konumlar.every(Number.isFinite), kimlik).toBe(true);
      expect(model.normaller.every(Number.isFinite), kimlik).toBe(true);
      expect(
        model.renkler.every((bilesen) => bilesen >= 0 && bilesen <= 1.2),
        kimlik,
      ).toBe(true);
    }
  });

  it("klasördeki her model dosyası katalogda, katalogdaki her dosya klasörde", () => {
    const klasordekiler = ["doga", "kasaba"].flatMap((paket) =>
      readdirSync(new URL(`${paket}/`, MODEL_KLASORU))
        .filter((ad) => ad.endsWith(".glb"))
        .map((ad) => `${paket}/${ad}`),
    );
    const katalogdakiler = MODEL_KIMLIKLERI.map((kimlik) => MODELLER[kimlik].dosya);
    expect(new Set(katalogdakiler).size).toBe(katalogdakiler.length);
    expect(klasordekiler.sort()).toEqual([...katalogdakiler].sort());
  });

  it("kasaba modellerinin renk dokusu yerinde", () => {
    const baytlar = new Uint8Array(dosyaOku(KASABA_DOKUSU));
    // PNG imzası
    expect(Array.from(baytlar.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("serpilen her türün en az bir modeli var ve çeşit sayısı hepsine ulaşır", () => {
    for (const [tur, modeller] of Object.entries(BITKI_MODELLERI) as Array<[keyof typeof BITKI_MODELLERI, readonly string[]]>) {
      expect(modeller.length, tur).toBeGreaterThan(0);
      expect(bitkiModeli(tur, 0)).toBe(modeller[0]);
      expect(bitkiModeli(tur, 0.9999)).toBe(modeller[modeller.length - 1]);
      // Sınırın dışına taşan sayılar da geçerli bir model verir.
      expect(bitkiModeli(tur, 1)).toBe(modeller[modeller.length - 1]);
      expect(bitkiModeli(tur, -0.2)).toBe(modeller[0]);
    }
  });

  it("çiçek modelleri renk renk, her renkten üç biçim olarak sıralı", () => {
    const renkler = BITKI_MODELLERI.cicek.map((kimlik) => kimlik.replace(/[ABC]$/, ""));
    expect(renkler).toEqual([
      "cicekKirmizi",
      "cicekKirmizi",
      "cicekKirmizi",
      "cicekSari",
      "cicekSari",
      "cicekSari",
      "cicekMor",
      "cicekMor",
      "cicekMor",
    ]);
  });
});

describe("renk seçimi", () => {
  const agac = MODELLER.meseA;

  it("malzeme adını oyunun paletindeki renge çevirir", () => {
    const sec = renkSeciciOlustur(agac, null);
    const govde = sec(soru({ malzeme: "woodBark", malzemeRengi: [0.886, 0.514, 0.341] }));
    // Paketin turuncu kabuğu yerine kahverengi.
    expect(govde[0]).toBeLessThan(0.6);
    expect(govde[0]).toBeGreaterThan(govde[1]);
    expect(govde[1]).toBeGreaterThan(govde[2]);
  });

  it("yaprakları tepeye doğru aydınlatır", () => {
    const sec = renkSeciciOlustur(agac, null);
    const alt = sec(soru({ malzeme: "leafsGreen", yOrani: 0 }));
    const ust = sec(soru({ malzeme: "leafsGreen", yOrani: 1 }));
    expect(ust[1]).toBeGreaterThan(alt[1]);
    // Yeşil baskın kalır.
    expect(alt[1]).toBeGreaterThan(alt[0]);
    expect(alt[1]).toBeGreaterThan(alt[2]);
  });

  it("tanımadığı malzemeyi sessizce boyamaz", () => {
    const sec = renkSeciciOlustur(agac, null);
    expect(() => sec(soru({ malzeme: "bilinmeyen" }))).toThrow(/rengi tanımlı değil/);
  });

  it("dokulu parçanın rengini dokudan alır, doku yoksa hata verir", () => {
    // 2×1 piksellik doku: solda kırmızı, sağda mavi.
    const doku = dokuOrnekleyici([255, 0, 0, 255, 0, 0, 255, 255], 2, 1);
    const sec = renkSeciciOlustur(MODELLER.tezgahKirmizi, doku);
    expect(sec(soru({ malzeme: "colormap", dokulu: true, u: 0.25, v: 0.5 }))).toEqual([1, 0, 0]);
    expect(sec(soru({ malzeme: "colormap", dokulu: true, u: 0.75, v: 0.5 }))).toEqual([0, 0, 1]);
    // Dokunun dışına taşan koordinat başa sarar.
    expect(sec(soru({ malzeme: "colormap", dokulu: true, u: 1.25, v: -0.5 }))).toEqual([1, 0, 0]);
    expect(() => renkSeciciOlustur(MODELLER.tezgahKirmizi, null)(soru({ dokulu: true }))).toThrow(/doku/);
  });

  it("boyutu piksel sayısına uymayan dokuyu reddeder", () => {
    expect(() => dokuOrnekleyici([255, 0, 0, 255], 2, 2)).toThrow(/boyutu/);
  });
});

describe("kasabaRenginiUyarla", () => {
  it("nane yeşilini orman yeşiline çevirir", () => {
    const [r, g, b] = kasabaRenginiUyarla([0.24, 0.6, 0.43]);
    expect(g).toBeGreaterThan(r * 1.8);
    expect(g).toBeGreaterThan(b * 1.8);
    expect(g).toBeLessThan(0.55);
  });

  it("somon rengi ahşabı kahverengiye çevirir", () => {
    const [r, g, b] = kasabaRenginiUyarla([0.8, 0.45, 0.32]);
    expect(r).toBeLessThan(0.62);
    expect(r).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(b);
  });

  it("mavimsi taşı yansız griye yaklaştırır", () => {
    const [r, g, b] = kasabaRenginiUyarla([0.64, 0.66, 0.8]);
    expect(b - r).toBeLessThan(0.06);
    expect(b).toBeGreaterThanOrEqual(g);
  });

  it("tente renklerine ve açık kumaşa dokunmaz", () => {
    expect(kasabaRenginiUyarla([0.8, 0.32, 0.38])).toEqual([0.8, 0.32, 0.38]);
    expect(kasabaRenginiUyarla([0.32, 0.8, 0.7])).toEqual([0.32, 0.8, 0.7]);
    expect(kasabaRenginiUyarla([1, 0.9, 0.75])).toEqual([1, 0.9, 0.75]);
  });
});
