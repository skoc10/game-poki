import { describe, expect, it } from "vitest";
import { DINLENME_SURESI, azamiCan, bireyOlustur, hasarUygula } from "./birey";
import { BASLANGIC_KRISTALI, Koleksiyon } from "./koleksiyon";

describe("koleksiyon", () => {
  it("oyun tek bir Yuva Kristali ile başlar", () => {
    const koleksiyon = new Koleksiyon();
    expect(BASLANGIC_KRISTALI).toBe(1);
    expect(koleksiyon.kristal).toBe(1);
    expect(koleksiyon.sayi).toBe(0);
    expect(koleksiyon.yoldas).toBeNull();
  });

  it("ilk eklenen yaren yoldaş olur, her yaren ayrı numara alır", () => {
    const koleksiyon = new Koleksiyon();
    const ilk = koleksiyon.yeni("carkil", 5);
    const ikinci = koleksiyon.yeni("pitrak", 3);
    expect(koleksiyon.yoldas).toBe(ilk);
    expect(ikinci.no).not.toBe(ilk.no);
    expect(koleksiyon.sayi).toBe(2);
  });

  it("yakalanan yaren seviyesi ve canıyla katılır", () => {
    const koleksiyon = new Koleksiyon();
    koleksiyon.yeni("carkil", 5);
    const yabanil = bireyOlustur(0, "yelpir", 6);
    hasarUygula(yabanil, 10);
    const katilan = koleksiyon.ekle(yabanil);
    expect(katilan.no).toBeGreaterThan(0);
    expect(katilan.seviye).toBe(6);
    expect(katilan.can).toBe(azamiCan(katilan) - 10);
    expect(koleksiyon.bul(katilan.no)).toBe(katilan);
  });

  it("kristal harcanır; kalmayınca harcanamaz", () => {
    const koleksiyon = new Koleksiyon();
    expect(koleksiyon.kristalHarca()).toBe(true);
    expect(koleksiyon.kristal).toBe(0);
    expect(koleksiyon.kristalHarca()).toBe(false);
    expect(koleksiyon.kristal).toBe(0);
  });

  it("ödüller çantaya eklenir", () => {
    const koleksiyon = new Koleksiyon();
    koleksiyon.odulAl({ kristal: 3, sifa: 2 });
    koleksiyon.odulAl({});
    expect(koleksiyon.kristal).toBe(4);
    expect(koleksiyon.sifa).toBe(2);
  });

  it("yoldaş değişir ama dinlenen yaren yoldaş olamaz", () => {
    const koleksiyon = new Koleksiyon();
    const ilk = koleksiyon.yeni("carkil", 5);
    const ikinci = koleksiyon.yeni("pitrak", 3);
    expect(koleksiyon.yoldasYap(ikinci.no)).toBe(true);
    expect(koleksiyon.yoldas).toBe(ikinci);
    hasarUygula(ilk, 9999);
    expect(koleksiyon.yoldasYap(ilk.no)).toBe(false);
    expect(koleksiyon.yoldasYap(999)).toBe(false);
    expect(koleksiyon.yoldas).toBe(ikinci);
  });

  it("sıradaki, dövüşebilecek bir sonraki yarendir", () => {
    const koleksiyon = new Koleksiyon();
    const a = koleksiyon.yeni("carkil", 5);
    const b = koleksiyon.yeni("pitrak", 3);
    const c = koleksiyon.yeni("yelpir", 4);
    expect(koleksiyon.siradaki()).toBe(b);
    hasarUygula(b, 9999);
    expect(koleksiyon.siradaki()).toBe(c);
    expect(koleksiyon.dovusebilenSayisi).toBe(2);
    koleksiyon.yoldasYap(c.no);
    expect(koleksiyon.siradaki()).toBe(a);
    hasarUygula(a, 9999);
    expect(koleksiyon.siradaki()).toBeNull();
  });

  it("tek yarenli koleksiyonda sıradaki yoktur", () => {
    const koleksiyon = new Koleksiyon();
    expect(koleksiyon.siradaki()).toBeNull();
    koleksiyon.yeni("carkil", 5);
    expect(koleksiyon.siradaki()).toBeNull();
  });

  it("şifa meyvesi yaralıya ya da bayılmışa yarar; sağlam yarene harcanmaz", () => {
    const koleksiyon = new Koleksiyon();
    const yaren = koleksiyon.yeni("carkil", 5);
    expect(koleksiyon.sifaKullan(yaren.no)).toBe(false);
    koleksiyon.odulAl({ sifa: 2 });
    expect(koleksiyon.sifaKullan(yaren.no)).toBe(false);
    expect(koleksiyon.sifa).toBe(2);
    hasarUygula(yaren, 12);
    expect(koleksiyon.sifaKullan(yaren.no)).toBe(true);
    expect(yaren.can).toBe(azamiCan(yaren));
    hasarUygula(yaren, 9999);
    expect(koleksiyon.sifaKullan(yaren.no)).toBe(true);
    expect(yaren.dinlenme).toBe(0);
    expect(koleksiyon.sifa).toBe(0);
  });

  it("zaman bütün yarenlere işler ama dövüşenin canı dolmaz", () => {
    const koleksiyon = new Koleksiyon();
    const dovusen = koleksiyon.yeni("carkil", 5);
    const bekleyen = koleksiyon.yeni("pitrak", 3);
    const bayilan = koleksiyon.yeni("yelpir", 4);
    hasarUygula(dovusen, 10);
    hasarUygula(bekleyen, 10);
    hasarUygula(bayilan, 9999);
    const [d0, b0] = [dovusen.can, bekleyen.can];
    koleksiyon.zamanGecir(3, false, dovusen.no);
    expect(dovusen.can).toBe(d0);
    expect(bekleyen.can).toBeGreaterThan(b0);
    expect(bayilan.dinlenme).toBe(DINLENME_SURESI - 3);
  });
});
