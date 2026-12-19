import { Mesh, VertexBuffer, type Material } from "@babylonjs/core";

type Renk = readonly [number, number, number];

/** Ağın bütün köşelerini tek renge boyar. */
export function boya(ag: Mesh, renk: Renk): Mesh {
  const adet = ag.getTotalVertices();
  const renkler = new Float32Array(adet * 4);
  for (let i = 0; i < adet; i++) {
    renkler[i * 4] = renk[0];
    renkler[i * 4 + 1] = renk[1];
    renkler[i * 4 + 2] = renk[2];
    renkler[i * 4 + 3] = 1;
  }
  ag.setVerticesData(VertexBuffer.ColorKind, renkler);
  return ag;
}

/**
 * Boyanmış parçaları tek ağda birleştirir ve köşeli görünüm verir. Parçaların
 * konum, dönüş ve ölçekleri birleşen ağa işlenir; parçalar silinir.
 */
export function birlestir(ad: string, parcalar: Mesh[], malzeme: Material): Mesh {
  const ag = Mesh.MergeMeshes(parcalar, true, true);
  if (!ag) throw new Error(`${ad} ağı birleştirilemedi`);
  ag.name = ad;
  ag.convertToFlatShadedMesh();
  ag.material = malzeme;
  ag.isPickable = false;
  return ag;
}
