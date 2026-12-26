import { describe, expect, it } from "vitest";
import { aciFarki } from "../cekirdek/matematik";
import { dovusEgimi, dovusYonu, kadrajOlc, yanAcisi, type KadrajGovdesi, type Mercek } from "./kadraj";

const MERCEK: Mercek = { gorusAcisi: 0.95, enBoy: 16 / 9 };
const govde = (x: number, z: number, boy: number, en: number, alt = 0): KadrajGovdesi => ({ x, y: alt + boy / 2, z, en, yariBoy: boy / 2 });

/** Noktanın ekrandaki yeri: kenarlar -1 ile 1. */
function ekranda(p: readonly [number, number, number], sapma: number, egim: number, k: ReturnType<typeof kadrajOlc>): [number, number, number] {
  const [ss, cs, se, ce] = [Math.sin(sapma), Math.cos(sapma), Math.sin(egim), Math.cos(egim)];
  const d = [p[0] - k.x, p[1] - k.y, p[2] - k.z] as const;
  const sag = d[0] * cs - d[2] * ss;
  const yukari = d[0] * ss * se + d[1] * ce + d[2] * cs * se;
  const derin = d[0] * ss * ce - d[1] * se + d[2] * cs * ce + k.uzaklik;
  const tan = Math.tan(MERCEK.gorusAcisi / 2);
  return [sag / (derin * tan * MERCEK.enBoy), yukari / (derin * tan), derin];
}

const DOVUSLER: Array<[string, KadrajGovdesi, KadrajGovdesi]> = [
  ["küçük küçüğe", govde(0, 0, 0.5, 0.4), govde(0.5, 1.6, 0.68, 0.4)],
  ["küçük deve", govde(0, 0, 0.5, 0.4), govde(-3, 3, 5.6, 1.6)],
  ["dev küçüğe", govde(0, 0, 3.6, 2), govde(3, 0.5, 0.41, 0.3)],
  ["yerdeki uçana", govde(0, 0, 0.8, 0.5), govde(0, 4, 2.8, 2.4, 3)],
  ["uzaktan", govde(0, 0, 1, 0.6), govde(9, 6, 1.2, 0.7)],
];

describe("dövüş kadrajı", () => {
  it("iki yaren de her dövüşte baştan ayağa ekrandadır", () => {
    for (const [ad, a, b] of DOVUSLER) {
      const eksen = Math.atan2(b.x - a.x, b.z - a.z);
      const egim = dovusEgimi(Math.max(a.yariBoy, b.yariBoy) * 2);
      const sapma = eksen + yanAcisi(a.yariBoy, b.yariBoy);
      const k = kadrajOlc([a, b], sapma, egim, MERCEK);
      for (const g of [a, b]) {
        for (const [dx, dy] of [[0, g.yariBoy], [0, -g.yariBoy], [g.en, 0], [-g.en, 0]] as const) {
          const [sag, yukari, derin] = ekranda([g.x + dx * Math.cos(sapma), g.y + dy, g.z - dx * Math.sin(sapma)], sapma, egim, k);
          expect(Math.abs(sag), ad).toBeLessThan(0.85);
          expect(Math.abs(yukari), ad).toBeLessThan(0.85);
          expect(derin, ad).toBeGreaterThan(0.5);
        }
      }
      // Sığdırırken de gereğinden uzağa kaçmaz: dövüş ekranın en az üçte birine yayılır.
      const uclar = [a, b].flatMap((g) => [ekranda([g.x, g.y + g.yariBoy, g.z], sapma, egim, k), ekranda([g.x, g.y - g.yariBoy, g.z], sapma, egim, k)]);
      const genis = Math.max(...uclar.map((u) => u[0])) - Math.min(...uclar.map((u) => u[0]));
      const yuksek = Math.max(...uclar.map((u) => u[1])) - Math.min(...uclar.map((u) => u[1]));
      expect(Math.max(genis, yuksek), ad).toBeGreaterThan(0.6);
    }
  });

  it("yandan bakılır; kendi yarenimiz çok iriyse rakibin önünü kapatmaz", () => {
    expect(yanAcisi(1, 1)).toBeGreaterThan(0.9);
    expect(yanAcisi(1, 1)).toBeLessThan(Math.PI / 2);
    expect(yanAcisi(4, 0.5)).toBeGreaterThan(Math.PI / 2);
    expect(yanAcisi(0.5, 5)).toBeLessThan(yanAcisi(1, 1));
  });

  it("devlere alçaktan, küçüklere otların üstünden bakılır", () => {
    expect(dovusEgimi(5)).toBeLessThan(dovusEgimi(0.5));
    expect(dovusEgimi(9)).toBeGreaterThan(0.05);
  });

  it("önü kapalı olan yandan bakılmaz, açıkken en yakın yan seçilir", () => {
    const yakin = dovusYonu(0, 1.1, 0.9, () => 0);
    expect(yakin).toBeCloseTo(1.1);
    const obur = dovusYonu(0, 1.1, 0.9, (s) => (Math.sin(s) > 0 ? 1 : 0));
    expect(Math.sin(obur)).toBeLessThan(0);
    expect(Math.abs(aciFarki(obur, -1.1))).toBeLessThan(0.3);
  });
});
