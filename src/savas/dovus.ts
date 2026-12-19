import type { Scene } from "@babylonjs/core";
import type { Dunya } from "../dunya/dunya";
import { hasarUygula, ozellikler } from "../kurallar/birey";
import { elementCarpani } from "../kurallar/element";
import { TEMEL_VURUS_GUCU, dovusHizi, hasarHesapla, vurusAraligi } from "../kurallar/hasar";
import type { Yaren } from "../varliklar/yaren";
import { GucMermisi } from "./gucMermisi";
import { patlama } from "./efektler";

/** Vuruş hamlesi başladıktan bu kadar sonra darbe iner (saniye). */
const DARBE_GECIKMESI = 0.13;
/** Vuruş için rakibe yaklaşılması gereken, yarıçapların üstündeki pay (metre). */
const TEMAS_PAYI = 0.3;

export interface HasarOlayi {
  hedef: Yaren;
  saldiran: Yaren;
  miktar: number;
  /** Element çarpanı: 1'den büyükse etkili, küçükse zayıf. */
  carpan: number;
  /** İmza gücüyle mi verildi. */
  gucle: boolean;
}

export type GucSonucu = "atildi" | "hazirDegil" | "uzak";

interface Taraf {
  yaren: Yaren;
  rakip: Yaren;
  /** Bir sonraki temel vuruşa kalan süre. */
  vurus: number;
  /** İmza gücünün yeniden kullanılmasına kalan süre. */
  guc: number;
  /** Vuruştan sonra geri çekilme süresi. */
  cekilme: number;
  /** Geri çekilirken döndüğü yan: 1 ya da -1. */
  yan: number;
  /** İmza gücünü yalnızca komutla mı atar (oyuncunun yareni). */
  komutlu: boolean;
}

/**
 * İki yaren arasındaki bire bir, gerçek zamanlı dövüş. Yarenler kendi başına
 * konum alır ve temel vuruş yapar; oyuncunun yareni imza gücünü yalnızca
 * komutla, rakip ise kendi kararıyla atar.
 */
export class Dovus {
  bitti = false;
  /** Dövüşü kazanan yaren; bitmediyse ya da yarıda kesildiyse null. */
  kazanan: Yaren | null = null;
  /** Kristal atılırken ya da yaren değiştirilirken dövüş durur. */
  duraklatildi = false;
  /** Son güncellemede verilen hasarlar; okuyan boşaltır. */
  readonly olaylar: HasarOlayi[] = [];

