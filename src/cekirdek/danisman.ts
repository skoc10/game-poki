import type { Arayuz } from "../arayuz/arayuz";
import type { YarenBireyi } from "../kurallar/birey";
import { TAHMIN_YAZISI, danismanMetni, karsilastir } from "../kurallar/karsilastirma";
import type { Yaren } from "../varliklar/yaren";
import { ELEMENTLER } from "../veri/elementler";
import { bilinenGucSayisi, turunGucleri } from "../veri/gucler";
import { seslendirme } from "./seslendirme";

/** Danışman bu uzaklıktaki yareni inceler (metre, gövdenin kenarına). */
const INCELEME_MESAFESI = 13;
/** Yaren bu kadar süre hedefte kalınca konuşmaya başlar; başını çevirirken konuşmasın (saniye). */
const KARARLILIK = 0.6;
/** Panelin yenilenme aralığı; canlar değiştikçe tahmin de değişir (saniye). */
const YENILEME = 0.5;

/**
 * Tabletteki danışman: yaklaşılan yarenin güçlerini söyler, onu oyuncunun
 * yarenleriyle karşılaştırır, kazanma şansını ve ne yapılacağını önerir.
 */
export class Danisman {
  private hedef: Yaren | null = null;
  private sure = 0;
  private yenileme = 0;
  /** Bir kez anlatılan yaren her yaklaşmada yeniden anlatılmaz. */
  private readonly anlatilanlar = new WeakSet<Yaren>();
  private sonMetin = "";

  constructor(private readonly arayuz: Arayuz) {}

  /**
   * @param hedef İncelenecek yabanıl yaren; danışmanın susması gerekiyorsa null.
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
    this.sonMetin = danismanMetni(rakip, sahadakiler[0]!, sonuc);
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
      sesAcik: seslendirme.acik,
    });
    if (!this.anlatilanlar.has(uygun)) {
      this.anlatilanlar.add(uygun);
      seslendirme.konus(this.sonMetin);
    }
  }

  /** Son incelenen yareni yeniden anlatır. */
  tekrarla(): void {
    if (!this.sonMetin) this.arayuz.bildir("Danışman için bir yarene yaklaş");
    else if (!seslendirme.hazir) this.arayuz.bildir("Bu aygıtta Türkçe konuşma sesi yok; danışman yazarak anlatır");
    else {
      if (!seslendirme.acik) this.sesiDegistir();
      seslendirme.konus(this.sonMetin);
    }
  }

  sesiDegistir(): void {
    seslendirme.acik = !seslendirme.acik;
    if (!seslendirme.acik) seslendirme.sus();
    this.yenileme = 0;
    this.arayuz.bildir(seslendirme.acik ? "Danışmanın sesi açık" : "Danışmanın sesi kapalı; yazarak anlatır");
  }

  /** Dövüş başlarken susar, panelini kapatır. */
  sus(): void {
    seslendirme.sus();
    this.hedef = null;
    this.arayuz.danismanGoster(null);
  }
}
