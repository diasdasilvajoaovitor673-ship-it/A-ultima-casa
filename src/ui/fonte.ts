// aproveitado do refract
import { Color, Font, FontUnit } from "excalibur";
import { Resources } from "../resources";

// fonte pixel. usar tamanho 8, 16, 24... senao fica borrada
export function fontePixel(tamanho: number, cor: Color): Font {
  return Resources.FontArcade.toFont({ size: tamanho, unit: FontUnit.Px, color: cor, smoothing: false });
}
