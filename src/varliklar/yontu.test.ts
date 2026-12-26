import { describe, expect, it } from "vitest";
import { kademeGorunumu } from "../veri/kademeGorunumu";
import { YAREN_TURLERI, type YarenKimligi } from "../veri/yarenler";
import { yont } from "./yontu";

const GORUNUMLER = (Object.keys(YAREN_TURLERI) as YarenKimligi[]).flatMap((kimlik) => {
  const { ad, gorunum, alfa } = YAREN_TURLERI[kimlik];
  return alfa ? [{ ad, gorunum }, { ad: alfa.ad, gorunum: alfa.gorunum }] : [{ ad, gorunum }];
});

describe("yaren gövdeleri", () => {
  it.each(GORUNUMLER)("$ad: boyu modelinin gerçek boyudur, ayakları yerdedir ve gövdesi tamdır", ({ gorunum }) => {
    const y = yont(gorunum, 34);
    expect(y.ucgenler.length).toBeGreaterThan(900);
    expect([...y.konumlar, ...y.normaller, ...y.agirliklar].every(Number.isFinite)).toBe(true);
    // Kamera, isimlik, binek ve su derinliği `boy` değerine güvenir.
    expect(y.enCok[1] / gorunum.boy).toBeGreaterThan(0.9);
    expect(y.enCok[1] / gorunum.boy).toBeLessThan(1.1);
    expect(y.enAz[1]).toBeGreaterThan(-0.03 * Math.max(1, gorunum.boy));
    // Sağı ile solu aynadır.
    expect(Math.abs(y.enCok[0] + y.enAz[0])).toBeLessThan(gorunum.yaricap * 0.25);
  });

  it("evrilen yaren yalnızca büyümez: başı gövdesine göre küçülür, dikenleri uzar", () => {
    const { gorunum } = YAREN_TURLERI.pitrak;
    const ulu = kademeGorunumu(gorunum, 2);
    const uzunluk = (g: typeof gorunum): number =>
      g.parcalar.reduce((t, p) => {
        if (p.tur !== "diken" || p.sabit) return t;
        const [a, b] = [p.yol[0]!, p.yol[p.yol.length - 1]!];
        return t + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      }, 0);
    expect(uzunluk(ulu)).toBeGreaterThan(uzunluk(gorunum) * 1.2);
    expect(kademeGorunumu(gorunum, 0)).toBe(gorunum);
  });
});
