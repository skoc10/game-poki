import { yumusatma } from "./matematik";

/** Darbe anında akışın hızı; tam sıfır olmaz ki hiçbir hesap sıfıra bölünmesin. */
const DONMA_HIZI = 0.03;

/**
 * Oyunun akış hızı: ağır çekim buradan yönetilir. Güçlü bir darbe ya da
 * bayılma anında akış kısa süreliğine yavaşlar, sonra yumuşakça eski hızına
 * döner. Süreler gerçek saniyedir; oyunun yavaşlamış zamanı değil.
 */
export class ZamanAkisi {
  /** O anki akış hızı: 1 olağan, 0.2 beşte bir hız. */
  olcek = 1;

  private hedef = 1;
  private kalan = 0;
  /** Darbe anının donması: kalan süresi ve bitince dönülecek hız. */
  private donma = 0;
  private donmaOncesi = 1;

  /**
   * Akışı yavaşlatır.
   * @param olcek İstenen hız (0–1). Sürmekte olan daha ağır bir çekim varsa o korunur.
   * @param sure Ağır çekimin süreceği gerçek süre (saniye).
   */
  agirCekim(olcek: number, sure: number): void {
    this.hedef = this.kalan > 0 ? Math.min(this.hedef, olcek) : olcek;
    this.kalan = Math.max(this.kalan, sure);
  }

  /** Akışı bir an için neredeyse durdurur: darbenin indiği kare gözde kalır, vuruş ağır hissedilir. */
  don(sure: number): void {
    if (this.donma <= 0) this.donmaOncesi = this.olcek;
    this.donma = Math.max(this.donma, sure);
  }

  /** Ağır çekim sürüyor mu. */
  get yavas(): boolean {
    return this.kalan > 0;
  }

  /** @param gercekDt Karenin gerçek süresi (saniye). */
  guncelle(gercekDt: number): void {
    if (this.donma > 0) {
      this.donma -= gercekDt;
      this.olcek = this.donma > 0 ? DONMA_HIZI : this.donmaOncesi;
      if (this.donma > 0) return;
    }
    if (this.kalan > 0) {
      this.kalan -= gercekDt;
      // Yavaşlama neredeyse anında oturur; darbe anı kaçmasın.
      this.olcek += (this.hedef - this.olcek) * yumusatma(45, gercekDt);
      return;
    }
    this.hedef = 1;
    this.olcek += (1 - this.olcek) * yumusatma(7, gercekDt);
    if (this.olcek > 0.995) this.olcek = 1;
  }

  /** Akışı hemen olağan hızına döndürür. */
  sifirla(): void {
    this.olcek = 1;
    this.hedef = 1;
    this.kalan = 0;
    this.donma = 0;
  }
}

/** Oyunun tek zaman akışı. */
export const akis = new ZamanAkisi();
