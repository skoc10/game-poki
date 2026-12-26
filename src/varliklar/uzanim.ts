import { parcaSiniri } from "../kurallar/parcaOlcusu";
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
    // Yalnızca etli parçalar sayılır: burun, göğüs, ayak. Boynuz ve bıyık rakibe değebilir.
    for (const parca of gorunum.parcalar) {
      if (parca.tur === "top" || parca.tur === "boru" || parca.tur === "kutu") uzanim = Math.max(uzanim, parcaSiniri(parca).enCok[2]);
    }
    uzanim = Math.min(uzanim, gorunum.yaricap * AZAMI_ORAN);
    bellek.set(gorunum, uzanim);
  }
  return uzanim;
}
