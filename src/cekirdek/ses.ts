/**
 * Oyunun sesleri. Hiçbiri dosya değildir: hepsi tarayıcının ses motorunda
 * (Web Audio) salınıcılar ve süzülmüş gürültüyle o anda üretilir.
 *
 * Tarayıcılar, kullanıcı bir tuşa ya da düğmeye basmadan ses çalmaya izin
 * vermez; `hazirla` ilk girdide çağrılır. O ana kadar istenen sesler yutulur.
 */

type Dalga = OscillatorType;

interface Ton {
  /** Başlangıç ve bitiş frekansı (Hz). */
  frekans: readonly [number, number];
  sure: number;
  dalga?: Dalga;
  siddet?: number;
  /** Sesin başlamasına kadar beklenen süre (saniye). */
  gecikme?: number;
}

interface Hisirti {
  sure: number;
  /** Süzgecin başlangıç ve bitiş frekansı (Hz). */
  suzgec: readonly [number, number];
  siddet?: number;
  gecikme?: number;
  /** Süzgeç türü: alçak geçiren boğuk, bant geçiren ıslık gibi, yüksek geçiren cızırtılıdır. */
  tur?: BiquadFilterType;
}

export type GucSesi = "cark" | "top" | "diken" | "hilal";

class SesMotoru {
  private baglam: AudioContext | null = null;
  private cikis: GainNode | null = null;
  private gurultu: AudioBuffer | null = null;
  /** Ağır çekimde sesler de pesleşir: 1 olağan hız. */
  private hiz = 1;
  private kapali = false;

  /** Ses motorunu açar; bir kullanıcı girdisinin içinden çağrılmalıdır. */
  hazirla(): void {
    if (this.kapali) return;
    try {
      if (!this.baglam) {
        const Baglam = window.AudioContext;
        if (!Baglam) {
          this.kapali = true;
          return;
        }
        this.baglam = new Baglam();
        this.cikis = this.baglam.createGain();
        this.cikis.gain.value = 0.55;
        // Üst üste binen sesler bozulmasın diye çıkış sıkıştırılır.
        const sikistirici = this.baglam.createDynamicsCompressor();
        this.cikis.connect(sikistirici);
        sikistirici.connect(this.baglam.destination);

        const uzunluk = this.baglam.sampleRate;
        this.gurultu = this.baglam.createBuffer(1, uzunluk, this.baglam.sampleRate);
        const veri = this.gurultu.getChannelData(0);
        for (let i = 0; i < uzunluk; i++) veri[i] = Math.random() * 2 - 1;
      }
      if (this.baglam.state === "suspended") void this.baglam.resume().catch(() => {});
    } catch {
      this.kapali = true;
    }
  }

  /** Oyunun akış hızı; ağır çekimde sesler de uzar ve pesleşir. */
  hizAyarla(hiz: number): void {
    this.hiz = Math.min(1, Math.max(0.35, hiz));
  }

  private ton({ frekans, sure, dalga = "sine", siddet = 0.3, gecikme = 0 }: Ton): void {
    const baglam = this.baglam;
    if (!baglam || !this.cikis || baglam.state !== "running") return;
    const bas = baglam.currentTime + gecikme / this.hiz;
    const uzunluk = sure / this.hiz;
    const salinici = baglam.createOscillator();
    salinici.type = dalga;
    salinici.frequency.setValueAtTime(frekans[0] * this.hiz, bas);
    salinici.frequency.exponentialRampToValueAtTime(Math.max(20, frekans[1] * this.hiz), bas + uzunluk);
    const kazanc = baglam.createGain();
    kazanc.gain.setValueAtTime(0.0001, bas);
    kazanc.gain.exponentialRampToValueAtTime(siddet, bas + Math.min(0.012, uzunluk * 0.2));
    kazanc.gain.exponentialRampToValueAtTime(0.0001, bas + uzunluk);
    salinici.connect(kazanc);
    kazanc.connect(this.cikis);
    salinici.start(bas);
    salinici.stop(bas + uzunluk + 0.02);
  }

