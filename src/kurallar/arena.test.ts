import { describe, expect, it } from "vitest";
import { ARENALAR } from "../veri/yerler";
import { arenaOdulu, girisDurumu, meydanDurumu } from "./arena";

describe("arenaya giriş", () => {
  it("yeterince yareni olmayan giremez; kaç yaren eksik olduğu söylenir", () => {
    expect(girisDurumu(4, 1, 1)).toEqual({ girebilir: false, neden: "yarenAz", eksik: 3 });
    expect(girisDurumu(2, 1, 1)).toEqual({ girebilir: false, neden: "yarenAz", eksik: 1 });
  });

  it("yareni yeten ama hepsi dinlenen oyuncu giremez", () => {
    expect(girisDurumu(2, 3, 0)).toEqual({ girebilir: false, neden: "dovusecekYok", eksik: 0 });
  });

  it("şartı tam karşılayan ya da aşan oyuncu girer", () => {
    expect(girisDurumu(2, 2, 1).girebilir).toBe(true);
    expect(girisDurumu(2, 5, 4).girebilir).toBe(true);
  });
});

describe("arena ödülü", () => {
  const arena = { odul: { kristal: 3 }, tekrarOdulu: { kristal: 1 } };

  it("ilk kazanışta asıl ödül, sonrakilerde küçük ödül verilir", () => {
    expect(arenaOdulu(arena, 0)).toEqual({ kristal: 3 });
    expect(arenaOdulu(arena, 1)).toEqual({ kristal: 1 });
    expect(arenaOdulu(arena, 7)).toEqual({ kristal: 1 });
  });
});

describe("meydan okumanın gidişi", () => {
  it("kazanılan dövüşten sonra sıradaki rakip gelir, rakip kalmadıysa arena kazanılır", () => {
    expect(meydanDurumu(true, 2, 1)).toBe("siradaki");
    expect(meydanDurumu(true, 0, 1)).toBe("kazanildi");
  });

  it("yenilen oyuncunun başka yareni varsa beklenir, yoksa meydan okuma kaybedilir", () => {
    expect(meydanDurumu(false, 1, 2)).toBe("yarenBekleniyor");
    expect(meydanDurumu(false, 1, 0)).toBe("kaybedildi");
  });
});

describe("arena verisi", () => {
  it("her arenanın kadrosu, giriş şartı ve ödülü vardır", () => {
    for (const arena of ARENALAR) {
      expect(arena.kadro.length).toBeGreaterThan(0);
      expect(arena.gerekenYaren).toBeGreaterThan(1);
      expect((arena.odul.kristal ?? 0) + (arena.odul.sifa ?? 0)).toBeGreaterThan(0);
      expect((arena.tekrarOdulu.kristal ?? 0) + (arena.tekrarOdulu.sifa ?? 0)).toBeGreaterThan(0);
    }
  });

  it("arenalar kolaydan zora sıralıdır: şart ve seviyeler artar", () => {
    for (let i = 1; i < ARENALAR.length; i++) {
      const onceki = ARENALAR[i - 1]!;
      const sonraki = ARENALAR[i]!;
      expect(sonraki.gerekenYaren).toBeGreaterThan(onceki.gerekenYaren);
      expect(Math.max(...sonraki.kadro.map((uye) => uye.seviye))).toBeGreaterThan(
        Math.max(...onceki.kadro.map((uye) => uye.seviye)),
      );
    }
  });

  it("ilk arenanın ödülü, ikinci arenanın şartına yetecek kadar kristal verir", () => {
    const [ilk, ikinci] = ARENALAR;
    expect(ilk!.gerekenYaren + (ilk!.odul.kristal ?? 0)).toBeGreaterThanOrEqual(ikinci!.gerekenYaren);
  });
});
