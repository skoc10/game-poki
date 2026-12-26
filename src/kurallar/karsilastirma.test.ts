import { describe, expect, it } from "vitest";
import { bireyOlustur } from "./birey";
import { danismanMetni, karsilastir, kazanmaOlasiligi, tahminEt } from "./karsilastirma";

describe("danışmanın karşılaştırması", () => {
  it("seviye üstünlüğü kazanma şansını artırır", () => {
    const rakip = bireyOlustur(0, "pitrak", 8);
    const sanslar = [4, 6, 8, 10, 12].map((seviye) => kazanmaOlasiligi([bireyOlustur(1, "tikir", seviye)], rakip));
    for (let i = 1; i < sanslar.length; i++) expect(sanslar[i]!).toBeGreaterThanOrEqual(sanslar[i - 1]!);
    expect(sanslar.at(-1)! - sanslar[0]!).toBeGreaterThan(0.5);
  });

  it("element üstünlüğü artı, element zayıflığı eksi olarak söylenir", () => {
    // Kor, ayaza üstündür.
    const ustun = karsilastir([bireyOlustur(1, "korpul", 8)], [], bireyOlustur(0, "buzgan", 8));
    const zayif = karsilastir([bireyOlustur(1, "buzgan", 8)], [], bireyOlustur(0, "korpul", 8));
    expect(ustun.guclu[0]).toMatch(/elementine üstün/);
    expect(zayif.zayif[0]).toMatch(/elementine üstün/);
  });

  it("destek şansı artırır, yara azaltır, dinlenen yaren sayılmaz", () => {
    const rakip = bireyOlustur(0, "dagbas", 8);
    const yoldas = bireyOlustur(1, "carkil", 10);
    const destek = bireyOlustur(2, "tomur", 10);
    const tek = kazanmaOlasiligi([yoldas], rakip);
    expect(kazanmaOlasiligi([yoldas, destek], rakip)).toBeGreaterThan(tek);
    destek.dinlenme = 20;
    expect(kazanmaOlasiligi([yoldas, destek], rakip)).toBeCloseTo(tek, 6);
    yoldas.can *= 0.4;
    expect(kazanmaOlasiligi([yoldas], rakip)).toBeLessThan(tek);
    yoldas.dinlenme = 20;
    expect(kazanmaOlasiligi([yoldas], rakip)).toBe(0);
  });

  it("koleksiyonda belirgin biçimde uygun bir yaren varsa onu önerir", () => {
    const yoldas = bireyOlustur(1, "pitrak", 5);
    const guclu = bireyOlustur(2, "dagbas", 14);
    const sonuc = karsilastir([yoldas], [yoldas, guclu], bireyOlustur(0, "gurbuz", 10));
    expect(sonuc.uygunYaren).toBe(guclu);
    expect(sonuc.oneri).toContain("daha uygun");
  });

  it("tahmin sözleri olasılıkla sıralıdır", () => {
    expect([0.05, 0.3, 0.5, 0.7, 0.95].map(tahminEt)).toEqual(["zor", "riskli", "denk", "avantajli", "rahat"]);
  });

  it("sesli metin rakibin adını, güçlerini, şansı ve öneriyi söyler; işaret içermez", () => {
    const yoldas = bireyOlustur(1, "korpul", 7);
    const rakip = bireyOlustur(0, "bidik", 12);
    const sonuc = karsilastir([yoldas], [yoldas], rakip);
    const metin = danismanMetni(rakip, yoldas, sonuc);
    expect(metin).toContain("12. seviye");
    expect(metin).toContain("alfa");
    expect(metin).toContain("Kazanma şansın yüzde");
    expect(metin).toContain(sonuc.oneri.replace(/:/g, ","));
    expect(metin).not.toContain("%");
  });
});
