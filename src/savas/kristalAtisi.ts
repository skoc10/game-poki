import { MeshBuilder, TransformNode, type Scene } from "@babylonjs/core";
import { isiyanRenk } from "../cekirdek/malzeme";
import { ses } from "../cekirdek/ses";
import { akis } from "../cekirdek/zamanAkisi";
import { SU_SEVIYESI } from "../dunya/arazi";
import type { Dunya } from "../dunya/dunya";
import type { Yaren } from "../varliklar/yaren";
import { halka, kivilcim, parlama, patlama } from "./efektler";

const UCUS_SURESI = 0.55;
const CEKME_SURESI = 0.4;
const SALLANMA_SURESI = 1.25;
const CIKMA_SURESI = 0.3;
const DONUS_SURESI = 0.45;

const KRISTAL_RENGI = [0.42, 0.93, 0.86] as const;
const KUSAK_RENGI = [0.95, 0.72, 0.2] as const;

type Asama = "ucus" | "cekme" | "sallanma" | "cikma" | "donus";

interface Nokta3 {
  x: number;
  y: number;
  z: number;
}

/** Yuva Kristali'nin görünen modeli: sivri uçlu bir kristal ve ortasında bir kuşak. */
export function kristalModeli(sahne: Scene): TransformNode {
  const kok = new TransformNode("yuvaKristali", sahne);
  const govde = MeshBuilder.CreatePolyhedron("yuvaKristaliGovde", { type: 1, size: 0.13 }, sahne);
  govde.scaling.y = 1.45;
  govde.convertToFlatShadedMesh();
  govde.material = isiyanRenk(sahne, "yuvaKristaliRengi", KRISTAL_RENGI[0], KRISTAL_RENGI[1], KRISTAL_RENGI[2]);
  const kusak = MeshBuilder.CreateTorus("yuvaKristaliKusak", { diameter: 0.21, thickness: 0.045, tessellation: 10 }, sahne);
  kusak.material = isiyanRenk(sahne, "yuvaKristaliKusagi", KUSAK_RENGI[0], KUSAK_RENGI[1], KUSAK_RENGI[2]);
  for (const ag of [govde, kusak]) {
    ag.parent = kok;
    ag.isPickable = false;
  }
  return kok;
}

/**
 * Atılan bir Yuva Kristali: yarene uçar, onu içine çeker, yerde sallanır ve
 * ya tutar ya da yaren kırıp çıkar. Sonunda kristal eğitmene geri döner.
 */
export class KristalAtisi {
  bitti = false;
  /** Sallanma bitince belli olur: yaren tutuldu mu, çıktı mı. */
  sonuc: "tuttu" | "cikti" | null = null;

  private readonly kristal: TransformNode;
  private asama: Asama = "ucus";
  private sure = 0;
  private readonly bas: Nokta3;
  private yer: Nokta3;
  /** Kaç sallanışın sesi çalındı. */
  private sallanti = 0;
  private gerilimVerildi = false;

  /**
   * @param cikis Kristalin elden çıktığı nokta.
   * @param tutacak Atışın sonucu; kurallara göre önceden belirlenir.
   * @param el Kristalin geri döneceği yer; eğitmen yürüdükçe değişir.
   */
  constructor(
    private readonly sahne: Scene,
    private readonly dunya: Dunya,
    cikis: Nokta3,
    readonly hedef: Yaren,
    private readonly tutacak: boolean,
    private readonly el: () => Nokta3,
  ) {
    this.bas = { ...cikis };
    this.yer = { ...cikis };
    this.kristal = kristalModeli(sahne);
    this.kristal.position.set(cikis.x, cikis.y, cikis.z);
    ses.kristalAtisi();
  }

