import { describe, expect, it } from "vitest";
import {
  AZAMI_SEVIYE,
  DINLENME_SONRASI_CAN,
  DINLENME_SURESI,
  azamiCan,
  bireyOlustur,
  deneyimEkle,
  dovusDeneyimi,
  dovusebilirMi,
  gerekenDeneyim,
  hasarUygula,
  iyilestir,
  ozellikler,
  zamanGecir,
} from "./birey";

describe("yaren bireyi", () => {
  it("yeni yaren dolu canla, sıfır deneyimle başlar", () => {
    const birey = bireyOlustur(1, "carkil", 5);
    expect(birey).toMatchObject({ no: 1, tur: "carkil", seviye: 5, deneyim: 0, dinlenme: 0 });
    expect(birey.can).toBe(azamiCan(birey));
  });

  it("seviye geçerli aralığa çekilir", () => {
    expect(bireyOlustur(0, "pitrak", 0).seviye).toBe(1);
    expect(bireyOlustur(0, "pitrak", 99).seviye).toBe(AZAMI_SEVIYE);
  });

  it("özellikler seviyeyle büyür", () => {
    const dusuk = ozellikler("tikir", 3);
    const yuksek = ozellikler("tikir", 9);
    expect(yuksek.can).toBeGreaterThan(dusuk.can);
    expect(yuksek.saldiri).toBeGreaterThan(dusuk.saldiri);
    expect(yuksek.savunma).toBeGreaterThan(dusuk.savunma);
    expect(yuksek.hiz).toBeGreaterThan(dusuk.hiz);
  });

  it("her yarenin seviyesi kendine aittir", () => {
    const a = bireyOlustur(1, "pitrak", 3);
    const b = bireyOlustur(2, "pitrak", 3);
    deneyimEkle(a, gerekenDeneyim(3));
    expect(a.seviye).toBe(4);
    expect(b.seviye).toBe(3);
    expect(b.deneyim).toBe(0);
  });

  it("deneyim yetince seviye atlar, artanı sonraki seviyeye kalır", () => {
    const birey = bireyOlustur(1, "korpul", 5);
    expect(deneyimEkle(birey, gerekenDeneyim(5) - 1)).toBe(0);
    expect(birey.seviye).toBe(5);
    expect(deneyimEkle(birey, 4)).toBe(1);
    expect(birey.seviye).toBe(6);
    expect(birey.deneyim).toBe(3);
  });

  it("tek seferde birden çok seviye atlanabilir", () => {
    const birey = bireyOlustur(1, "korpul", 1);
    const atlanan = deneyimEkle(birey, gerekenDeneyim(1) + gerekenDeneyim(2) + 1);
    expect(atlanan).toBe(2);
    expect(birey.seviye).toBe(3);
    expect(birey.deneyim).toBe(1);
  });

  it("seviye atlayınca can, azami candaki artış kadar dolar", () => {
    const birey = bireyOlustur(1, "tomur", 5);
    birey.can -= 10;
    const onceki = azamiCan(birey);
    deneyimEkle(birey, gerekenDeneyim(5));
    expect(birey.can).toBe(onceki - 10 + (azamiCan(birey) - onceki));
  });

  it("azami seviyede deneyim birikmez", () => {
    const birey = bireyOlustur(1, "tomur", AZAMI_SEVIYE);
    expect(deneyimEkle(birey, 9999)).toBe(0);
    expect(birey.seviye).toBe(AZAMI_SEVIYE);
    expect(birey.deneyim).toBe(0);
    const yakin = bireyOlustur(1, "tomur", AZAMI_SEVIYE - 1);
    deneyimEkle(yakin, 99999);
    expect(yakin.seviye).toBe(AZAMI_SEVIYE);
    expect(yakin.deneyim).toBe(0);
  });

  it("yakalamak en çok, yenilmek en az deneyimi verir; güçlü rakip daha çok kazandırır", () => {
    expect(dovusDeneyimi(4, "yakaladi")).toBeGreaterThan(dovusDeneyimi(4, "kazandi"));
    expect(dovusDeneyimi(4, "kazandi")).toBeGreaterThan(dovusDeneyimi(4, "kaybetti"));
    expect(dovusDeneyimi(4, "kaybetti")).toBeGreaterThan(0);
    expect(dovusDeneyimi(8, "kazandi")).toBeGreaterThan(dovusDeneyimi(4, "kazandi"));
  });

  it("canı biten yaren bayılır ve dinlenmeye geçer", () => {
    const birey = bireyOlustur(1, "carkil", 5);
    expect(hasarUygula(birey, 5)).toBe(false);
    expect(dovusebilirMi(birey)).toBe(true);
    expect(hasarUygula(birey, 9999)).toBe(true);
    expect(birey.can).toBe(0);
    expect(birey.dinlenme).toBe(DINLENME_SURESI);
    expect(dovusebilirMi(birey)).toBe(false);
    // Bayılmış yaren yeniden bayılmaz.
    expect(hasarUygula(birey, 5)).toBe(false);
  });

  it("dinlenme bitince yaren canının bir kısmıyla döner", () => {
    const birey = bireyOlustur(1, "carkil", 5);
    hasarUygula(birey, 9999);
    zamanGecir(birey, DINLENME_SURESI - 1, false);
    expect(dovusebilirMi(birey)).toBe(false);
    zamanGecir(birey, 1, false);
    expect(dovusebilirMi(birey)).toBe(true);
    expect(birey.can).toBe(Math.round(azamiCan(birey) * DINLENME_SONRASI_CAN));
  });

  it("ocağın yanında dinlenme ve iyileşme hızlanır", () => {
    const acikta = bireyOlustur(1, "carkil", 5);
    const ocakta = bireyOlustur(2, "carkil", 5);
    hasarUygula(acikta, 9999);
    hasarUygula(ocakta, 9999);
    zamanGecir(acikta, 5, false);
    zamanGecir(ocakta, 5, true);
    expect(ocakta.dinlenme).toBeLessThan(acikta.dinlenme);
  });

  it("yaralı yarenin canı dövüş dışında dolar ama azamiyi geçmez", () => {
    const birey = bireyOlustur(1, "carkil", 5);
    hasarUygula(birey, 20);
    const onceki = birey.can;
    zamanGecir(birey, 2, false);
    expect(birey.can).toBeGreaterThan(onceki);
    zamanGecir(birey, 1000, false);
    expect(birey.can).toBe(azamiCan(birey));
  });

  it("şifa canı doldurur ve dinlenmeyi bitirir", () => {
    const birey = bireyOlustur(1, "carkil", 5);
    hasarUygula(birey, 9999);
    iyilestir(birey);
    expect(birey.can).toBe(azamiCan(birey));
    expect(dovusebilirMi(birey)).toBe(true);
  });
});
