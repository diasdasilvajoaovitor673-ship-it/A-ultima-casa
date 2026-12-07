// carregamento da fonte com BASE_URL aproveitado do refract
import { FontSource } from "excalibur";

// BASE_URL muda qnd ta no github pages
export const FontArcade = new FontSource(
  `${import.meta.env.BASE_URL}fonts/PressStart2P-Regular.ttf`,
  "PressStart2P"
);

export const Resources = {
  FontArcade,
};

export const loadables = Object.values(Resources);
