// aproveitado do refract
import { DefaultLoader } from "excalibur";

// tela de carregando: fundo preto com uma barrinha
// (tira aquela tela azul com botao de play q o excalibur tem)
export class Carregador extends DefaultLoader {
  onDraw(ctx: CanvasRenderingContext2D) {
    const L = ctx.canvas.width;
    const A = ctx.canvas.height;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, L, A);
    const largura = L * 0.4;
    ctx.fillStyle = "#1a1a33";
    ctx.fillRect((L - largura) / 2, A / 2, largura, 4);
    ctx.fillStyle = "#c8283c";
    ctx.fillRect((L - largura) / 2, A / 2, largura * this.progress, 4);
  }
}