  private readonly taraflar: [Taraf, Taraf];
  private readonly mermiler: GucMermisi[] = [];
  private readonly darbeler: Array<{ taraf: Taraf; kalan: number }> = [];

  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    readonly bizim: Yaren,
    readonly rakip: Yaren,
    private readonly rastgele: () => number = Math.random,
  ) {
    bizim.serbestBirak();
    rakip.serbestBirak();
    this.taraflar = [
      { yaren: bizim, rakip, vurus: 0.3, guc: 0, cekilme: 0, yan: 1, komutlu: true },
      // Rakip dövüşe imza gücüyle başlamaz.
      { yaren: rakip, rakip: bizim, vurus: 0.7, guc: rakip.tur.guc.bekleme * 0.6, cekilme: 0, yan: -1, komutlu: false },
    ];
  }

  /** Oyuncunun yareninin imza gücü ne kadar hazır: 0 yeni kullanıldı, 1 hazır. */
  get gucOrani(): number {
    const taraf = this.taraflar[0];
    return 1 - Math.min(1, taraf.guc / taraf.yaren.tur.guc.bekleme);
  }

  /** Oyuncunun komutu: yareni imza gücünü atar. */
  gucAt(): GucSonucu {
    if (this.bitti || this.duraklatildi) return "hazirDegil";
    return this.gucKullan(this.taraflar[0]);
  }

  guncelle(dt: number): void {
    if (this.bitti) return;

    // Yoldaki güçler duraklamada da ilerler; yoksa havada asılı kalırlar.
    for (let i = this.mermiler.length - 1; i >= 0; i--) {
      const mermi = this.mermiler[i]!;
      mermi.guncelle(dt);
      if (mermi.vardi) this.hasarVer(mermi.atan, mermi.hedef, mermi.atan.tur.guc.guc * mermi.atan.gucCarpani, true);
      if (mermi.vardi || mermi.sondu) this.mermiler.splice(i, 1);
      if (this.bitti) return;
    }
    if (this.duraklatildi) return;

    for (let i = this.darbeler.length - 1; i >= 0; i--) {
      const darbe = this.darbeler[i]!;
      darbe.kalan -= dt;
      if (darbe.kalan > 0) continue;
      this.darbeler.splice(i, 1);
      const { yaren, rakip } = darbe.taraf;
      // Rakip bu arada uzaklaştıysa vuruş boşa gider.
      if (Math.hypot(yaren.x - rakip.x, yaren.z - rakip.z) <= this.temas(darbe.taraf) + 0.6) {
        this.hasarVer(yaren, rakip, TEMEL_VURUS_GUCU, false);
        if (this.bitti) return;
      }
    }

    for (const taraf of this.taraflar) this.tarafGuncelle(taraf, dt);
  }

  /** Dövüşü yarıda keser; kazanan olmaz. */
  kes(): void {
    this.bitti = true;
    this.kapat();
  }

  private kapat(): void {
    for (const mermi of this.mermiler) mermi.kaldir();
    this.mermiler.length = 0;
    this.darbeler.length = 0;
  }

  private temas(taraf: Taraf): number {
    return taraf.yaren.yaricap + taraf.rakip.yaricap + TEMAS_PAYI;
  }

  private tarafGuncelle(taraf: Taraf, dt: number): void {
    const { yaren, rakip } = taraf;
    const hiz = ozellikler(yaren.birey.tur, yaren.birey.seviye).hiz;
    taraf.vurus = Math.max(0, taraf.vurus - dt);
    taraf.guc = Math.max(0, taraf.guc - dt);

    const dx = rakip.x - yaren.x;
    const dz = rakip.z - yaren.z;
    const uzaklik = Math.hypot(dx, dz) || 1e-6;
    const temas = this.temas(taraf);
    const kosu = dovusHizi(hiz);

    if (!taraf.komutlu && taraf.guc <= 0 && uzaklik > temas + 0.8) this.gucKullan(taraf);

    if (taraf.cekilme > 0) {
      // Vuruştan sonra yana doğru geri çekilir; dövüş yerinde saymasın.
      taraf.cekilme -= dt;
      const aci = Math.atan2(-dx, -dz) + taraf.yan * 0.9;
      const mesafe = temas + 1.3;
      yaren.yonlendir(rakip.x + Math.sin(aci) * mesafe, rakip.z + Math.cos(aci) * mesafe, kosu * 0.75);
      yaren.yuzunuDon(rakip.x, rakip.z, true);
    } else if (uzaklik > temas) {
      // Rakibin tam üstüne değil, vuruş mesafesine koşar.
      const dur = temas - 0.12;
      yaren.yonlendir(rakip.x - (dx / uzaklik) * dur, rakip.z - (dz / uzaklik) * dur, kosu);
    } else {
      yaren.yuzunuDon(rakip.x, rakip.z, true);
      if (taraf.vurus <= 0) {
        yaren.model.hamleYap();
        this.darbeler.push({ taraf, kalan: DARBE_GECIKMESI });
        taraf.vurus = vurusAraligi(hiz) * (0.9 + this.rastgele() * 0.2);
        taraf.cekilme = 0.3 + this.rastgele() * 0.3;
        taraf.yan = this.rastgele() < 0.5 ? -1 : 1;
      }
    }
  }

  private gucKullan(taraf: Taraf): GucSonucu {
    const { yaren, rakip } = taraf;
    const guc = yaren.tur.guc;
    if (taraf.guc > 0 || yaren.baygin) return "hazirDegil";
    if (Math.hypot(rakip.x - yaren.x, rakip.z - yaren.z) > guc.menzil) return "uzak";
    yaren.yon = Math.atan2(rakip.x - yaren.x, rakip.z - yaren.z);
    yaren.model.hamleYap();
    this.mermiler.push(new GucMermisi(this.sahne, this.dunya, yaren, rakip, guc.efekt));
    // Rakip gücünü biraz düzensiz aralıklarla atar ki ezberlenmesin.
    taraf.guc = guc.bekleme * (taraf.komutlu ? 1 : 1.1 + this.rastgele() * 0.5);
    return "atildi";
  }

  private hasarVer(saldiran: Yaren, hedef: Yaren, guc: number, gucle: boolean): void {
    if (hedef.baygin || this.bitti) return;
    const saldiranOzellik = ozellikler(saldiran.birey.tur, saldiran.birey.seviye);
    const hedefOzellik = ozellikler(hedef.birey.tur, hedef.birey.seviye);
    // Element üstünlüğü yalnızca imza gücünde sayılır; temel vuruş elementsizdir.
    const carpan = gucle ? elementCarpani(saldiran.tur.element, hedef.tur.element) : 1;
    const miktar = hasarHesapla({
      guc,
      saldiri: saldiranOzellik.saldiri,
      savunma: hedefOzellik.savunma,
      carpan,
      oynaklik: this.rastgele(),
    });
    const bayildi = hasarUygula(hedef.birey, miktar);
    hedef.model.sarsil();
    if (!gucle) {
      const orta = hedef.govdeOrtasi;
      patlama(this.sahne, orta.x, orta.y, orta.z, [1, 0.96, 0.8], 8, 0.7);
    }
    this.olaylar.push({ hedef, saldiran, miktar, carpan, gucle });
    if (bayildi) {
      hedef.bayil();
      this.bitti = true;
      this.kazanan = saldiran;
      this.kapat();
    }
  }
}