  guncelle(dt: number): void {
    if (this.bitti) return;
    this.sure += dt;
    const konum = this.kristal.position;

    if (this.asama === "ucus") {
      // Yay çizerek yarenin gövdesine uçar.
      const t = Math.min(1, this.sure / UCUS_SURESI);
      const nisan = this.hedef.govdeOrtasi;
      konum.x = this.bas.x + (nisan.x - this.bas.x) * t;
      konum.z = this.bas.z + (nisan.z - this.bas.z) * t;
      konum.y = this.bas.y + (nisan.y - this.bas.y) * t + Math.sin(t * Math.PI) * 1.6;
      this.kristal.rotation.x += dt * 14;
      this.kristal.rotation.y += dt * 9;
      if (t >= 1) {
        patlama(this.sahne, konum.x, konum.y, konum.z, KRISTAL_RENGI, 22);
        parlama(this.sahne, konum.x, konum.y, konum.z, KRISTAL_RENGI, 1.4);
        ses.kristalCekisi();
        this.gec("cekme");
      }
    } else if (this.asama === "cekme") {
      // Yaren küçülerek kristale girer, kristal yere iner.
      const t = Math.min(1, this.sure / CEKME_SURESI);
      this.hedef.buyukluk = 1 - t;
      const zemin = Math.max(this.dunya.arazi.yukseklik(konum.x, konum.z), SU_SEVIYESI) + 0.2;
      konum.y += (zemin - konum.y) * t;
      this.kristal.rotation.x *= 1 - t;
      this.kristal.scaling.setAll(1 + t * 0.5);
      if (t >= 1) {
        this.yer = { x: konum.x, y: zemin, z: konum.z };
        this.gec("sallanma");
      }
    } else if (this.asama === "sallanma") {
      // İki kez sallanır; her sallanışta biraz zıplar.
      const t = Math.min(1, this.sure / SALLANMA_SURESI);
      const salinim = Math.sin(t * Math.PI * 4) * (1 - t * 0.4);
      this.kristal.rotation.z = salinim * 0.55;
      konum.y = this.yer.y + Math.abs(salinim) * 0.12;
      // Dört yana yatışın her birinde bir tıkırtı duyulur.
      if (t * 4 > this.sallanti + 0.5 && this.sallanti < 4) {
        this.sallanti += 1;
        ses.kristalSallantisi();
      }
      // Son sallanışta zaman ağırlaşır: tutacak mı, çıkacak mı?
      if (t > 0.72 && !this.gerilimVerildi) {
        this.gerilimVerildi = true;
        akis.agirCekim(0.4, 0.42);
      }
      if (t >= 1) {
        this.kristal.rotation.z = 0;
        this.sonuc = this.tutacak ? "tuttu" : "cikti";
        if (this.tutacak) {
          patlama(this.sahne, konum.x, konum.y + 0.2, konum.z, KUSAK_RENGI, 34, 1.2);
          kivilcim(this.sahne, konum.x, konum.y + 0.2, konum.z, KUSAK_RENGI, 30, 0.8);
          halka(this.sahne, konum.x, konum.y, konum.z, KUSAK_RENGI, 1.3, 0.5);
          ses.yakalandi();
          this.gec("donus");
        } else {
          patlama(this.sahne, konum.x, konum.y + 0.2, konum.z, [1, 1, 1], 26, 1.2);
          parlama(this.sahne, konum.x, konum.y + 0.2, konum.z, [1, 1, 1], 1.3);
          ses.kristaldenCikis(false);
          this.gec("cikma");
        }
      }
    } else if (this.asama === "cikma") {
      const t = Math.min(1, this.sure / CIKMA_SURESI);
      this.hedef.buyukluk = t;
      if (t >= 1) this.gec("donus");
    } else {
      // Kristal eğitmenin eline geri uçar.
      const t = Math.min(1, this.sure / DONUS_SURESI);
      const el = this.el();
      konum.x = this.yer.x + (el.x - this.yer.x) * t;
      konum.z = this.yer.z + (el.z - this.yer.z) * t;
      konum.y = this.yer.y + (el.y - this.yer.y) * t + Math.sin(t * Math.PI) * 0.9;
      this.kristal.rotation.y += dt * 12;
      this.kristal.scaling.setAll(1.5 - t * 0.9);
      if (t >= 1) this.bitir();
    }
  }

  /** Atışı yarıda keser; yaren tam boyuna döner. */
  kes(): void {
    if (this.bitti) return;
    if (this.sonuc !== "tuttu") this.hedef.buyukluk = 1;
    this.bitir();
  }

  private gec(asama: Asama): void {
    this.asama = asama;
    this.sure = 0;
    if (asama === "donus") this.yer = { x: this.kristal.position.x, y: this.kristal.position.y, z: this.kristal.position.z };
  }

  private bitir(): void {
    this.bitti = true;
    this.kristal.dispose(false, false);
  }
}
