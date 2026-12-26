import type { YarenGorunumu } from "../veri/yarenler";

/** Boynuz, hortum gibi ince uzantılar gövdenin bu katından sonra sayılmaz; rakibe değebilirler. */
const AZAMI_ORAN = 2.3;

const bellek = new WeakMap<YarenGorunumu, number>();

/**
 * Yarenin gövdesinin ortasından burnuna kadar olan uzaklık (ölçeksiz metre).
 * Yakın dövüşte iki yaren bu uzaklığa göre karşı karşıya durur; yoksa
 * uzun burunlu olanlar birbirinin içine girer.
 */
export function onUzanim(gorunum: YarenGorunumu): number {
  let uzanim = bellek.get(gorunum);
  if (uzanim === undefined) {
    uzanim = gorunum.yaricap;
    const govde = gorunum.eklemler.govde[2];
    for (const parca of gorunum.parcalar) {
      const ad = parca.eklem ?? "govde";
      const eklem = ad === "govde" ? govde : govde + (gorunum.eklemler[ad]?.[2] ?? 0);
      const egim = parca.donus?.[0] ?? 0;
      const yari = (parca.boyut[2] * Math.abs(Math.cos(egim)) + parca.boyut[1] * Math.abs(Math.sin(egim))) / 2;
      uzanim = Math.max(uzanim, eklem + parca.konum[2] + yari);
    }
    uzanim = Math.min(uzanim, gorunum.yaricap * AZAMI_ORAN);
    bellek.set(gorunum, uzanim);
  }
  return uzanim;
}
