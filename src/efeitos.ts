// cortina aproveitada do refract, o resto é novo
import { Actor, Color, CollisionType, Rectangle, Scene, Text, Vector, vec } from "excalibur";
import { fontePixel } from "./ui/fonte";

// pedacinhos voando (cinza do vampiro, lasca de madeira...)
export function particulas(cena: Scene, pos: Vector, cor: Color, quantidade = 8) {
  for (let i = 0; i < quantidade; i++) {
    const angulo = Math.random() * Math.PI * 2;
    const destino = pos.add(vec(Math.cos(angulo), Math.sin(angulo)).scale(4 + Math.random() * 8));
    const p = new Actor({ pos: pos.clone(), z: 60, collisionType: CollisionType.PreventCollision });
    p.graphics.use(new Rectangle({ width: 2, height: 2, color: cor }));
    p.actions.easeTo(destino, 400).fade(0, 250).die();
    cena.add(p);
  }
}

// textinho q sobe e some (tipo "+1 TABUA")
export function textoFlutuante(cena: Scene, pos: Vector, conteudo: string, cor = Color.White, duracao = 700) {
  const t = new Actor({ pos: pos.clone(), z: 150, collisionType: CollisionType.PreventCollision });
  t.graphics.use(new Text({ text: conteudo, font: fontePixel(8, cor) }));
  t.actions.moveBy(vec(0, -10), duracao).fade(0, 200).die();
  cena.add(t);
}

// tela preta sumindo no comeco da cena
export function cortina(cena: Scene, largura: number, altura: number) {
  const c = new Actor({ pos: vec(largura / 2, altura / 2), width: largura, height: altura, color: Color.Black, z: 1000, collisionType: CollisionType.PreventCollision });
  c.actions.fade(0, 500).die();
  cena.add(c);
}
