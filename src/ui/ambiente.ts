import { Actor, Canvas, CollisionType, Engine, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";
import { Resources } from "../resources";
import { animacao } from "../sprites";

// deixa o mapa menos parado: nevoa andando, cinzas caindo, morcegos e relampago de noite
export class Ambiente extends Actor {
  noite = false;
  private cinzas = Array.from({ length: 45 }, () => ({ x: Math.random() * LARGURA, y: Math.random() * ALTURA, v: 6 + Math.random() * 10 }));
  private nevoa = Array.from({ length: 6 }, () => ({ x: Math.random() * LARGURA, y: Math.random() * ALTURA, r: 30 + Math.random() * 30, v: 3 + Math.random() * 4 }));
  private flash = 0; // brilho do relampago (1 = acabou de cair)
  private proximoRelampago = 6000;
  private proximoMorcego = 3000;
  private tempo = 0;

  constructor() {
    super({ pos: vec(0, 0), anchor: vec(0, 0), z: 91, collisionType: CollisionType.PreventCollision });
  }

  onInitialize() {
    const desenho = new Canvas({
      width: LARGURA,
      height: ALTURA,
      cache: false,
      draw: (ctx) => {
        ctx.clearRect(0, 0, LARGURA, ALTURA);
        // nevoa: umas manchas vermelhas bem fraquinhas
        for (const n of this.nevoa) {
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
          g.addColorStop(0, "rgba(122, 15, 28, 0.16)");
          g.addColorStop(1, "rgba(122, 15, 28, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
        }
        // cinzas caindo (de noite fica mais vermelho)
        ctx.fillStyle = this.noite ? "rgba(200, 40, 60, 0.7)" : "rgba(111, 106, 115, 0.6)";
        for (const c of this.cinzas) ctx.fillRect(Math.round(c.x), Math.round(c.y), 1, 2);
        // clarao do relampago
        if (this.flash > 0) {
          ctx.fillStyle = `rgba(255, 59, 59, ${0.3 * this.flash})`;
          ctx.fillRect(0, 0, LARGURA, ALTURA);
        }
      },
    });
    this.graphics.use(desenho);
  }

  onPreUpdate(engine: Engine, elapsed: number) {
    const s = elapsed / 1000;
    this.tempo += elapsed;
    for (const c of this.cinzas) {
      c.y += c.v * s;
      c.x += Math.sin((this.tempo + c.v * 300) / 900) * 4 * s; // balanca um pouco
      if (c.y > ALTURA) {
        c.y = -2;
        c.x = Math.random() * LARGURA;
      }
    }
    for (const n of this.nevoa) {
      n.x += n.v * s;
      if (n.x - n.r > LARGURA) n.x = -n.r;
    }

    // de vez em qnd passa um morcego (de noite passa mais)
    this.proximoMorcego -= elapsed;
    if (this.proximoMorcego <= 0) {
      this.proximoMorcego = (this.noite ? 3000 : 7000) + Math.random() * 5000;
      engine.currentScene.add(new Morcego(Math.random() < 0.5));
    }

    if (this.flash > 0) this.flash = Math.max(0, this.flash - s * 2.5);
    if (!this.noite || elapsed === 0) return;
    this.proximoRelampago -= elapsed;
    if (this.proximoRelampago <= 0) {
      this.proximoRelampago = 9000 + Math.random() * 12000; // entre 9 e 21s
      this.flash = 1;
      engine.currentScene.camera.shake(1, 1, 200);
    }
  }
}

// morcego passando de um lado pro outro da tela
export class Morcego extends Actor {
  private base: number;
  private tempo = Math.random() * 1000;

  constructor(praDireita: boolean) {
    const y = 15 + Math.random() * (ALTURA - 30);
    super({
      pos: vec(praDireita ? -10 : LARGURA + 10, y),
      vel: vec(praDireita ? 55 : -55, 0),
      z: 92, // por cima do escuro
      collisionType: CollisionType.PreventCollision,
    });
    this.base = y;
  }

  onInitialize() {
    const voo = animacao(Resources.Morcego, 16, 16, 90);
    voo.flipHorizontal = this.vel.x < 0;
    this.graphics.use(voo);
  }

  onPreUpdate(_engine: Engine, elapsed: number) {
    this.tempo += elapsed;
    this.pos.y = this.base + Math.sin(this.tempo / 200) * 4; // sobe e desce
    if (this.pos.x < -20 || this.pos.x > LARGURA + 20) this.kill();
  }
}

// vela acesa (animacao do figma)
export function vela(x: number, y: number) {
  const v = new Actor({ pos: vec(x, y), z: 20, collisionType: CollisionType.PreventCollision });
  v.graphics.use(animacao(Resources.Vela, 8, 8, 120));
  return v;
}
