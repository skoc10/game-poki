import type { YarenGorunumu } from "../veri/yarenTuru";
import { kurkKatlari, yont, type Yontu } from "./yontu";

/** Yontma işini oyunun akışını duraksatmadan, ayrı bir iş parçacığında yapar. */
export interface YontuIstegi {
  anahtar: string;
  gorunum: YarenGorunumu;
  ayrinti: number;
  /** Yakından görülecek gövdeye kürk katları da giydirilir. */
  yakin: boolean;
}
export interface YontuCevabi {
  anahtar: string;
  yontu: Yontu;
  kurk: ReturnType<typeof kurkKatlari>;
}

/** Kürkün kat sayısı; arttıkça teller sıklaşır, çizim ağırlaşır. */
export const KURK_KATI = 7;

export function yontuHazirla({ anahtar, gorunum, ayrinti, yakin }: YontuIstegi): YontuCevabi {
  const yontu = yont(gorunum, ayrinti);
  return { anahtar, yontu, kurk: yakin && gorunum.kurkBoyu ? kurkKatlari(yontu, KURK_KATI) : null };
}

const isci = globalThis as unknown as {
  document?: unknown;
  onmessage: ((olay: MessageEvent<YontuIstegi>) => void) | null;
  postMessage(mesaj: YontuCevabi, aktar: Transferable[]): void;
};
if (typeof isci.postMessage === "function" && !isci.document) {
  isci.onmessage = (olay) => {
    const cevap = yontuHazirla(olay.data);
    const diziler = [cevap.yontu, cevap.kurk].flatMap((k) => (k ? Object.values(k) : [])).filter((d): d is Float32Array<ArrayBuffer> => ArrayBuffer.isView(d));
    isci.postMessage(cevap, diziler.map((d) => d.buffer));
  };
}
