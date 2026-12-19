interface Nokta {
  x: number;
  z: number;
}

/**
 * Bir takipçinin, liderin geçtiği yolu izleyerek peşinden gelmesini sağlar.
 * Lider yürüdükçe ardında noktalar bırakır; takipçi sırayla bu noktalara
 * yürür. Böylece liderin geçtiği kapıdan geçer, dolandığı engelin
 * çevresinden dolanır.
 */
export class IzTakibi {
  private readonly noktalar: Nokta[] = [];
  private liderX = 0;
  private liderZ = 0;
  private liderBiliniyor = false;
  private yuruyor = false;

  /**
   * @param aralik Art arda iki iz noktası arasındaki mesafe (metre).
   * @param durmaMesafesi Takipçi lidere bu kadar yaklaşınca durur (metre).
   * @param kalkisPayi Duran takipçi, lider durma mesafesinden bu kadar daha uzaklaşınca yeniden yürür.
   * @param azamiNokta İzde tutulan en fazla nokta; aşılırsa en eskiler silinir.
   */
  constructor(
    private readonly aralik = 0.5,
    private readonly durmaMesafesi = 1.5,
    private readonly kalkisPayi = 0.4,
    private readonly azamiNokta = 120,
  ) {}

  /** İzin yaklaşık uzunluğu (metre). */
  get uzunluk(): number {
    return this.noktalar.length * this.aralik;
  }

  /** Liderin o anki konumunu bildirir; yeterince ilerlediyse ize nokta eklenir. */
  liderKonumu(x: number, z: number): void {
    this.liderX = x;
    this.liderZ = z;
    this.liderBiliniyor = true;
    const son = this.noktalar[this.noktalar.length - 1];
    if (!son || Math.hypot(x - son.x, z - son.z) >= this.aralik) {
      this.noktalar.push({ x, z });
      if (this.noktalar.length > this.azamiNokta) this.noktalar.shift();
    }
  }

  /**
   * (x, z) noktasındaki takipçinin yürümesi gereken yer. Takipçi liderin
   * yanındaysa null döner: durup beklemelidir.
   * @param gorusAcik Takipçiyle lider arasında engel yok mu. Arada duvar
   *   varsa takipçi yakın olsa bile izi sürmeye devam eder.
   */
  hedef(x: number, z: number, gorusAcik = true): Nokta | null {
    if (!this.liderBiliniyor) return null;

    // Yürüyen takipçi durma mesafesinde durur; duran takipçi lider biraz
    // daha uzaklaşmadan kalkmaz. Böylece sınırda dur-kalk yapmaz.
    const esik = this.yuruyor ? this.durmaMesafesi : this.durmaMesafesi + this.kalkisPayi;
    if (gorusAcik && Math.hypot(x - this.liderX, z - this.liderZ) <= esik) {
      // Liderin yanında: eski izi dolaşmaya gerek yok. Son nokta kalır ki
      // lider yeniden yürüdüğünde iz oradan sürsün.
      if (this.noktalar.length > 1) this.noktalar.splice(0, this.noktalar.length - 1);
      this.yuruyor = false;
      return null;
    }

    // Vardığı noktaları izden düşür.
    const varis = this.aralik * 0.9;
    while (this.noktalar.length > 1) {
      const ilk = this.noktalar[0]!;
      if (Math.hypot(x - ilk.x, z - ilk.z) > varis) break;
      this.noktalar.shift();
    }

    const ilk = this.noktalar[0];
    if (!ilk || (this.noktalar.length === 1 && Math.hypot(x - ilk.x, z - ilk.z) <= varis)) {
      // İzin sonuna geldi.
      this.yuruyor = false;
      return null;
    }
    this.yuruyor = true;
    return ilk;
  }

  /** Takipçi takılıp kaldığında izdeki sıradaki noktaya atlar. */
  noktaAtla(): void {
    if (this.noktalar.length > 1) this.noktalar.shift();
  }

  /** İzi siler; takipçi liderin yanına ışınlandığında kullanılır. */
  sifirla(): void {
    this.noktalar.length = 0;
    this.yuruyor = false;
  }
}
