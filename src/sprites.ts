import { Animation, AnimationStrategy, ImageSource, Sprite, SpriteSheet } from "excalibur";

// recorta uma folha de sprite (todos os quadros numa linha so)
export function folha(imagem: ImageSource, largura: number, altura: number) {
  return SpriteSheet.fromImageSource({
    image: imagem,
    grid: { rows: 1, columns: Math.round(imagem.width / largura), spriteWidth: largura, spriteHeight: altura },
  });
}

// animacao com todos os quadros da folha
export function animacao(imagem: ImageSource, largura: number, altura: number, ms: number, estrategia = AnimationStrategy.Loop) {
  const f = folha(imagem, largura, altura);
  const quadros = f.sprites.map((_, i) => i);
  return Animation.fromSpriteSheet(f, quadros, ms, estrategia);
}

// um quadro so
export function quadro(imagem: ImageSource, largura: number, altura: number, indice: number): Sprite {
  return folha(imagem, largura, altura).getSprite(indice, 0);
}
