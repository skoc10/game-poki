import { describe, expect, it } from "vitest";
import { EVRIMLER } from "../veri/evrimler";
import { YAREN_TURLERI } from "../veri/yarenler";
import { hecele, sesBirimleri, seslenis, sesTonu, unluMu, type Duygu } from "./seslenis";

const DUYGULAR: Duygu[] = ["selam", "meydan", "guc", "aci", "bitkin", "sevinc", "sohbet"];
const ADLAR = [
  ...Object.values(EVRIMLER).flatMap((kademeler) => kademeler.map((kademe) => kademe.ad)),
  ...Object.values(YAREN_TURLERI).flatMap((tur) => (tur.alfa ? [tur.alfa.ad] : [])),
];

describe("yarenlerin seslenişi", () => {
  it("adlar Türkçe hecelenir", () => {
    expect(hecele("Korpul")).toEqual(["kor", "pul"]);
    expect(hecele("Çarkıl")).toEqual(["çar", "kıl"]);
    expect(hecele("Ulukök")).toEqual(["u", "lu", "kök"]);
    expect(hecele("Adabağa")).toEqual(["a", "da", "ba", "ğa"]);
    expect(hecele("Şimşekçe")).toEqual(["şim", "şek", "çe"]);
  });

  it("her hecede tek ünlü vardır ve heceler birleşince ad çıkar", () => {
    for (const ad of ADLAR.flatMap((ad) => ad.split(" "))) {
      const heceler = hecele(ad);
      expect(heceler.join("")).toBe(ad.toLocaleLowerCase("tr"));
      for (const hece of heceler) expect([...hece].filter(unluMu), ad).toHaveLength(1);
    }
  });

  it("yaren yalnızca kendi adını ve onun ilk hecesini söyler", () => {
    for (const ad of ADLAR) {
      const izinli = new Set([...ad.toLocaleLowerCase("tr").split(" "), hecele(ad)[0]!]);
      for (const duygu of DUYGULAR) {
        for (const zar of [0, 0.4, 0.7, 0.999]) {
          const sozcukler = seslenis(ad, duygu, zar).toLocaleLowerCase("tr").replace(/[.,!]/g, "").split(" ");
          for (const sozcuk of sozcukler) expect(izinli, `${ad} (${duygu})`).toContain(sozcuk);
        }
      }
    }
  });

  it("ufak yaren ince ve çabuk, dev kalın ve ağır konuşur; ses sınırların içinde kalır", () => {
    const ufak = sesTonu("korpul", 0.6, "selam");
    const dev = sesTonu("korpul", 4, "selam");
    expect(ufak.perde).toBeGreaterThan(dev.perde * 2);
    expect(ufak.hiz).toBeGreaterThan(dev.hiz);
    expect(sesTonu("korpul", 1, "bitkin").perde).toBeLessThan(sesTonu("korpul", 1, "sevinc").perde);
    for (const kimlik of Object.keys(YAREN_TURLERI))
      for (const boy of [0.2, 0.7, 1.5, 3, 8])
        for (const duygu of DUYGULAR) {
          const ton = sesTonu(kimlik, boy, duygu);
          expect(ton.perde).toBeGreaterThanOrEqual(0.1);
          expect(ton.perde).toBeLessThanOrEqual(2);
          expect(ton.hiz).toBeGreaterThanOrEqual(0.5);
          expect(ton.hiz).toBeLessThanOrEqual(1.5);
        }
  });

  it("adlardaki her harfin sesi vardır; söz makul sürede biter", () => {
    for (const ad of ADLAR) {
      const birimler = sesBirimleri(ad);
      expect(birimler.length, ad).toBeGreaterThanOrEqual([...ad.replace(" ", "")].length);
      const sure = birimler.reduce((toplam, birim) => toplam + birim.sure, 0);
      expect(sure, ad).toBeGreaterThan(0.25);
      expect(sure, ad).toBeLessThan(2);
    }
  });
});
