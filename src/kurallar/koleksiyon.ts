import type { YarenKimligi } from "../veri/yarenler";
import { bilinenGucSayisi, gelistirmeBedeli } from "../veri/gucler";
import { bireyOlustur, dovusebilirMi, iyilestir, zamanGecir, type YarenBireyi } from "./birey";

/** Oyunun başında verilen Yuva Kristali sayısı. */
export const BASLANGIC_KRISTALI = 1;

/** Aynı anda dışarıda, eğitmenin yanında olabilecek yaren sayısı: yoldaş ve destekleri. */
export const SAHA_SINIRI = 3;

/** Arenalardan ve obalardan kazanılan eşyalar. */
export interface Odul {
  kristal?: number;
  sifa?: number;
  /** Güç Özü: yarenlerin güçlerini geliştirmek için harcanır. */
  oz?: number;
}

/** Güç geliştirme isteğinin sonucu. */
export type GelistirmeSonucu = "gelisti" | "ozYetmiyor" | "sonKademe" | "bilinmiyor";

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
  /** Güç Özü sayısı. */
  oz = 0;
  /** Yoldaşın yanında dışarıda duran destek yarenlerin numaraları. */
  private destekNolari: number[] = [];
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

  /**
   * Yoldaşı değiştirir. Dinlenen yaren yoldaş olamaz. Yeni yoldaş destekteyse
   * eski yoldaşla yer değiştirir: eskisi destek olarak dışarıda kalır.
   */
  yoldasYap(no: number): boolean {
    const birey = this.bul(no);
    if (!birey || !dovusebilirMi(birey)) return false;
    const eski = this.yoldas;
    const destekSirasi = this.destekNolari.indexOf(no);
    if (destekSirasi >= 0) {
      if (eski && eski.no !== no && dovusebilirMi(eski)) this.destekNolari[destekSirasi] = eski.no;
      else this.destekNolari.splice(destekSirasi, 1);
    }
    this.yoldasNo = no;
    return true;
  }

  /** Dışarıdaki destek yarenler, çağrıldıkları sırayla. */
  get destekler(): YarenBireyi[] {
    return this.destekNolari.flatMap((no) => this.bul(no) ?? []);
  }

  destekMi(no: number): boolean {
    return this.destekNolari.includes(no);
  }

  /** Dışarıdaki yaren sayısı: yoldaş ve destekleri. */
  get sahadakiSayi(): number {
    return (this.yoldas ? 1 : 0) + this.destekNolari.length;
  }

  /**
   * Yareni yoldaşın yanına destek olarak çağırır. Yoldaşın kendisi, dinlenen
   * yaren ve zaten dışarıda olan çağrılamaz; saha doluysa da çağrılamaz.
   */
  destekCagir(no: number): boolean {
    const birey = this.bul(no);
    if (!birey || !dovusebilirMi(birey)) return false;
    if (no === this.yoldasNo || this.destekNolari.includes(no)) return false;
    if (this.sahadakiSayi >= SAHA_SINIRI) return false;
    this.destekNolari.push(no);
    return true;
  }

  /** Destek yareni kristaline geri alır. Destekte değilse false. */
  destekGeriAl(no: number): boolean {
    const sira = this.destekNolari.indexOf(no);
    if (sira < 0) return false;
    this.destekNolari.splice(sira, 1);
    return true;
  }

  /** Bütün destekleri kristallerine geri alır. */
  destekleriGeriAl(): void {
    this.destekNolari = [];
  }

  /** Destek olarak çağrılabilecek ilk yaren: dışarıda olmayan, dövüşebilen; yoksa null. */
  siradakiDestek(): YarenBireyi | null {
    if (this.sahadakiSayi >= SAHA_SINIRI) return null;
    return (
      this.yarenler.find(
        (yaren) => yaren.no !== this.yoldasNo && !this.destekNolari.includes(yaren.no) && dovusebilirMi(yaren),
      ) ?? null
    );
  }

  /**
   * Yarenin verilen sıradaki gücünü Güç Özü harcayarak bir kademe yükseltir.
   * Yaren o gücü henüz öğrenmediyse ya da güç son kademedeyse yükseltilmez.
   */
  gucGelistir(no: number, sira: number): GelistirmeSonucu {
    const birey = this.bul(no);
    if (!birey || sira < 0 || sira >= bilinenGucSayisi(birey.seviye)) return "bilinmiyor";
    const kademe = birey.gucKademeleri[sira] ?? 1;
    const bedel = gelistirmeBedeli(kademe);
    if (bedel === null) return "sonKademe";
    if (this.oz < bedel) return "ozYetmiyor";
    this.oz -= bedel;
    birey.gucKademeleri[sira] = kademe + 1;
    return "gelisti";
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
    this.oz += odul.oz ?? 0;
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
   * @param dovusenler Şu anda dövüşen yarenlerin numaraları; onların canı kendiliğinden dolmaz.
   */
  zamanGecir(dt: number, ocakta: boolean, dovusenler: ReadonlyArray<number> = []): void {
    for (const yaren of this.yarenler) {
      if (!dovusenler.includes(yaren.no)) zamanGecir(yaren, dt, ocakta);
    }
    // Bayılan destek sahada kalmaz.
    this.destekNolari = this.destekNolari.filter((no) => {
      const birey = this.bul(no);
      return birey !== null && dovusebilirMi(birey);
    });
  }
}