  private hisirti({ sure, suzgec, siddet = 0.3, gecikme = 0, tur = "bandpass" }: Hisirti): void {
    const baglam = this.baglam;
    if (!baglam || !this.cikis || !this.gurultu || baglam.state !== "running") return;
    const bas = baglam.currentTime + gecikme / this.hiz;
    const uzunluk = sure / this.hiz;
    const kaynak = baglam.createBufferSource();
    kaynak.buffer = this.gurultu;
    kaynak.loop = true;
    const suzgecDugumu = baglam.createBiquadFilter();
    suzgecDugumu.type = tur;
    suzgecDugumu.Q.value = 0.9;
    suzgecDugumu.frequency.setValueAtTime(suzgec[0] * this.hiz, bas);
    suzgecDugumu.frequency.exponentialRampToValueAtTime(Math.max(30, suzgec[1] * this.hiz), bas + uzunluk);
    const kazanc = baglam.createGain();
    kazanc.gain.setValueAtTime(0.0001, bas);
    kazanc.gain.exponentialRampToValueAtTime(siddet, bas + Math.min(0.015, uzunluk * 0.2));
    kazanc.gain.exponentialRampToValueAtTime(0.0001, bas + uzunluk);
    kaynak.connect(suzgecDugumu);
    suzgecDugumu.connect(kazanc);
    kazanc.connect(this.cikis);
    kaynak.start(bas, Math.random() * 0.5);
    kaynak.stop(bas + uzunluk + 0.02);
  }

  /** Temel vuruş: kısa, tok bir darbe. */
  vurus(): void {
    this.ton({ frekans: [190, 60], sure: 0.12, dalga: "triangle", siddet: 0.5 });
    this.hisirti({ sure: 0.08, suzgec: [1800, 500], siddet: 0.32 });
  }

  /** İmza gücü için güç toplama: yükselen bir uğultu. */
  gucToplama(): void {
    this.ton({ frekans: [140, 620], sure: 0.4, dalga: "sawtooth", siddet: 0.12 });
    this.hisirti({ sure: 0.4, suzgec: [400, 3200], siddet: 0.14 });
  }

  /** İmza gücünün fırlatılması; her biçimin sesi başkadır. */
  gucAtisi(bicim: GucSesi): void {
    if (bicim === "cark") {
      // Su çarkı: şırıltı ve dönen bir vınlama.
      this.hisirti({ sure: 0.5, suzgec: [2600, 700], siddet: 0.34 });
      this.ton({ frekans: [320, 180], sure: 0.45, dalga: "sine", siddet: 0.2 });
    } else if (bicim === "top") {
      // Ateş ya da taş topu: boğuk bir "vuuf".
      this.hisirti({ sure: 0.4, suzgec: [900, 200], siddet: 0.42, tur: "lowpass" });
      this.ton({ frekans: [150, 70], sure: 0.35, dalga: "sawtooth", siddet: 0.18 });
    } else if (bicim === "diken") {
      // Dikenler: art arda üç kısa ıslık.
      for (let i = 0; i < 3; i++) this.hisirti({ sure: 0.09, suzgec: [5200, 2400], siddet: 0.24, gecikme: i * 0.05 });
    } else {
      // Rüzgâr hilali: uzun, tiz bir ıslık.
      this.hisirti({ sure: 0.45, suzgec: [1200, 5200], siddet: 0.3 });
      this.ton({ frekans: [900, 1500], sure: 0.3, dalga: "sine", siddet: 0.08 });
    }
  }

  /** İmza gücünün hedefe çarpması; etkiliyse daha sert ve parlak. */
  gucCarpmasi(etki: "etkili" | "zayif" | "olagan"): void {
    const sert = etki === "etkili" ? 1.35 : etki === "zayif" ? 0.6 : 1;
    this.ton({ frekans: [120 * sert, 38], sure: 0.38, dalga: "sine", siddet: 0.62 * Math.min(1, sert) });
    this.hisirti({ sure: 0.3, suzgec: [3000 * sert, 260], siddet: 0.5 * Math.min(1.1, sert), tur: "lowpass" });
    if (etki === "etkili") this.ton({ frekans: [1500, 2600], sure: 0.22, dalga: "triangle", siddet: 0.2, gecikme: 0.03 });
    if (etki === "zayif") this.ton({ frekans: [300, 220], sure: 0.14, dalga: "square", siddet: 0.07 });
  }

  /** Bir yarenin bayılması: düşen bir ses ve yere çarpma. */
  bayilma(): void {
    this.ton({ frekans: [520, 90], sure: 0.7, dalga: "triangle", siddet: 0.3 });
    this.ton({ frekans: [90, 40], sure: 0.3, dalga: "sine", siddet: 0.5, gecikme: 0.55 });
    this.hisirti({ sure: 0.25, suzgec: [700, 150], siddet: 0.3, gecikme: 0.55, tur: "lowpass" });
  }

  /** Yuva Kristali'nin fırlatılması. */
  kristalAtisi(): void {
    this.hisirti({ sure: 0.3, suzgec: [900, 3600], siddet: 0.22 });
    this.ton({ frekans: [700, 1300], sure: 0.25, dalga: "sine", siddet: 0.12 });
  }

