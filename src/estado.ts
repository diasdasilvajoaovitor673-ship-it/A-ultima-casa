// dados da partida (vida, recursos e em q noite tá)
export const Estado = {
  noite: 1,
  hp: 5,
  hpMax: 5,
  estacas: 8,
  tabuas: 3,
  alho: 0,
  pausado: false,

  // zera tudo pra comecar de novo
  reiniciar() {
    this.noite = 1;
    this.hp = this.hpMax;
    this.estacas = 8;
    this.tabuas = 3;
    this.alho = 0;
    this.pausado = false;
  },
};
