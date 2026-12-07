// menu de pausa aproveitado do refract (so mudei as cores)
import { Actor, Color, CollisionType, Scene, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { texto } from "./texto";

// menu de pausa por cima do jogo (reaproveitado do refract)
export class MenuPausa {
  private atores: Actor[] = [];

  constructor(private cena: Scene, private aoContinuar: () => void, private aoSair: () => void) {}

  mostrar() {
    const cx = LARGURA / 2;
    const cy = ALTURA / 2;
    this.adicionar(new Actor({ pos: vec(cx, cy), width: LARGURA, height: ALTURA, color: Color.Black, opacity: 0.7, z: 500, collisionType: CollisionType.PreventCollision }));
    this.adicionar(texto("PAUSADO", vec(cx, cy - 40), 16, Color.fromHex("#ffd76a"), 501));
    this.adicionar(this.botao("CONTINUAR", cy, Color.fromHex("#3a8f5b"), this.aoContinuar));
    this.adicionar(this.botao("MENU INICIAL", cy + 26, Color.fromHex("#c8283c"), this.aoSair));
    this.adicionar(texto("ESC - CONTINUAR", vec(cx, cy + 56), 8, Color.fromHex("#9a93a8"), 501));
  }

  ocultar() {
    for (const a of this.atores) a.kill();
    this.atores = [];
    document.body.style.cursor = "default";
  }

  private adicionar(ator: Actor) {
    this.cena.add(ator);
    this.atores.push(ator);
  }

  // botao clicavel com o mouse
  private botao(rotulo: string, y: number, cor: Color, acao: () => void) {
    const botao = new Actor({ pos: vec(LARGURA / 2, y), width: 110, height: 18, color: cor, z: 501, collisionType: CollisionType.PreventCollision });
    botao.addChild(texto(rotulo, vec(0, 0), 8, Color.White, 502));
    botao.on("pointerenter", () => (document.body.style.cursor = "pointer"));
    botao.on("pointerleave", () => (document.body.style.cursor = "default"));
    botao.on("pointerdown", acao);
    return botao;
  }
}
