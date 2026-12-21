import { describe, expect, it } from "vitest";
import { AZAMI_GUC_KADEMESI } from "../veri/gucler";
import { DINLENME_SURESI, azamiCan, bireyOlustur, gucCarpani, hasarUygula } from "./birey";
import { BASLANGIC_KRISTALI, Koleksiyon, SAHA_SINIRI } from "./koleksiyon";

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
    koleksiyon.zamanGecir(3, false, [dovusen.no]);
    expect(dovusen.can).toBe(d0);
    expect(bekleyen.can).toBeGreaterThan(b0);
    expect(bayilan.dinlenme).toBe(DINLENME_SURESI - 3);
  });
});

describe("destek yarenler", () => {
  function dolu(): Koleksiyon {
    const koleksiyon = new Koleksiyon();
    for (const tur of ["korpul", "pitrak", "yelpir", "tikir"] as const) koleksiyon.yeni(tur, 6);
    return koleksiyon;
  }

  it("yoldaşın yanına en çok iki destek çağrılır", () => {
    const koleksiyon = dolu();
    const [yoldas, ikinci, ucuncu, dorduncu] = koleksiyon.yarenler;
    expect(SAHA_SINIRI).toBe(3);
    expect(koleksiyon.destekCagir(yoldas!.no)).toBe(false);
    expect(koleksiyon.destekCagir(ikinci!.no)).toBe(true);
    expect(koleksiyon.destekCagir(ikinci!.no)).toBe(false);
    expect(koleksiyon.destekCagir(ucuncu!.no)).toBe(true);
    expect(koleksiyon.sahadakiSayi).toBe(3);
    expect(koleksiyon.destekCagir(dorduncu!.no)).toBe(false);
    expect(koleksiyon.siradakiDestek()).toBeNull();
    expect(koleksiyon.destekler.map((yaren) => yaren.no)).toEqual([ikinci!.no, ucuncu!.no]);
  });

  it("sıradaki destek dışarıda olmayan, dövüşebilen ilk yarendir", () => {
    const koleksiyon = dolu();
    const [, ikinci, ucuncu] = koleksiyon.yarenler;
    hasarUygula(ikinci!, 9999);
    expect(koleksiyon.siradakiDestek()).toBe(ucuncu);
    expect(koleksiyon.destekCagir(ikinci!.no)).toBe(false);
  });

  it("destek geri alınır; hepsi birden de alınabilir", () => {
    const koleksiyon = dolu();
    const [, ikinci, ucuncu] = koleksiyon.yarenler;
    koleksiyon.destekCagir(ikinci!.no);
    koleksiyon.destekCagir(ucuncu!.no);
    expect(koleksiyon.destekGeriAl(ikinci!.no)).toBe(true);
    expect(koleksiyon.destekGeriAl(ikinci!.no)).toBe(false);
    expect(koleksiyon.destekMi(ucuncu!.no)).toBe(true);
    koleksiyon.destekleriGeriAl();
    expect(koleksiyon.sahadakiSayi).toBe(1);
  });

  it("destek yoldaş yapılınca eski yoldaşla yer değiştirir", () => {
    const koleksiyon = dolu();
    const [yoldas, ikinci] = koleksiyon.yarenler;
    koleksiyon.destekCagir(ikinci!.no);
    expect(koleksiyon.yoldasYap(ikinci!.no)).toBe(true);
    expect(koleksiyon.yoldas).toBe(ikinci);
    expect(koleksiyon.destekler).toEqual([yoldas]);
    expect(koleksiyon.sahadakiSayi).toBe(2);
  });

  it("bayılan yoldaşın yerine geçen destek, onu destekte bırakmaz", () => {
    const koleksiyon = dolu();
    const [yoldas, ikinci] = koleksiyon.yarenler;
    koleksiyon.destekCagir(ikinci!.no);
    hasarUygula(yoldas!, 9999);
    expect(koleksiyon.yoldasYap(ikinci!.no)).toBe(true);
    expect(koleksiyon.destekler).toEqual([]);
  });

  it("bayılan destek sahadan düşer", () => {
    const koleksiyon = dolu();
    const [, ikinci] = koleksiyon.yarenler;
    koleksiyon.destekCagir(ikinci!.no);
    hasarUygula(ikinci!, 9999);
    koleksiyon.zamanGecir(0.1, false);
    expect(koleksiyon.destekler).toEqual([]);
  });
});

describe("güç geliştirme", () => {
  it("Güç Özü harcanarak gücün kademesi ve hasar çarpanı artar", () => {
    const koleksiyon = new Koleksiyon();
    const yaren = koleksiyon.yeni("carkil", 5);
    expect(koleksiyon.gucGelistir(yaren.no, 0)).toBe("ozYetmiyor");
    koleksiyon.odulAl({ oz: 6 });
    const once = gucCarpani(yaren, 0);
    expect(koleksiyon.gucGelistir(yaren.no, 0)).toBe("gelisti");
    expect(yaren.gucKademeleri[0]).toBe(2);
    expect(koleksiyon.oz).toBe(4);
    expect(gucCarpani(yaren, 0)).toBeGreaterThan(once);
    // İkinci kademe daha pahalıdır.
    expect(koleksiyon.gucGelistir(yaren.no, 0)).toBe("gelisti");
    expect(koleksiyon.oz).toBe(0);
  });

  it("henüz öğrenilmemiş güç geliştirilemez; öbür güçler etkilenmez", () => {
    const koleksiyon = new Koleksiyon();
    const yaren = koleksiyon.yeni("carkil", 5);
    koleksiyon.odulAl({ oz: 20 });
    expect(koleksiyon.gucGelistir(yaren.no, 1)).toBe("bilinmiyor");
    expect(koleksiyon.oz).toBe(20);
    const buyuk = koleksiyon.yeni("carkil", 12);
    expect(koleksiyon.gucGelistir(buyuk.no, 2)).toBe("gelisti");
    expect(buyuk.gucKademeleri).toEqual([1, 1, 2]);
  });

  it("son kademedeki güç daha fazla geliştirilemez", () => {
    const koleksiyon = new Koleksiyon();
    const yaren = koleksiyon.yeni("korpul", 5);
    koleksiyon.odulAl({ oz: 999 });
    for (let i = 1; i < AZAMI_GUC_KADEMESI; i++) expect(koleksiyon.gucGelistir(yaren.no, 0)).toBe("gelisti");
    const kalan = koleksiyon.oz;
    expect(koleksiyon.gucGelistir(yaren.no, 0)).toBe("sonKademe");
    expect(koleksiyon.oz).toBe(kalan);
  });
});
