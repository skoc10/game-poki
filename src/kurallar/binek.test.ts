import { describe, expect, it } from "vitest";
import { YAREN_TURLERI } from "../veri/yarenler";
import { binekHizi, binekYeri, binilebilirMi } from "./binek";

const TURLER = Object.values(YAREN_TURLERI);

describe("binekler", () => {
  it("bütün devlere ve iri uçanlara binilir, küçüklere binilmez", () => {
    for (const tur of TURLER.filter((aday) => aday.mizac === "dev")) expect(binilebilirMi(tur, 1), tur.ad).toBe(true);
    expect(binilebilirMi(YAREN_TURLERI.korkanat, 1)).toBe(true);
    expect(binilebilirMi(YAREN_TURLERI.ayazkus, 1)).toBe(true);
    expect(binilebilirMi(YAREN_TURLERI.cirpi, 1)).toBe(false);
    expect(binilebilirMi(YAREN_TURLERI.pitrak, 1.65)).toBe(false);
  });

  it("alfa yarene, dönüşmüş biçimi iri olduğu için binilir", () => {
    for (const tur of TURLER.filter((aday) => aday.alfa)) expect(binilebilirMi(tur, 1), tur.ad).toBe(true);
  });

  it("uçan binek yürüyenden hızlıdır, hepsi eğitmenin koşusunu geçer", () => {
    expect(binekHizi(YAREN_TURLERI.korkanat, 10, false)).toBeGreaterThan(binekHizi(YAREN_TURLERI.dagbas, 10, false));
    for (const tur of TURLER) expect(binekHizi(tur, tur.temel.hiz, false), tur.ad).toBeGreaterThan(6);
    expect(binekHizi(YAREN_TURLERI.dagbas, 4, true)).toBeGreaterThan(binekHizi(YAREN_TURLERI.dagbas, 4, false));
  });

  it("oturma yeri gövdenin üstünde, orta çizgidedir", () => {
    for (const tur of TURLER) {
      if (!binilebilirMi(tur, 1)) continue;
      const gorunum = tur.alfa?.gorunum ?? tur.gorunum;
      const [x, y, z] = binekYeri(gorunum);
      expect(x, tur.ad).toBe(0);
      expect(y + gorunum.eklemler.govde[1], tur.ad).toBeGreaterThan(gorunum.boy * 0.3);
      expect(y + gorunum.eklemler.govde[1], tur.ad).toBeLessThan(gorunum.boy * 1.1);
      expect(Math.abs(z), tur.ad).toBeLessThan(gorunum.yaricap);
    }
  });
});
