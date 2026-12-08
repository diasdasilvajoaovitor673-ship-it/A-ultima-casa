import { Actor, CollisionType, vec } from "excalibur";
import { Grupos } from "../grupos";

// parede da casa (invisivel, o desenho ta no cenario do figma). x e y sao o canto de cima na esquerda
export class Parede extends Actor {
  constructor(x: number, y: number, largura: number, altura: number) {
    super({
      name: "parede",
      pos: vec(x, y),
      anchor: vec(0, 0),
      width: largura,
      height: altura,
      collisionType: CollisionType.Fixed,
      collisionGroup: Grupos.parede,
      z: 5,
    });
  }
}

// borda invisivel da tela, so pro jogador nao sair
export class Borda extends Actor {
  constructor(x: number, y: number, largura: number, altura: number) {
    super({
      pos: vec(x, y),
      anchor: vec(0, 0),
      width: largura,
      height: altura,
      collisionType: CollisionType.Fixed,
      collisionGroup: Grupos.borda,
    });
  }
}
