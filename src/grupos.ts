// ideia dos grupos de colisao aproveitada do refract (la era jogador, robo e tiro)
import { CollisionGroup, CollisionGroupManager } from "excalibur";

// quem bate em quem
const jogador = CollisionGroupManager.create("jogador");
const parede = CollisionGroupManager.create("parede");
const vampiro = CollisionGroupManager.create("vampiro", -1); // -1 = vampiro bate em vampiro tbm, nao ficam um em cima do outro

export const Grupos = {
  jogador,
  parede,
  vampiro,
  estaca: CollisionGroup.collidesWith([vampiro, parede]),
  item: CollisionGroup.collidesWith([jogador]),
  borda: CollisionGroup.collidesWith([jogador]), // borda da tela so segura o jogador, os vampiros entram por ela
  janelaFechada: CollisionGroup.collidesWith([jogador, vampiro]),
  janelaAberta: CollisionGroup.collidesWith([jogador]), // sem tabua o vampiro passa
  porta: CollisionGroup.collidesWith([vampiro]), // o jogador passa pela porta, o vampiro nao
};
