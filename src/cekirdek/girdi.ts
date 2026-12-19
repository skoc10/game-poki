/** Oyun açıkken tarayıcının kendi işlevi bastırılan tuşlar (sayfa kaydırma, odak değiştirme). */
const BASTIRILAN_TUSLAR = new Set(["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/**
 * Klavye ve fare durumunu toplar. Tuşlar klavye düzeninden bağımsız olarak
 * fiziksel konumlarıyla okunur (`KeyW`, `ShiftLeft` gibi).
 */
export class Girdi {
  /** Oyun başladıktan sonra true olur; tıklamada fare kilidi istenir. */
  etkin = false;

  private readonly basili = new Set<string>();
  private readonly yeniBasilan = new Set<string>();
  private fareX = 0;
  private fareY = 0;
  private teker = 0;
  private surukleniyor = false;

  constructor(private readonly tuval: HTMLCanvasElement) {
    window.addEventListener("keydown", (olay) => {
      if (this.etkin && BASTIRILAN_TUSLAR.has(olay.code)) olay.preventDefault();
      this.basili.add(olay.code);
      if (!olay.repeat) this.yeniBasilan.add(olay.code);
    });
    window.addEventListener("keyup", (olay) => this.basili.delete(olay.code));
    window.addEventListener("blur", () => {
      this.basili.clear();
      this.surukleniyor = false;
    });

    tuval.addEventListener("mousedown", () => {
      this.surukleniyor = true;
      if (this.etkin && !this.kilitli) this.kilitIste();
    });
    window.addEventListener("mouseup", () => {
      this.surukleniyor = false;
    });
    window.addEventListener("mousemove", (olay) => {
      // Fare kilitliyken her hareket, değilken yalnızca sürükleme kamerayı çevirir.
      if (this.kilitli || this.surukleniyor) {
        this.fareX += olay.movementX;
        this.fareY += olay.movementY;
      }
    });
    tuval.addEventListener(
      "wheel",
      (olay) => {
        olay.preventDefault();
        this.teker += Math.sign(olay.deltaY);
      },
      { passive: false },
    );
    tuval.addEventListener("contextmenu", (olay) => olay.preventDefault());
  }

  /** Fare imleci oyuna kilitli mi. */
  get kilitli(): boolean {
    return document.pointerLockElement === this.tuval;
  }

  /** Tarayıcıdan fare kilidi ister; reddedilirse sürükleyerek çevirme çalışmaya devam eder. */
  kilitIste(): void {
    try {
      void Promise.resolve(this.tuval.requestPointerLock()).catch(() => {});
    } catch {
      // Kilit desteklenmiyorsa sürükleme yeterlidir.
    }
  }

  /** Tuş şu anda basılı mı. */
  basiliMi(kod: string): boolean {
    return this.basili.has(kod);
  }

  /** Tuşa bu karede mi basıldı. Basılı tutmak yeniden saymaz. */
  basildiMi(kod: string): boolean {
    return this.yeniBasilan.has(kod);
  }

  /** Her karenin sonunda çağrılır; o karedeki basışları unutur. */
  kareSonu(): void {
    this.yeniBasilan.clear();
  }

  /** Hareket tuşları: x sağa (+) ve sola (-), y ileri (+) ve geri (-). */
  hareketEkseni(): { x: number; y: number } {
    const sag = this.basiliMi("KeyD") || this.basiliMi("ArrowRight") ? 1 : 0;
    const sol = this.basiliMi("KeyA") || this.basiliMi("ArrowLeft") ? 1 : 0;
    const ileri = this.basiliMi("KeyW") || this.basiliMi("ArrowUp") ? 1 : 0;
    const geri = this.basiliMi("KeyS") || this.basiliMi("ArrowDown") ? 1 : 0;
    return { x: sag - sol, y: ileri - geri };
  }

  kosuyorMu(): boolean {
    return this.basiliMi("ShiftLeft") || this.basiliMi("ShiftRight");
  }

  /** Son okumadan beri biriken fare hareketini verir ve sıfırlar. */
  fareDeltasiAl(): { x: number; y: number } {
    const delta = { x: this.fareX, y: this.fareY };
    this.fareX = 0;
    this.fareY = 0;
    return delta;
  }

  /** Son okumadan beri biriken tekerlek adımını verir ve sıfırlar. */
  tekerAl(): number {
    const adim = this.teker;
    this.teker = 0;
    return adim;
  }
}
