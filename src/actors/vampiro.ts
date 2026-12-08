// perseguir o jogador veio dos robos do refract, a parte das janelas é nova
import { Actor, Color, CollisionType, Engine, GraphicsGroup, Rectangle, Vector, vec } from "excalibur";
import { Grupos } from "../grupos";
import { Estado } from "../estado";
import { particulas, textoFlutuante } from "../efeitos";
import { dentroDaCasa } from "../mapa";
import { Janela } from "./janela";
import { Jogador } from "./jogador";
import { Item } from "./item";

const VERMELHO = Color.fromHex("#ff3b3b");

// vampiro
// se o neville ta dentro de casa ele vai na janela mais perto e arranca as tabuas
// se a janela abriu ele entra, e se o neville ta fora ele vai direto nele
export class Vampiro extends Actor {
  hp = 1;
  morto = false;
  private recargaGolpe = 0;
  private tempoGrito = 4000;

  constructor(pos: Vector, public velocidade: number, private janelas: Janela[], public cortman = false) {
    super({
      name: cortman ? "cortman" : "vampiro",
      pos,
      width: cortman ? 10 : 8,
      height: cortman ? 12 : 10,
      collisionType: CollisionType.Active,
      collisionGroup: Grupos.vampiro,
      z: 25,
    });
    if (cortman) this.hp = 3 + Estado.noite; // o cortman aguenta mais
  }

  onInitialize() {
    this.graphics.use(corpoProvisorio(this.cortman));
    this.graphics.opacity = 0;
    this.actions.fade(1, 400);
    // os olhos ficam por cima do escuro, assim da pra ver eles chegando
    const olhos = new Actor({ pos: vec(0, this.cortman ? -4 : -3), z: 95, collisionType: CollisionType.PreventCollision });
    olhos.graphics.use(olhosProvisorios(this.cortman ? 5 : 3));
    this.addChild(olhos);
  }

  onPreUpdate(_engine: Engine, elapsed: number) {
    if (this.morto || Estado.pausado) {
      this.vel = vec(0, 0);
      return;
    }
    this.recargaGolpe -= elapsed;

    const jogador = this.scene?.actors.find((a) => a instanceof Jogador) as Jogador | undefined;
    if (!jogador || jogador.morto) {
      this.vel = vec(0, 0);
      return;
    }
    if (this.cortman) this.gritar(elapsed);

    // encostou no neville = dano
    if (this.pos.distance(jogador.pos) < 10) jogador.levarDano();

    const destino = this.pensarDestino(jogador);
    const rumo = destino.sub(this.pos);
    this.vel = rumo.size > 1 ? rumo.normalize().scale(this.velocidade) : vec(0, 0);
  }

  // decide pra onde ir
  pensarDestino(jogador: Jogador) {
    if (!dentroDaCasa(jogador.pos) || dentroDaCasa(this.pos)) return jogador.pos;

    const janela = this.janelaMaisPerto();
    const pontoFora = janela.pos.add(janela.fora.scale(12));
    const pontoDentro = janela.pos.sub(janela.fora.scale(14));

    if (janela.quebrada()) {
      // vai ate a janela e depois entra
      return this.pos.distance(pontoFora) < 6 ? pontoDentro : pontoFora;
    }
    if (this.pos.distance(janela.pos) < 16) {
      // ta colado na janela: arranca tabua
      if (this.recargaGolpe <= 0) {
        this.recargaGolpe = this.cortman ? 900 : 1600;
        janela.golpe();
        if (this.scene) particulas(this.scene, janela.pos, Color.fromHex("#a8743f"), 4);
      }
      return this.pos;
    }
    return pontoFora;
  }

  // janela mais perto q nao tem alho (se todas tiverem alho, qualquer uma)
  janelaMaisPerto() {
    let opcoes = this.janelas.filter((j) => !j.alho);
    if (opcoes.length === 0) opcoes = this.janelas;
    let melhor = opcoes[0];
    for (const j of opcoes) {
      if (this.pos.distance(j.pos) < this.pos.distance(melhor.pos)) melhor = j;
    }
    return melhor;
  }

  // igual no livro kkk
  gritar(elapsed: number) {
    this.tempoGrito -= elapsed;
    if (this.tempoGrito > 0 || !this.scene) return;
    this.tempoGrito = 6000;
    textoFlutuante(this.scene, this.pos.add(vec(0, -12)), "SAI DE CASA, NEVILLE!", VERMELHO, 1400);
  }

  levarDano() {
    if (this.morto) return;
    this.hp--;
    if (this.hp > 0) {
      this.actions.blink(50, 50, 3);
      return;
    }
    // estaca no coracao: vira cinza e as vezes deixa uma estaca
    if (this.scene && Math.random() < 0.35) this.scene.add(new Item(this.pos.clone(), "estacas"));
    this.morrer(Color.fromHex("#6f6a73"));
  }

  // qnd amanhece eles queimam
  queimar() {
    this.morrer(Color.fromHex("#ff9a3b"));
  }

  morrer(cor: Color) {
    if (this.morto) return;
    this.morto = true;
    if (this.scene) particulas(this.scene, this.pos, cor, this.cortman ? 16 : 8);
    this.kill();
  }
}

function corpoProvisorio(cortman: boolean) {
  const l = cortman ? 10 : 8;
  return new GraphicsGroup({
    members: [
      { graphic: new Rectangle({ width: l, height: l - 1, color: Color.fromHex("#2e2a3a") }), offset: vec(0, 5) },
      { graphic: new Rectangle({ width: l - 2, height: 6, color: Color.fromHex("#8d9a8a") }), offset: vec(1, 0) },
    ],
  });
}

function olhosProvisorios(distancia: number) {
  return new GraphicsGroup({
    members: [
      { graphic: new Rectangle({ width: 1, height: 1, color: VERMELHO }), offset: vec(0, 0) },
      { graphic: new Rectangle({ width: 1, height: 1, color: VERMELHO }), offset: vec(distancia, 0) },
    ],
  });
}
