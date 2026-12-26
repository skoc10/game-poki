import { describe, expect, it } from "vitest";
import { ADALAR } from "../dunya/adalar";
import { Arazi, DUNYA_YARICAPI, GOL } from "../dunya/arazi";
import { AcikDeniz, DALGALAR, SAL_DERINLIGI, dalgaYuksekligi } from "../dunya/deniz";
import { KARA_SINIRI, YAYA_SINIRI, gecilebilir } from "../dunya/hareket";
import { ruzgarHesapla } from "../dunya/hava";
import { KUREK_HIZI, YELKEN_HIZI, denizYolu, ruzgarCarpani, salIlerlet, type SalDurumu } from "./sal";

const arazi = new Arazi();
const deniz = new AcikDeniz(arazi);

function sur(sal: SalDurumu, sure: number, yon: number | null, yelkenli: boolean, ruzgar = 0): SalDurumu {
  for (let t = 0; t < sure; t += 1 / 30) sal = salIlerlet(sal, 1 / 30, yon, yelkenli, ruzgar);
  return sal;
}

describe("sal", () => {
  it("kürekle yavaş, yelkenle hızlı gider; dümen boşta kalınca durur", () => {
    const kurek = sur({ yon: 0, hiz: 0 }, 12, 0, false);
    const yelken = sur({ yon: 0, hiz: 0 }, 12, 0, true, Math.PI / 2);
    expect(kurek.hiz).toBeCloseTo(KUREK_HIZI, 1);
    expect(yelken.hiz).toBeCloseTo(YELKEN_HIZI, 1);
    expect(sur(yelken, 14, null, false).hiz).toBeLessThan(0.05);
  });

  it("arkadan esen rüzgâr iter, karşıdan esen yavaşlatır", () => {
    expect(ruzgarCarpani(1, 1)).toBeGreaterThan(1.1);
    expect(ruzgarCarpani(1, 1 + Math.PI)).toBeLessThan(0.9);
  });

  it("ters yöne isteyince yerinde dönmez, ağır ağır çevrilir ve sonunda o yöne bakar", () => {
    const bas = { yon: 0, hiz: YELKEN_HIZI };
    expect(Math.abs(salIlerlet(bas, 1 / 30, Math.PI, true, 0).yon)).toBeLessThan(0.06);
    expect(Math.abs(Math.cos(sur(bas, 6, Math.PI, true).yon) + 1)).toBeLessThan(0.01);
  });

  it("ufak kara yareni güverteye çıkar, iri olan kristalinde bekler, yüzen ve uçan yanında gelir", () => {
    expect(denizYolu("kara", 0.8, 0.4)).toBe("guverte");
    expect(denizYolu("kara", 3.2, 1.6)).toBe("kristal");
    expect(denizYolu("su", 3.2, 1.6)).toBe("yaninda");
    expect(denizYolu("hava", 1, 0.5)).toBe("yaninda");
  });
});

describe("açık deniz", () => {
  it("göl denize bağlı değildir; adaların çevresi bağlıdır", () => {
    expect(arazi.suDerinligi(GOL.x, GOL.z)).toBeGreaterThan(SAL_DERINLIGI);
    expect(deniz.denizdeMi(GOL.x, GOL.z)).toBe(false);
    expect(deniz.denizdeMi(0, 0)).toBe(false);
    for (const ada of ADALAR) {
      for (let i = 0; i < 8; i++) {
        const aci = (i / 8) * Math.PI * 2;
        const x = ada.x + Math.sin(aci) * ada.r * 1.6;
        const z = ada.z + Math.cos(aci) * ada.r * 1.6;
        if (Math.hypot(x, z) < DUNYA_YARICAPI) expect(deniz.denizdeMi(x, z), ada.ad).toBe(true);
      }
    }
  });

  it("ana adanın ve uzak adaların kıyısından sala binilip inilebilir", () => {
    // Merkezden denize yürü: ayak basılan son yerle salın yüzdüğü ilk yer birbirine yakın olmalı.
    for (const { x, z, ad, bas } of [{ x: 0, z: 0, ad: "Ana ada", bas: 200 }, ...ADALAR.map((ada) => ({ ...ada, bas: 30 }))]) {
      let uygun = 0;
      for (let i = 0; i < 24; i++) {
        const aci = (i / 24) * Math.PI * 2;
        let sonKuru = 0;
        for (let r = bas; r < 420; r += 0.5) {
          const px = x + Math.sin(aci) * r;
          const pz = z + Math.cos(aci) * r;
          const derinlik = arazi.suDerinligi(px, pz);
          if (derinlik < YAYA_SINIRI.azamiSuDerinligi - 0.1) sonKuru = r;
          else if (derinlik >= SAL_DERINLIGI + 0.25 && deniz.denizdeMi(px, pz)) {
            if (r - sonKuru < 9) uygun++;
            break;
          }
        }
      }
      expect(uygun, ad).toBeGreaterThanOrEqual(16);
    }
  });

  it("sal sığdan karaya çıkmaz ama sığda kalırsa derine kurtulabilir", () => {
    const sinir = { azamiSuDerinligi: Infinity, azamiTirmanma: Infinity, enAzSuDerinligi: SAL_DERINLIGI };
    const kiyi = { yukseklik: (x: number) => x * 0.1, suDerinligi: (x: number) => Math.max(0, -x * 0.1) } as unknown as Arazi;
    expect(gecilebilir(kiyi, -10, 0, -9, 0, sinir)).toBe(true);
    expect(gecilebilir(kiyi, -6, 0, -5, 0, sinir)).toBe(false);
    expect(gecilebilir(kiyi, -3, 0, -4, 0, sinir)).toBe(true);
    expect(gecilebilir(kiyi, -3, 0, -4, 0, KARA_SINIRI)).toBe(true);
  });

  it("dalga kıyıda çırpıntıya iner, açıkta genliklerin toplamını aşmaz", () => {
    const azami = DALGALAR.reduce((toplam, dalga) => toplam + dalga.genlik, 0);
    let kiyi = 0;
    let acik = 0;
    for (let i = 0; i < 4000; i++) {
      kiyi = Math.max(kiyi, Math.abs(dalgaYuksekligi(i * 1.7, i * 0.9, i * 0.31, 0.3)));
      acik = Math.max(acik, Math.abs(dalgaYuksekligi(i * 1.7, i * 0.9, i * 0.31, 7)));
    }
    expect(kiyi).toBeLessThan(0.06);
    expect(acik).toBeGreaterThan(0.25);
    expect(acik).toBeLessThanOrEqual(azami);
  });

  it("rüzgârın gücü 0 ile 1 arasında kalır", () => {
    for (let t = 0; t < 5000; t += 7) {
      const { siddet } = ruzgarHesapla(t);
      expect(siddet).toBeGreaterThan(0);
      expect(siddet).toBeLessThanOrEqual(1);
    }
  });
});
