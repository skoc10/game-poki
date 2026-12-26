/**
 * İzci Tableti'nin sesi: metni tarayıcının Türkçe konuşma sesiyle okur.
 * Aygıtın kendi sesi yeğlenir; aygıtta Türkçe ses yoksa danışman yalnızca yazar.
 */
class Seslendirme {
  acik = true;
  private ses: SpeechSynthesisVoice | null = null;

  constructor() {
    if (!this.destekleniyor) return;
    this.sesSec();
    // Ses listesi çoğu tarayıcıda sonradan dolar.
    speechSynthesis.addEventListener?.("voiceschanged", () => this.sesSec());
  }

  private get destekleniyor(): boolean {
    return typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
  }

  private sesSec(): void {
    const turkceler = speechSynthesis.getVoices().filter((aday) => /^tr\b/i.test(aday.lang));
    // Yerel ses internete metin göndermez ve hemen konuşur.
    this.ses = turkceler.find((aday) => aday.localService) ?? null;
  }

  /** Sesli okuyabiliyor mu: tarayıcı destekliyor ve aygıtta Türkçe ses var. */
  get hazir(): boolean {
    return this.ses !== null;
  }

  get konusuyor(): boolean {
    return this.destekleniyor && speechSynthesis.speaking;
  }

  /** Metni okur; süren konuşma kesilir. */
  konus(metin: string): void {
    if (!this.acik || !this.ses) return;
    speechSynthesis.cancel();
    const sozler = new SpeechSynthesisUtterance(metin);
    sozler.voice = this.ses;
    sozler.lang = "tr-TR";
    sozler.rate = 1.08;
    sozler.pitch = 1.05;
    speechSynthesis.speak(sozler);
  }

  sus(): void {
    if (this.konusuyor) speechSynthesis.cancel();
  }
}

/** Oyunun tek konuşan sesi. */
export const seslendirme = new Seslendirme();