  /** Kristalin yareni içine çekmesi. */
  kristalCekisi(): void {
    this.ton({ frekans: [300, 1700], sure: 0.4, dalga: "sine", siddet: 0.22 });
    this.hisirti({ sure: 0.4, suzgec: [600, 4200], siddet: 0.16 });
  }

  /** Kristalin her sallanışı. */
  kristalSallantisi(): void {
    this.ton({ frekans: [880, 660], sure: 0.12, dalga: "triangle", siddet: 0.2 });
    this.ton({ frekans: [1320, 990], sure: 0.1, dalga: "sine", siddet: 0.1, gecikme: 0.02 });
  }

  /** Yaren kristalde kaldı: yükselen üç nota. */
  yakalandi(): void {
    [523, 659, 784, 1047].forEach((frekans, i) => {
      this.ton({ frekans: [frekans, frekans], sure: 0.22, dalga: "triangle", siddet: 0.28, gecikme: i * 0.11 });
    });
  }

  /** Yaren kristalden çıktı ya da kristali yardı. */
  kristaldenCikis(kirdi: boolean): void {
    this.hisirti({ sure: 0.22, suzgec: [5200, 900], siddet: 0.4, tur: "highpass" });
    this.ton({ frekans: [420, 160], sure: 0.3, dalga: "sawtooth", siddet: kirdi ? 0.26 : 0.14 });
  }

  /** Seviye atlama: iki notalık kısa bir çıkış. */
  seviye(): void {
    this.ton({ frekans: [660, 660], sure: 0.14, dalga: "triangle", siddet: 0.26 });
    this.ton({ frekans: [990, 990], sure: 0.26, dalga: "triangle", siddet: 0.26, gecikme: 0.12 });
  }

  /** Evrim: uzun bir yükseliş, ardından parlak bir akor. */
  evrim(): void {
    this.ton({ frekans: [180, 1400], sure: 1.1, dalga: "sawtooth", siddet: 0.12 });
    this.hisirti({ sure: 1.1, suzgec: [300, 6000], siddet: 0.14 });
    [523, 659, 784, 1047, 1319].forEach((frekans, i) => {
      this.ton({ frekans: [frekans, frekans], sure: 0.7, dalga: "triangle", siddet: 0.2, gecikme: 1.05 + i * 0.05 });
    });
  }

  /** Arena kazanıldı: kısa bir zafer ezgisi. */
  zafer(): void {
    const notalar: Array<readonly [number, number]> = [
      [523, 0],
      [523, 0.14],
      [523, 0.28],
      [698, 0.42],
      [659, 0.7],
      [784, 0.84],
    ];
    for (const [frekans, gecikme] of notalar) {
      this.ton({ frekans: [frekans, frekans], sure: gecikme > 0.8 ? 0.6 : 0.2, dalga: "square", siddet: 0.12, gecikme });
      this.ton({ frekans: [frekans / 2, frekans / 2], sure: 0.2, dalga: "triangle", siddet: 0.16, gecikme });
    }
  }

  /** Yenilgi: alçalan iki nota. */
  yenilgi(): void {
    this.ton({ frekans: [392, 370], sure: 0.3, dalga: "triangle", siddet: 0.24 });
    this.ton({ frekans: [294, 262], sure: 0.5, dalga: "triangle", siddet: 0.24, gecikme: 0.28 });
  }

  /** Yoldaşın dövüşe salınması ya da çağrılması: kısa bir ıslık. */
  komut(): void {
    this.ton({ frekans: [900, 1500], sure: 0.1, dalga: "sine", siddet: 0.16 });
    this.ton({ frekans: [1500, 1200], sure: 0.12, dalga: "sine", siddet: 0.14, gecikme: 0.09 });
  }

  /** Yoldaşın belirmesi ya da kristaline dönmesi. */
  belirme(): void {
    this.ton({ frekans: [500, 1100], sure: 0.18, dalga: "sine", siddet: 0.16 });
    this.hisirti({ sure: 0.18, suzgec: [1500, 4500], siddet: 0.1 });
  }

  /** Pencere açma, armağan alma gibi küçük arayüz sesi. */
  tik(): void {
    this.ton({ frekans: [1100, 1500], sure: 0.07, dalga: "sine", siddet: 0.14 });
  }

  /** Eşya kazanma: iki parlak çınlama. */
  odul(): void {
    this.ton({ frekans: [1047, 1047], sure: 0.16, dalga: "sine", siddet: 0.2 });
    this.ton({ frekans: [1568, 1568], sure: 0.3, dalga: "sine", siddet: 0.2, gecikme: 0.1 });
  }
}

/** Oyunun tek ses motoru. */
export const ses = new SesMotoru();
