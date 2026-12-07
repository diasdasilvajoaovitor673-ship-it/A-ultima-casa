import { Actor, BoundingBox, Canvas, CollisionType, Scene, vec } from "excalibur";
import { ALTURA, LARGURA } from "./config";
import { Borda, Parede } from "./actors/parede";
import { Janela } from "./actors/janela";

// parte de dentro da casa (onde o neville fica seguro)
export const DENTRO = new BoundingBox(118, 64, 202, 116);

export function dentroDaCasa(pos: { x: number; y: number }) {
  return DENTRO.contains(vec(pos.x, pos.y));
}

// monta a casa no meio da tela e devolve as janelas
// casa: x 112 ate 208, y 58 ate 122, parede de 6px, buraco de 20px pra cada janela
export function montarMapa(cena: Scene) {
  cena.add(chao());

  // paredes [x, y, largura, altura]
  const paredes = [
    [112, 58, 38, 6], [170, 58, 38, 6], // cima
    [112, 116, 38, 6], [170, 116, 38, 6], // baixo
    [112, 64, 6, 16], [112, 100, 6, 16], // esquerda
    [202, 64, 6, 16], [202, 100, 6, 16], // direita
  ];
  for (const [x, y, l, a] of paredes) cena.add(new Parede(x, y, l, a));

  const janelas = [
    new Janela(150, 58, 20, 6, vec(0, -1)), // cima
    new Janela(112, 80, 6, 20, vec(-1, 0)), // esquerda
    new Janela(202, 80, 6, 20, vec(1, 0)), // direita
    new Janela(150, 116, 20, 6, vec(0, 1), true), // porta
  ];
  for (const j of janelas) cena.add(j);

  // bordas da tela
  cena.add(new Borda(-8, -8, LARGURA + 16, 8));
  cena.add(new Borda(-8, ALTURA, LARGURA + 16, 8));
  cena.add(new Borda(-8, 0, 8, ALTURA));
  cena.add(new Borda(LARGURA, 0, 8, ALTURA));

  return janelas;
}

// chao provisorio (grama, caminho, estufa e o piso da casa)
function chao() {
  const desenho = new Canvas({
    width: LARGURA,
    height: ALTURA,
    cache: true,
    draw: (ctx) => {
      ctx.fillStyle = "#1f2a1c";
      ctx.fillRect(0, 0, LARGURA, ALTURA);
      // umas manchinhas de grama
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = i % 2 ? "#283622" : "#18211a";
        ctx.fillRect((i * 97) % LARGURA, (i * 53) % ALTURA, 2, 1);
      }
      ctx.fillStyle = "#3a3126"; // caminho ate a porta
      ctx.fillRect(150, 122, 20, ALTURA - 122);
      ctx.fillStyle = "#2c3b33"; // estufa
      ctx.fillRect(18, 16, 52, 30);
      ctx.fillStyle = "#3b2f2a"; // piso
      ctx.fillRect(118, 64, 84, 52);
    },
  });
  const ator = new Actor({ pos: vec(0, 0), anchor: vec(0, 0), z: -100, collisionType: CollisionType.PreventCollision });
  ator.graphics.use(desenho);
  return ator;
}
