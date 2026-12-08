import { Actor, Canvas, CollisionType, Vector, vec } from "excalibur";
import { ALTURA, LARGURA } from "../config";

// escuro da noite com um circulo de luz em volta do neville
export class Escuridao extends Actor {
  forca = 0; // 0 = dia, 1 = noite
  alvo = 0; // a forca vai mudando aos poucos ate chegar aqui
  luz: Vector = vec(LARGURA / 2, ALTURA / 2);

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
        const luz = ctx.createRadialGradient(this.luz.x, this.luz.y, 8, this.luz.x, this.luz.y, 62);
        luz.addColorStop(0, "rgba(0,0,0,1)");
        luz.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = luz;
        ctx.fillRect(0, 0, LARGURA, ALTURA);
        ctx.globalCompositeOperation = "source-over";
      },
    });
    this.graphics.use(desenho);
  }

  onPreUpdate(_engine: unknown, elapsed: number) {
    const passo = elapsed / 2500; // leva uns 2,5s pra escurecer
    if (this.forca < this.alvo) this.forca = Math.min(this.alvo, this.forca + passo);
    if (this.forca > this.alvo) this.forca = Math.max(this.alvo, this.forca - passo);
  }
}
