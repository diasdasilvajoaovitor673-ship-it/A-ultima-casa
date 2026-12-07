import { Actor, Color, CollisionType, Text, Vector } from "excalibur";
import { fontePixel } from "./fonte";

// atalho pra criar um texto na tela (centralizado na posicao)
export function texto(conteudo: string, pos: Vector, tamanho = 8, cor = Color.White, z = 100) {
  const ator = new Actor({ pos, z, collisionType: CollisionType.PreventCollision });
  ator.graphics.use(new Text({ text: conteudo, font: fontePixel(tamanho, cor) }));
  return ator;
}
