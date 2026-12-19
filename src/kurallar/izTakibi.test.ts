import { describe, expect, it } from "vitest";
import { IzTakibi } from "./izTakibi";

/** Takipçiyi hedefe doğru sabit hızla yürütür; durduğunda konumunu döndürür. */
function takipEt(iz: IzTakibi, x: number, z: number, azamiAdim = 2000, adim = 0.1): { x: number; z: number; adim: number } {
  let konum = { x, z };
  for (let i = 0; i < azamiAdim; i++) {
    const hedef = iz.hedef(konum.x, konum.z);
    if (!hedef) return { ...konum, adim: i };
    const dx = hedef.x - konum.x;
    const dz = hedef.z - konum.z;
    const uzaklik = Math.hypot(dx, dz) || 1;
    const yol = Math.min(adim, uzaklik);
    konum = { x: konum.x + (dx / uzaklik) * yol, z: konum.z + (dz / uzaklik) * yol };
  }
  return { ...konum, adim: azamiAdim };
}

describe("IzTakibi", () => {
  it("lider bilinmiyorken hedef vermez", () => {
    expect(new IzTakibi().hedef(0, 0)).toBeNull();
  });

  it("lider yakındayken takipçiyi bekletir", () => {
    const iz = new IzTakibi(0.5, 1.5);
    iz.liderKonumu(1, 0);
    expect(iz.hedef(0, 0)).toBeNull();
  });

  it("lider uzaklaşınca takipçi peşinden gelir ve gerisinde durur", () => {
    const iz = new IzTakibi(0.5, 1.5);
    let SON_X = 0;
    for (let i = 0; i <= 100; i++) {
      SON_X = i * 0.1;
      iz.liderKonumu(SON_X, 0);
    }
    const son = takipEt(iz, 0, 0);
    expect(son.adim).toBeLessThan(2000);
    const lidereUzaklik = Math.hypot(SON_X - son.x, 0 - son.z);
    // Durma mesafesinin hemen içinde durur: bir adımdan (0,1 m) fazla girmez.
    expect(lidereUzaklik).toBeLessThanOrEqual(1.5);
    expect(lidereUzaklik).toBeGreaterThan(1.35);
  });

  it("duran takipçi, lider kalkış payı kadar uzaklaşmadan yürümez", () => {
    const iz = new IzTakibi(0.5, 1.5, 0.4);
    iz.liderKonumu(0, 0);
    expect(iz.hedef(-1, 0)).toBeNull();
    // 1,8 m: durma mesafesinden uzak ama kalkış eşiğinin (1,9 m) içinde.
    for (let x = 0; x <= 0.8; x += 0.05) iz.liderKonumu(x, 0);
    expect(iz.hedef(-1, 0)).toBeNull();
    // 2,1 m: artık yürümeli.
    for (let x = 0.8; x <= 1.1; x += 0.05) iz.liderKonumu(x, 0);
    expect(iz.hedef(-1, 0)).not.toBeNull();
    // Yürürken 1,8 m durmak için yeterince yakın değildir.
    expect(iz.hedef(-0.7, 0)).not.toBeNull();
  });

  it("arada engel varken yakın olsa da izi sürmeye devam eder", () => {
    const iz = new IzTakibi(0.5, 1.5);
    // Lider bir duvarın çevresinden dolanıp takipçinin hemen arkasına gelir.
    for (let x = 0; x <= 4; x += 0.1) iz.liderKonumu(x, 0);
    for (let z = 0; z <= 1; z += 0.1) iz.liderKonumu(4, z);
    for (let x = 4; x >= 0; x -= 0.1) iz.liderKonumu(x, 1);
    // Takipçi (0, 0) noktasında, lider 1 m ötede ama arada duvar var.
    const hedef = iz.hedef(0, 0, false);
    expect(hedef).not.toBeNull();
    expect(iz.uzunluk).toBeGreaterThan(4);
    // Görüş açıkken aynı konumda durur.
    expect(iz.hedef(0, 0, true)).toBeNull();
  });

  it("liderin döndüğü köşeden döner, kestirmeden gitmez", () => {
    const iz = new IzTakibi(0.5, 1.5);
    // Lider önce doğuya 6 m, sonra kuzeye 6 m yürür; arada bir duvar varmış gibi.
    for (let x = 0; x <= 6; x += 0.1) iz.liderKonumu(x, 0);
    for (let z = 0; z <= 6; z += 0.1) iz.liderKonumu(6, z);

    let konum = { x: 0, z: 0 };
    let enDoguda = 0;
    let koseyeEnYakin = Infinity;
    for (let i = 0; i < 2000; i++) {
      const hedef = iz.hedef(konum.x, konum.z);
      if (!hedef) break;
      const dx = hedef.x - konum.x;
      const dz = hedef.z - konum.z;
      const uzaklik = Math.hypot(dx, dz) || 1;
      const yol = Math.min(0.1, uzaklik);
      konum = { x: konum.x + (dx / uzaklik) * yol, z: konum.z + (dz / uzaklik) * yol };
      enDoguda = Math.max(enDoguda, konum.x);
      koseyeEnYakin = Math.min(koseyeEnYakin, Math.hypot(konum.x - 6, konum.z));
    }
    // Köşeye kadar gitmiş olmalı; çaprazdan kesseydi köşeye 4 metreden fazla yaklaşamazdı.
    expect(koseyeEnYakin).toBeLessThan(0.8);
    expect(enDoguda).toBeGreaterThan(5.3);
    expect(Math.hypot(6 - konum.x, 6 - konum.z)).toBeLessThanOrEqual(1.6);
  });

  it("lider yerinde dönüp durursa iz şişmez", () => {
    const iz = new IzTakibi(0.5, 1.5);
    for (let i = 0; i < 500; i++) iz.liderKonumu(Math.cos(i * 0.3) * 0.2, Math.sin(i * 0.3) * 0.2);
    expect(iz.uzunluk).toBeLessThanOrEqual(1);
  });

  it("iz en fazla belirlenen uzunlukta tutulur", () => {
    const iz = new IzTakibi(0.5, 1.5, 0.4, 40);
    for (let x = 0; x <= 200; x += 0.25) iz.liderKonumu(x, 0);
    expect(iz.uzunluk).toBeLessThanOrEqual(20);
  });

  it("lidere yaklaşan takipçi eski izi bırakır", () => {
    const iz = new IzTakibi(0.5, 1.5);
    // Lider uzun bir tur atıp takipçinin yanına geri döner.
    for (let x = 0; x <= 8; x += 0.1) iz.liderKonumu(x, 0);
    for (let x = 8; x >= 0.5; x -= 0.1) iz.liderKonumu(x, 1);
    expect(iz.uzunluk).toBeGreaterThan(10);
    expect(iz.hedef(0, 0)).toBeNull();
    expect(iz.uzunluk).toBeLessThanOrEqual(0.5);
  });

  it("sifirla izi boşaltır, noktaAtla bir nokta ilerletir", () => {
    const iz = new IzTakibi(0.5, 1.5);
    for (let x = 0; x <= 5; x += 0.1) iz.liderKonumu(x, 0);
    const once = iz.uzunluk;
    iz.noktaAtla();
    expect(iz.uzunluk).toBe(once - 0.5);
    iz.sifirla();
    expect(iz.uzunluk).toBe(0);
  });
});
