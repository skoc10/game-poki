import { seslenis, sesTonu, type Duygu, type SesTonu } from "../kurallar/seslenis";
import type { Yaren } from "../varliklar/yaren";
import { ses } from "./ses";

/** Bu uzaklıktan ötedeki yarenin sesi duyulmaz (metre). */
const DUYULMA_MESAFESI = 46;
/** Yanına gelinen yaren bu süre geçmeden yeniden selam vermez (saniye). */
const SELAM_ARALIGI = 45;
/** Yabandaki yarenlerin kendi kendine seslenmeleri arasındaki en kısa ve en uzun süre (saniye). */
const SOHBET_ARALIGI = [5, 12] as const;
/** Bu kadar yakındaki yarenlerin mırıltısı duyulur (metre). */
const SOHBET_MESAFESI = 30;
/** Konuşma sesinin takılıp kaldığı sayılan süre (saniye). */
const AZAMI_SOZ = 4;

/** Önce söylenmesi gerekenler: öfke ve acı mırıltıyı keser. */
const ONCELIK: Record<Duygu, number> = { sohbet: 0, selam: 1, sevinc: 2, meydan: 3, aci: 3, guc: 4, bitkin: 5 };

interface Bekleyen {
  yaren: Yaren;
  duygu: Duygu;
  kalan: number;
}

/**
 * Yarenlerin sesi: her yaren kendi adını söyler. Aygıtta Türkçe konuşma sesi
 * varsa ad onunla, yarenin boyuna göre inceltilip kalınlaştırılarak söylenir;
 * yoksa ses motoru adı harf harf kendisi üretir.
 */
class YarenSesi {
  acik = true;
  /** Yaren seslenince çağrılır; söz başının üstünde yazıyla da gösterilir. */
  duyulunca: ((yaren: Yaren, soz: string) => void) | null = null;

  private turkceSes: SpeechSynthesisVoice | null = null;
  private readonly bekleyenler: Bekleyen[] = [];
  private readonly selamlar = new WeakMap<Yaren, number>();
  private zaman = 0;
  private sohbet = 4;
  /** Süren sözün önceliği ve biteceği an. */
  private suren = { oncelik: -1, bitis: 0 };
  /** Motora verilen son söz. */
  private sonSoz: SpeechSynthesisUtterance | null = null;
  /** Motor var ama sözü başlatmadan bitiriyor: kimi gömülü tarayıcı böyledir. */
  private motorSuskun = false;

  constructor() {
    if (!this.konusulabilir) return;
    this.sesSec();
    // Ses listesi çoğu tarayıcıda sonradan dolar.
    speechSynthesis.addEventListener?.("voiceschanged", () => this.sesSec());
  }

  private get konusulabilir(): boolean {
    return typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
  }

  private sesSec(): void {
    const turkceler = speechSynthesis.getVoices().filter((aday) => /^tr\b/i.test(aday.lang));
    // Yalnızca aygıtın kendi sesi: internete metin göndermez, hemen konuşur.
    this.turkceSes = turkceler.find((aday) => aday.localService) ?? null;
  }

  /** Yarenlerin seslerini açar ya da kapatır. */
  degistir(): boolean {
    this.acik = !this.acik;
    if (!this.acik) {
      this.bekleyenler.length = 0;
      this.sonSoz = null;
      if (this.konusulabilir) speechSynthesis.cancel();
    }
    return this.acik;
  }

  /**
   * Yaren adını söyler.
   * @param gecikme Söylemeden önce beklenen süre (saniye).
   */
  seslen(yaren: Yaren, duygu: Duygu, gecikme = 0): void {
    if (gecikme > 0) this.bekleyenler.push({ yaren, duygu, kalan: gecikme });
    else this.soyle(yaren, duygu);
  }

  /** Yanına gelinen yaren selam verir; az önce verdiyse susar. */
  selamla(yaren: Yaren): void {
    const son = this.selamlar.get(yaren);
    if (son !== undefined && this.zaman - son < SELAM_ARALIGI) return;
    // Başkası konuşurken söyleyemediyse selamı yanmaz; sıra gelince söyler.
    if (this.soyle(yaren, "selam")) this.selamlar.set(yaren, this.zaman);
  }

