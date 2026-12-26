import { Color3, MaterialPluginBase, StandardMaterial, type Material, type Scene, type UniformBuffer } from "@babylonjs/core";
import { BITKI_MODELLERI, type ModelKimligi } from "../veri/modeller";
import { deniz } from "./deniz";
import { ruzgar } from "./hava";

/** Eğitmenin yeri: ayağının dibindeki otlar yana yatar. */
export const otlarIcinde = { x: 0, z: 0 };

/**
 * Standart malzemeye rüzgârı ekler: gövde yukarı doğru esner, yapraklar
 * titrer. Her kopyanın sallanışı yerine göre kayar; orman tek vücut sallanmaz.
 */
class RuzgarEklentisi extends MaterialPluginBase {
  /** @param ezilir Eğitmen içinden geçerken yana yatar mı: ot, çiçek. */
  constructor(
    malzeme: Material,
    private readonly ezilir: boolean,
  ) {
    super(malzeme, "Ruzgar", 200);
    this._enable(true);
  }

  override getClassName(): string {
    return "RuzgarEklentisi";
  }

  override getUniforms(): { ubo: Array<{ name: string; size: number; type: string }>; vertex: string } {
    return {
      ubo: [
        { name: "esinti", size: 4, type: "vec4" },
        { name: "ezen", size: 4, type: "vec4" },
      ],
      vertex: "uniform vec4 esinti;\nuniform vec4 ezen;",
    };
  }

  override bindForSubMesh(tampon: UniformBuffer): void {
    tampon.updateFloat4("esinti", Math.sin(ruzgar.yon), Math.cos(ruzgar.yon), ruzgar.siddet, deniz.zaman);
    tampon.updateFloat4("ezen", otlarIcinde.x, otlarIcinde.z, this.ezilir ? 1 : 0, 0);
  }

  override getCustomCode(tur: string): Record<string, string> | null {
    if (tur !== "vertex") return null;
    return {
      CUSTOM_VERTEX_UPDATE_WORLDPOS: `
        float rBoy = max(0.0, positionUpdated.y) * length(finalWorld[1].xyz);
        float rFaz = dot(finalWorld[3].xz, vec2(0.13, 0.17));
        float rZaman = esinti.w;
        float rSalinim = 0.7 + 0.45 * sin(rZaman * 1.5 - rFaz) + 0.2 * sin(rZaman * 3.3 + rFaz * 2.7);
        float rYol = esinti.z * rBoy / (1.0 + rBoy * 0.35);
        worldPos.xz += esinti.xy * rYol * rSalinim * 0.13;
        worldPos.xyz += vec3(sin(rZaman * 5.3 + worldPos.x * 2.9), sin(rZaman * 6.1 + worldPos.z * 3.3) * 0.5, sin(rZaman * 4.7 + worldPos.z * 2.3)) * rYol * 0.016;
        vec2 rUzak = worldPos.xz - ezen.xy;
        float rMesafe = length(rUzak) + 0.001;
        float rEzme = ezen.z * (1.0 - smoothstep(0.15, 1.0, rMesafe)) * min(rBoy, 0.7);
        worldPos.xz += rUzak / rMesafe * rEzme * 0.7;
        worldPos.y -= rEzme * 0.35;
      `,
    };
  }
}

const AGACLAR = new Set<ModelKimligi>([...BITKI_MODELLERI.cam, ...BITKI_MODELLERI.mese, ...BITKI_MODELLERI.cali]);
const OTLAR = new Set<ModelKimligi>([...BITKI_MODELLERI.cicek, ...BITKI_MODELLERI.ot, "misir", "fide"]);

const malzemeler = new WeakMap<Scene, { agac: StandardMaterial; ot: StandardMaterial }>();

/** Model rüzgârda sallanan bir bitkiyse onun malzemesi, değilse null. */
export function bitkiMalzemesi(sahne: Scene, kimlik: ModelKimligi): StandardMaterial | null {
  const tur = AGACLAR.has(kimlik) ? "agac" : OTLAR.has(kimlik) ? "ot" : null;
  if (!tur) return null;
  let ikisi = malzemeler.get(sahne);
  if (!ikisi) {
    const kur = (ad: string, ezilir: boolean): StandardMaterial => {
      const malzeme = new StandardMaterial(ad, sahne);
      malzeme.specularColor = Color3.Black();
      new RuzgarEklentisi(malzeme, ezilir);
      return malzeme;
    };
    ikisi = { agac: kur("agacMalzemesi", false), ot: kur("otMalzemesi", true) };
    malzemeler.set(sahne, ikisi);
  }
  return ikisi[tur];
}
