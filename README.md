# Fames Noctis

Jogo top-down de sobrevivência inspirado no livro **Eu Sou a Lenda**, de Richard Matheson.
Feito com Excalibur.js, TypeScript e Vite.

*Fames noctis* = fome da noite, em latim.

## Jogar

- **Site do jogo:** https://diasdasilvajoaovitor673-ship-it.github.io/A-ultima-casa/
- **Jogar direto:** https://diasdasilvajoaovitor673-ship-it.github.io/A-ultima-casa/jogar.html
- **Cronograma (Gantt):** https://github.com/users/diasdasilvajoaovitor673-ship-it/projects/2

Você é o Robert Neville, o ultimo homem vivo. De dia junta madeira, estacas e alho e prega
tabua nas janelas. De noite os vampiros vem. Aguenta 3 noites.

## Controles

| Tecla | O que faz |
|---|---|
| WASD | andar |
| Setas / Espaço | atirar estaca |
| E | pregar tabua ou pendurar alho (perto da janela) |
| N | pular o resto do dia |
| Esc | pausar |

## Rodar

```
npm install
npm run dev
```

## O que a gente reaproveitou do Refract

O Refract foi nosso jogo anterior (tbm em Excalibur). Pra ganhar tempo pegamos umas partes dele,
e nos arquivos tem um comentario no topo dizendo o q veio de la.

- config do engine (tela 320x180 em pixel art) e o F1 pra ver as colisoes — `src/main.ts`
- carregamento da fonte com BASE_URL (pra funcionar no github pages) — `src/resources.ts, src/ui/fonte.ts`
- tela de carregando com barrinha — `src/ui/carregador.ts`
- menu de pausa com ESC (congela o jogo com timescale) — `src/ui/pausa.ts, src/scenes/jogo.ts`
- ideia dos grupos de colisao — `src/grupos.ts`
- deploy automatico no github pages — `vite.config.ts, .github/workflows/deploy.yml`
- movimento com WASD, tiro em 8 direcoes e o pisca qnd leva dano — `src/actors/jogador.ts`
- a bala do refract virou a estaca — `src/actors/estaca.ts`
- cortina preta na entrada da cena — `src/efeitos.ts`
- os robos q perseguiam o jogador viraram os vampiros (a parte das janelas é nova) — `src/actors/vampiro.ts`

## Arte

Toda a arte (telas, cenario, neville, criaturas, itens e hud) foi feita em pixel art no Figma
e fica em `src/assets`.

## Onde fica cada coisa

- `index.html` é o site do jogo e `jogar.html` é o jogo
- `src/scenes`: as telas (menu, historia, jogo, game over, vitoria)
- `src/actors`: jogador, vampiro, estaca, janela, parede, item
- `src/ui`: hud, escuro da noite, pausa, textos
- `src/mapa.ts`: a casa e o quintal
