import { Actor, Canvas, CollisionType, Vector, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";

// escuro da noite com um circulo de luz em volta do neville
export class Escuridao extends Actor {
  forca = 0; // 0 = dia, 1 = noite
  alvo = 0; // a forca vai mudando aos poucos ate chegar aqui
  luz: Vector = vec(LARGURA / 2, ALTURA / 2);
  private tempo = 0;
  velas: Vector[] = []; // cada vela abre um pouquinho de luz no escuro

  constructor() {
    super({ pos: vec(0, 0), anchor: vec(0, 0), z: 90, collisionType: CollisionType.PreventCollision });
  }

  onInitialize() {
    const desenho = new Canvas({
      width: LARGURA,
      height: ALTURA,
      cache: false, // redesenha todo frame pq a luz anda junto
      draw: (ctx) => {
        ctx.clearRect(0, 0, LARGURA, ALTURA);
        if (this.forca <= 0) return;
        ctx.fillStyle = `rgba(10, 2, 4, ${0.8 * this.forca})`; // escuro meio avermelhado
        ctx.fillRect(0, 0, LARGURA, ALTURA);
        // "apaga" o escuro em volta do neville
        ctx.globalCompositeOperation = "destination-out";
        // o raio treme um pouco, parece luz de vela
        const raio = 62 + Math.sin(this.tempo / 120) * 2 + Math.random() * 2;
        const luz = ctx.createRadialGradient(this.luz.x, this.luz.y, 8, this.luz.x, this.luz.y, raio);
        luz.addColorStop(0, "rgba(0,0,0,1)");
        luz.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = luz;
        ctx.fillRect(0, 0, LARGURA, ALTURA);
        for (const v of this.velas) {
          const r = 20 + Math.random() * 2;
          const g = ctx.createRadialGradient(v.x, v.y, 2, v.x, v.y, r);
          g.addColorStop(0, "rgba(0,0,0,0.8)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(v.x - r, v.y - r, r * 2, r * 2);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    });
    this.graphics.use(desenho);
  }

  onPreUpdate(_engine: unknown, elapsed: number) {
    this.tempo += elapsed;
    const passo = elapsed / 2500; // leva uns 2,5s pra escurecer
    if (this.forca < this.alvo) this.forca = Math.min(this.alvo, this.forca + passo);
    if (this.forca > this.alvo) this.forca = Math.max(this.alvo, this.forca - passo);
  }
}
