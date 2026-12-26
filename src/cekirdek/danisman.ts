import type { Arayuz } from "../arayuz/arayuz";
import type { YarenBireyi } from "../kurallar/birey";
import { TAHMIN_YAZISI, karsilastir } from "../kurallar/karsilastirma";
import type { Yaren } from "../varliklar/yaren";
import { ELEMENTLER } from "../veri/elementler";
import { bilinenGucSayisi, turunGucleri } from "../veri/gucler";

/** Danışman bu uzaklıktaki yareni inceler (metre, gövdenin kenarına). */
const INCELEME_MESAFESI = 13;
/** Yaren bu kadar süre hedefte kalınca panel açılır; başını çevirirken yanıp sönmesin (saniye). */
const KARARLILIK = 0.6;
/** Panelin yenilenme aralığı; canlar değiştikçe tahmin de değişir (saniye). */
const YENILEME = 0.5;

/**
 * Tabletteki danışman: yaklaşılan yarenin güçlerini yazar, onu oyuncunun
 * yarenleriyle karşılaştırır, kazanma şansını ve ne yapılacağını önerir.
 */
export class Danisman {
  private hedef: Yaren | null = null;
  private sure = 0;
  private yenileme = 0;

  constructor(private readonly arayuz: Arayuz) {}

  /**
   * @param hedef İncelenecek yabanıl yaren; danışman gerekmiyorsa null.
   * @param uzaklik Oyuncunun ona uzaklığı (metre).
   * @param sahadakiler Dövüşe girecekler; ilki yoldaştır.
   */
  guncelle(
    dt: number,
    hedef: Yaren | null,
    uzaklik: number,
    sahadakiler: readonly YarenBireyi[],
    koleksiyon: readonly YarenBireyi[],
  ): void {
    const uygun = hedef && sahadakiler.length > 0 && uzaklik < INCELEME_MESAFESI ? hedef : null;
    if (uygun !== this.hedef) {
      this.hedef = uygun;
      this.sure = 0;
      this.yenileme = 0;
      if (!uygun) this.arayuz.danismanGoster(null);
    }
    if (!uygun) return;
    this.sure += dt;
    if (this.sure < KARARLILIK) return;
    this.yenileme -= dt;
    if (this.yenileme > 0) return;
    this.yenileme = YENILEME;

    const rakip = uygun.birey;
    const sonuc = karsilastir(sahadakiler, koleksiyon, rakip);
    const element = ELEMENTLER[uygun.tur.element];
    this.arayuz.danismanGoster({
      baslik: `${uygun.ad} · ${element.ad}`,
      gucler: turunGucleri(uygun.tur)
        .slice(0, bilinenGucSayisi(rakip.seviye))
        .map((guc) => guc.ad)
        .join(" · "),
      yuzde: Math.round(sonuc.olasilik * 100),
      tahmin: sonuc.tahmin,
      tahminYazisi: TAHMIN_YAZISI[sonuc.tahmin],
      guclu: sonuc.guclu,
      zayif: sonuc.zayif,
      oneri: sonuc.oneri,
    });
  }

  /** Paneli hemen kapatır: dövüş ya da yolculuk başlarken çağrılır. */
  kapat(): void {
    this.hedef = null;
    this.arayuz.danismanGoster(null);
  }
}
