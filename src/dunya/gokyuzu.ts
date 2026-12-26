import {
  CascadedShadowGenerator,
  Color3,
  Color4,
  DirectionalLight,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  PointLight,
  Scene,
  StandardMaterial,
  Vector3,
  VertexBuffer,
} from "@babylonjs/core";
import { kistir } from "../cekirdek/matematik";

/** Güçlerin çevresini aydınlatan, olağanda sönük duran ışığın adı. */
export const GUC_ISIGI = "gucIsigi";

const UFUK = new Color3(0.8, 0.9, 0.95);
const TEPE = new Color3(0.3, 0.57, 0.9);

/** Ufuktan tepeye renk geçişli gök kubbesini ve uzaktaki sisi kurar. */
export function gokyuzuOlustur(sahne: Scene): void {
  sahne.clearColor = new Color4(UFUK.r, UFUK.g, UFUK.b, 1);
  sahne.fogMode = Scene.FOGMODE_LINEAR;
  sahne.fogColor = UFUK;
  sahne.fogStart = 95;
  sahne.fogEnd = 460;

  const yaricap = 600;
  const kubbe = MeshBuilder.CreateSphere(
    "gokKubbe",
    { diameter: yaricap * 2, segments: 24, sideOrientation: Mesh.BACKSIDE },
    sahne,
  );
  const konumlar = kubbe.getVerticesData(VertexBuffer.PositionKind) ?? [];
  const renkler = new Float32Array((konumlar.length / 3) * 4);
  for (let i = 0; i < konumlar.length / 3; i++) {
    const oran = Math.pow(kistir(konumlar[i * 3 + 1]! / yaricap, 0, 1), 0.55);
    renkler[i * 4] = UFUK.r + (TEPE.r - UFUK.r) * oran;
    renkler[i * 4 + 1] = UFUK.g + (TEPE.g - UFUK.g) * oran;
    renkler[i * 4 + 2] = UFUK.b + (TEPE.b - UFUK.b) * oran;
    renkler[i * 4 + 3] = 1;
  }
  kubbe.setVerticesData(VertexBuffer.ColorKind, renkler);

  const malzeme = new StandardMaterial("gokMalzemesi", sahne);
  // Işıktan etkilenmez; köşe renkleri olduğu gibi görünsün diye kendi ışığını tam verir.
  malzeme.disableLighting = true;
  malzeme.emissiveColor = Color3.White();
  malzeme.fogEnabled = false;
  kubbe.material = malzeme;
  kubbe.infiniteDistance = true;
  kubbe.isPickable = false;
  kubbe.applyFog = false;
}

/** Gök ışığını ve güneşi kurar; güneşin gölge üretecini döndürür. */
export function isiklariKur(sahne: Scene): CascadedShadowGenerator {
  const gokIsigi = new HemisphericLight("gokIsigi", new Vector3(0, 1, 0), sahne);
  gokIsigi.intensity = 0.62;
  gokIsigi.diffuse = new Color3(1, 0.98, 0.94);
  // Gölgede kalan yüzeyler soğuk griye kaçmasın diye alttan gelen ışık ılıktır.
  gokIsigi.groundColor = new Color3(0.64, 0.61, 0.56);
  gokIsigi.specular = Color3.Black();

  const gunes = new DirectionalLight("gunes", new Vector3(-0.55, -1, -0.4).normalize(), sahne);
  gunes.intensity = 0.75;
  gunes.diffuse = new Color3(1, 0.95, 0.84);
  gunes.specular = new Color3(0.2, 0.2, 0.2);

  // Dövüş ışığı baştan kurulur; sonradan eklense bütün malzemeler yeniden derlenir, oyun takılırdı.
  const gucIsigi = new PointLight(GUC_ISIGI, new Vector3(0, -50, 0), sahne);
  gucIsigi.intensity = 0;
  gucIsigi.range = 16;
  gucIsigi.specular = Color3.Black();

  const golgeler = new CascadedShadowGenerator(2048, gunes);
  golgeler.numCascades = 3;
  golgeler.shadowMaxZ = 85;
  golgeler.lambda = 0.85;
  golgeler.stabilizeCascades = true;
  golgeler.cascadeBlendPercentage = 0.08;
  golgeler.bias = 0.004;
  golgeler.normalBias = 0.02;
  golgeler.setDarkness(0.35);
  return golgeler;
}
