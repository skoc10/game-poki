import { describe, expect, it } from "vitest";
import { rastgeleUret } from "../cekirdek/rastgele";
import {
  SALDIRI_MESAFESI,
  URKME_MESAFESI,
  YAKIN_URKME_MESAFESI,
  ayrilma,
  dolasmaNoktasi,
  kacisNoktasi,
  siraYeri,
  tepki,
} from "./suru";

const alan = { x: 20, z: -10, r: 12 };

describe("sürü", () => {
  it("dolaşma noktaları alanın içinde kalır ve alana yayılır", () => {
    const rastgele = rastgeleUret(7);
    let enUzak = 0;
    for (let i = 0; i < 300; i++) {
      const nokta = dolasmaNoktasi(alan, rastgele);
      const uzaklik = Math.hypot(nokta.x - alan.x, nokta.z - alan.z);
      expect(uzaklik).toBeLessThanOrEqual(alan.r * 0.85 + 1e-9);
      enUzak = Math.max(enUzak, uzaklik);
    }
    expect(enUzak).toBeGreaterThan(alan.r * 0.7);
  });

  it("öncü kendi yerinde durur, üyeler arkasında dizilir", () => {
    const oncu = { x: 5, z: 5, yon: 0 };
    expect(siraYeri(oncu, 0, 1.5)).toEqual({ x: 5, z: 5 });
    for (let sira = 1; sira <= 8; sira++) {
      const yer = siraYeri(oncu, sira, 1.5);
      // Öncü +Z'ye bakıyor; kimse onun önüne geçmez.
      expect(yer.z).toBeLessThan(oncu.z + 1e-9);
    }
  });

  it("üyelerin yerleri birbirinden ayrıdır", () => {
    const oncu = { x: 0, z: 0, yon: 1.1 };
    const yerler = Array.from({ length: 9 }, (_, sira) => siraYeri(oncu, sira, 1.2));
    for (let i = 0; i < yerler.length; i++) {
      for (let j = i + 1; j < yerler.length; j++) {
        expect(Math.hypot(yerler[i]!.x - yerler[j]!.x, yerler[i]!.z - yerler[j]!.z)).toBeGreaterThan(0.8);
      }
    }
    // İlk halkada üç, ikincide beş üye durur.
    expect(Math.hypot(yerler[3]!.x, yerler[3]!.z)).toBeCloseTo(1.2);
    expect(Math.hypot(yerler[4]!.x, yerler[4]!.z)).toBeCloseTo(2.4);
    expect(Math.hypot(yerler[8]!.x, yerler[8]!.z)).toBeCloseTo(2.4);
  });

  it("dizilim öncüyle birlikte döner", () => {
    const duz = siraYeri({ x: 0, z: 0, yon: 0 }, 2, 2);
    const donuk = siraYeri({ x: 0, z: 0, yon: Math.PI / 2 }, 2, 2);
    // Ortadaki üye tam arkadadır: +Z'ye bakarken -Z'de, +X'e bakarken -X'te.
    expect(duz.x).toBeCloseTo(0);
    expect(duz.z).toBeCloseTo(-2);
    expect(donuk.x).toBeCloseTo(-2);
    expect(donuk.z).toBeCloseTo(0);
  });

  it("ayrılma itkisi yakındakilerden uzağa bakar, uzaktakileri saymaz", () => {
    expect(ayrilma({ x: 0, z: 0 }, [{ x: 5, z: 0 }], 2)).toEqual({ x: 0, z: 0 });
    const itki = ayrilma({ x: 0, z: 0 }, [{ x: 0.5, z: 0 }], 2);
    expect(itki.x).toBeLessThan(0);
    expect(itki.z).toBeCloseTo(0);
    const kalabalik = ayrilma({ x: 0, z: 0 }, [{ x: 0.1, z: 0 }, { x: 0.2, z: 0.01 }, { x: 0.15, z: -0.01 }], 2);
    expect(Math.hypot(kalabalik.x, kalabalik.z)).toBeLessThanOrEqual(1 + 1e-9);
    // Tam üst üste duran üye yön veremez; sayı üretilemeyen bir itki çıkmamalı.
    const ustUste = ayrilma({ x: 1, z: 1 }, [{ x: 1, z: 1 }], 2);
    expect(Number.isFinite(ustUste.x) && Number.isFinite(ustUste.z)).toBe(true);
  });

  it("kaçış noktası alanın içinde, tehdidin ters yanındadır", () => {
    const tehdit = { x: alan.x - 9, z: alan.z };
    const nokta = kacisNoktasi(alan, tehdit);
    expect(nokta.x).toBeGreaterThan(alan.x);
    expect(Math.hypot(nokta.x - alan.x, nokta.z - alan.z)).toBeLessThan(alan.r);
    const ortada = kacisNoktasi(alan, { x: alan.x, z: alan.z });
    expect(Math.hypot(ortada.x - alan.x, ortada.z - alan.z)).toBeCloseTo(alan.r * 0.8);
  });

  it("ürkek yaren koşandan uzaktan, yürüyenden yakından kaçar", () => {
    const orta = (URKME_MESAFESI + YAKIN_URKME_MESAFESI) / 2;
    expect(tepki("urkek", orta, true)).toBe("kac");
    expect(tepki("urkek", orta, false)).toBe("bak");
    expect(tepki("urkek", YAKIN_URKME_MESAFESI - 0.5, false)).toBe("kac");
    expect(tepki("urkek", URKME_MESAFESI + 5, true)).toBe("sakin");
  });

  it("yırtıcı yaklaşana saldırır, uysal ve inatçı kaçmaz", () => {
    expect(tepki("yirtici", SALDIRI_MESAFESI - 1, false)).toBe("saldir");
    expect(tepki("yirtici", SALDIRI_MESAFESI + 2, false)).toBe("bak");
    expect(tepki("yirtici", 40, true)).toBe("sakin");
    for (const uzaklik of [0.5, 3, 12, 40]) {
      expect(["sakin", "bak"]).toContain(tepki("uysal", uzaklik, true));
      expect(["sakin", "bak"]).toContain(tepki("inatci", uzaklik, true));
    }
  });
});