  /**
   * Her karede, gerçek zamanla çağrılır.
   * @param cevredekiler Yakında olup kendi kendine seslenebilecek yarenler; boşsa kimse mırıldanmaz.
   */
  guncelle(dt: number, cevredekiler: readonly Yaren[]): void {
    this.zaman += dt;
    for (let i = this.bekleyenler.length - 1; i >= 0; i--) {
      const bekleyen = this.bekleyenler[i]!;
      bekleyen.kalan -= dt;
      if (bekleyen.kalan > 0) continue;
      this.bekleyenler.splice(i, 1);
      this.soyle(bekleyen.yaren, bekleyen.duygu);
    }
    this.sohbet -= dt;
    if (this.sohbet > 0) return;
    this.sohbet = SOHBET_ARALIGI[0] + Math.random() * (SOHBET_ARALIGI[1] - SOHBET_ARALIGI[0]);
    const yakinlar = cevredekiler.filter(
      (yaren) => yaren.etkin && !yaren.baygin && ses.uzaklik(yaren.x, yaren.z) < SOHBET_MESAFESI,
    );
    const konusan = yakinlar[Math.floor(Math.random() * yakinlar.length)];
    if (konusan) this.soyle(konusan, "sohbet");
  }

  /** @returns Söyleyebildiyse true. */
  private soyle(yaren: Yaren, duygu: Duygu): boolean {
    if (!this.acik || !yaren.etkin) return false;
    const uzaklik = ses.uzaklik(yaren.x, yaren.z);
    if (uzaklik > DUYULMA_MESAFESI) return false;
    const oncelik = ONCELIK[duygu];
    const suruyor = this.zaman < this.suren.bitis;
    if (suruyor && oncelik <= this.suren.oncelik) return false;

    const soz = seslenis(yaren.ad, duygu, Math.random());
    const ton = sesTonu(yaren.tur.kimlik, yaren.boy, duygu);
    let sure: number;
    if (this.turkceSes && !this.motorSuskun) {
      if (suruyor) speechSynthesis.cancel();
      const sozler = new SpeechSynthesisUtterance(soz);
      sozler.voice = this.turkceSes;
      sozler.lang = this.turkceSes.lang;
      sozler.pitch = ton.perde;
      sozler.rate = ton.hiz;
      sozler.volume = Math.min(1, ton.siddet / (1 + Math.pow(uzaklik / 15, 2)));
      let basladi = false;
      sozler.onstart = () => {
        basladi = true;
      };
      sozler.onend = () => {
        if (basladi) this.suren.bitis = 0;
        else if (this.sonSoz === sozler) this.kendiSesineGec(yaren, soz, ton);
      };
      sozler.onerror = (olay) => {
        // Daha önemli bir söz araya girdiyse susturulmuştur; motorun kusuru değildir.
        if (olay.error === "canceled" || olay.error === "interrupted") return;
        if (this.sonSoz === sozler) this.kendiSesineGec(yaren, soz, ton);
      };
      this.sonSoz = sozler;
      speechSynthesis.speak(sozler);
      sure = AZAMI_SOZ;
      // Adın altından gelen kısa hırıltı, sesi insandan çok yaratığa benzetir.
      if (duygu !== "sohbet") ses.konumda(yaren.x, yaren.z, () => ses.girtlak(yaren.boy, ton.siddet));
    } else {
      sure = this.uret(yaren, soz, ton);
    }
    this.suren = { oncelik, bitis: this.zaman + sure };
    yaren.model.seslen(duygu === "bitkin" ? 0 : Math.min(1.1, 0.25 + soz.length * 0.06));
    this.duyulunca?.(yaren, soz);
    return true;
  }

  /** Aygıtın konuşma motoru sözü hiç başlatmadı: bundan sonra adları oyun kendisi üretir. */
  private kendiSesineGec(yaren: Yaren, soz: string, ton: SesTonu): void {
    this.motorSuskun = true;
    this.suren.bitis = this.zaman + (this.acik ? this.uret(yaren, soz, ton) : 0);
  }

  /** Adı oyunun ses motoruyla, yarenin olduğu yerden söyler; süresini verir (saniye). */
  private uret(yaren: Yaren, soz: string, ton: SesTonu): number {
    let sure = 0;
    ses.konumda(yaren.x, yaren.z, () => {
      sure = ses.adSoyle(soz, ton, yaren.boy);
    });
    return sure;
  }
}

/** Oyundaki bütün yarenlerin sesi. */
export const yarenSesi = new YarenSesi();
