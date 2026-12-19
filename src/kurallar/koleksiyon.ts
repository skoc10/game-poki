import type { YarenKimligi } from "../veri/yarenler";
import { bireyOlustur, dovusebilirMi, iyilestir, zamanGecir, type YarenBireyi } from "./birey";

/** Oyunun başında verilen Yuva Kristali sayısı. */
export const BASLANGIC_KRISTALI = 1;

/** Arenalardan ve obalardan kazanılan eşyalar. */
export interface Odul {
  kristal?: number;
  sifa?: number;
}

/**
 * Oyuncunun kazandığı bütün yarenler ve çantası. Yarenlerden biri yoldaştır:
 * dışarıda, oyuncunun yanında yürür ve dövüşe o girer.
 */
export class Koleksiyon {
  readonly yarenler: YarenBireyi[] = [];
  /** Boş Yuva Kristali sayısı. */
  kristal = BASLANGIC_KRISTALI;
  /** Şifa meyvesi sayısı. */
  sifa = 0;
  private yoldasNo: number | null = null;
  private sonrakiNo = 1;

  get sayi(): number {
    return this.yarenler.length;
  }

  get yoldas(): YarenBireyi | null {
    return this.yarenler.find((yaren) => yaren.no === this.yoldasNo) ?? null;
  }

  bul(no: number): YarenBireyi | null {
    return this.yarenler.find((yaren) => yaren.no === no) ?? null;
  }

  /** Koleksiyona yeni bir yaren ekler; ilk eklenen yoldaş olur. */
  yeni(tur: YarenKimligi, seviye: number): YarenBireyi {
    return this.ekle(bireyOlustur(0, tur, seviye));
  }

  /** Var olan bir yareni (yakalanan yabanıl yaren) seviyesi ve canıyla koleksiyona katar. */
  ekle(birey: YarenBireyi): YarenBireyi {
    birey.no = this.sonrakiNo++;
    this.yarenler.push(birey);
    this.yoldasNo ??= birey.no;
    return birey;
  }

  /** Yoldaşı değiştirir. Dinlenen yaren yoldaş olamaz. */
  yoldasYap(no: number): boolean {
    const birey = this.bul(no);
    if (!birey || !dovusebilirMi(birey)) return false;
    this.yoldasNo = no;
    return true;
  }

  /** Dövüşebilecek durumdaki yaren sayısı. */
  get dovusebilenSayisi(): number {
    return this.yarenler.filter(dovusebilirMi).length;
  }

  /** Yoldaştan sonra gelen, dövüşebilecek ilk yaren; yoksa null. */
  siradaki(): YarenBireyi | null {
    const adet = this.yarenler.length;
    const bas = this.yarenler.findIndex((yaren) => yaren.no === this.yoldasNo);
    for (let i = 1; i <= adet; i++) {
      const aday = this.yarenler[(bas + i + adet) % adet]!;
      if (aday.no !== this.yoldasNo && dovusebilirMi(aday)) return aday;
    }
    return null;
  }

  /** Kristali yarene verir: bir kristal harcanır. Kristal yoksa false. */
  kristalHarca(): boolean {
    if (this.kristal <= 0) return false;
    this.kristal--;
    return true;
  }

  odulAl(odul: Odul): void {
    this.kristal += odul.kristal ?? 0;
    this.sifa += odul.sifa ?? 0;
  }

  /** Bir şifa meyvesi yedirir. Meyve yoksa ya da yarenin ihtiyacı yoksa false. */
  sifaKullan(no: number): boolean {
    const birey = this.bul(no);
    if (!birey || this.sifa <= 0) return false;
    if (dovusebilirMi(birey) && birey.can >= bireyOlustur(0, birey.tur, birey.seviye).can) return false;
    this.sifa--;
    iyilestir(birey);
    return true;
  }

  /**
   * Dövüş dışında geçen süreyi bütün yarenlere işler.
   * @param dovusenNo Şu anda dövüşen yaren; onun canı kendiliğinden dolmaz.
   */
  zamanGecir(dt: number, ocakta: boolean, dovusenNo: number | null = null): void {
    for (const yaren of this.yarenler) {
      if (yaren.no !== dovusenNo) zamanGecir(yaren, dt, ocakta);
    }
  }
}
