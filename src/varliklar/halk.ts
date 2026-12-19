import type { Scene } from "@babylonjs/core";
import type { Dunya } from "../dunya/dunya";
import { bekciYeri, kadroYeri } from "../dunya/yapiDuzeni";
import { bireyOlustur, iyilestir } from "../kurallar/birey";
import { ARENALAR, OBALAR, type ArenaTanimi, type ObaTanimi } from "../veri/yerler";
import { YAREN_TURLERI } from "../veri/yarenler";
import { Kisi } from "./kisi";
import { Yaren } from "./yaren";

/** Bir kişiyle konuşmak için ona bu kadar yaklaşmak gerekir (metre). */
const KONUSMA_MESAFESI = 2.6;
/** Arena yarenleri bu kadar uzaktayken çizilmez (metre). */
const GORUS_MESAFESI = 64;
/** Arena yarenleri, oyuncu bu kadar yakındayken ona bakar (metre). */
const ILGI_MESAFESI = 13;

/** Bir obanın ev sahibi. */
export interface ObaSakini {
  oba: ObaTanimi;
  kisi: Kisi;
  /** Armağanını verdi mi. */
  hediyeVerildi: boolean;
}

/** Bir arenanın bekçisi ve yarenleri. */
export interface ArenaSahnesi {
  arena: ArenaTanimi;
  bekci: Kisi;
  /** Arenanın yarenleri, dövüş sırasıyla. */
  kadro: Yaren[];
  /** Oyuncunun bu arenayı kaç kez kazandığı. */
  kazanma: number;
  /** Yarenlerin iyileşip yerlerine dönmesine kalan süre; 0 ise beklemiyorlar. */
  toparlanma: number;
}

export type Muhatap = { tur: "sakin"; kisi: Kisi; sakin: ObaSakini } | { tur: "bekci"; kisi: Kisi; sahne: ArenaSahnesi };

/** Obaların ev sahipleri, arenaların bekçileri ve arena yarenleri. */
export class Halk {
  readonly sakinler: ObaSakini[];
  readonly arenalar: ArenaSahnesi[];

  constructor(sahne: Scene, dunya: Dunya) {
    this.sakinler = OBALAR.map((oba) => ({
      oba,
      kisi: new Kisi(sahne, dunya, oba.evSahibi),
      hediyeVerildi: false,
    }));

    this.arenalar = ARENALAR.map((arena) => {
      const kadro = arena.kadro.map((uye, sira) => {
        const yer = kadroYeri(arena, sira);
        const yaren = new Yaren(sahne, dunya, YAREN_TURLERI[uye.tur], yer.x, yer.z, yer.yon, 0, {
          birey: bireyOlustur(0, uye.tur, uye.seviye),
          zamanKaymasi: sira * 1.7,
        });
        yaren.serbestBirak();
        return yaren;
      });
      const bekci = new Kisi(sahne, dunya, { ad: arena.bekci.ad, kilik: "bekci", ...bekciYeri(arena) });
      return { arena, bekci, kadro, kazanma: 0, toparlanma: 0 };
    });
  }

  /**
   * Kişileri ve arena yarenlerini bir kare ilerletir.
   * @param dovusen Şu anda dövüşen arena yareni; onu dövüş yönlendirir.
   */
  guncelle(dt: number, zaman: number, oyuncu: { x: number; z: number }, dovusen: Yaren | null): void {
    for (const sakin of this.sakinler) sakin.kisi.guncelle(dt, zaman, oyuncu);

    for (const sahne of this.arenalar) {
      sahne.bekci.guncelle(dt, zaman, oyuncu);
      if (sahne.toparlanma > 0) {
        sahne.toparlanma -= dt;
        if (sahne.toparlanma <= 0) this.kadroyuTopla(sahne);
      }
      const uzaklik = Math.hypot(oyuncu.x - sahne.arena.x, oyuncu.z - sahne.arena.z);
      for (const yaren of sahne.kadro) {
        yaren.etkin = uzaklik < GORUS_MESAFESI;
        if (yaren !== dovusen && !yaren.baygin && uzaklik < ILGI_MESAFESI) yaren.yuzunuDon(oyuncu.x, oyuncu.z);
        yaren.guncelle(dt, oyuncu);
      }
    }
  }

  /** Oyuncunun konuşabileceği kadar yakınındaki kişi. */
  yakindaki(oyuncu: { x: number; z: number }): Muhatap | null {
    let enYakin = KONUSMA_MESAFESI;
    let bulunan: Muhatap | null = null;
    const dene = (aday: Muhatap): void => {
      const uzaklik = Math.hypot(aday.kisi.x - oyuncu.x, aday.kisi.z - oyuncu.z);
      if (uzaklik < enYakin) {
        enYakin = uzaklik;
        bulunan = aday;
      }
    };
    for (const sakin of this.sakinler) dene({ tur: "sakin", kisi: sakin.kisi, sakin });
    for (const sahne of this.arenalar) dene({ tur: "bekci", kisi: sahne.bekci, sahne });
    return bulunan;
  }

  /** Arena yarenlerini iyileştirir ve bekledikleri yerlere geri koyar. */
  kadroyuTopla(sahne: ArenaSahnesi): void {
    sahne.toparlanma = 0;
    sahne.kadro.forEach((yaren, sira) => {
      const yer = kadroYeri(sahne.arena, sira);
      iyilestir(yaren.birey);
      yaren.ayil();
      yaren.serbestBirak();
      yaren.isinla(yer.x, yer.z);
      yaren.yon = yer.yon;
    });
  }

  /** Oyuncunun henüz kazanmadığı ilk arena; hepsini kazandıysa null. */
  siradakiArena(): ArenaSahnesi | null {
    return this.arenalar.find((sahne) => sahne.kazanma === 0) ?? null;
  }
}
