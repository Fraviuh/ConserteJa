export const cores = {
  primaria: '#1F5EFF',
  primariaEscura: '#1846C4',
  destaque: '#FF7A1A',
  fundo: '#F5F7FB',
  cartao: '#FFFFFF',
  texto: '#14213D',
  textoSuave: '#5B6478',
  borda: '#E3E7EF',
  sucesso: '#1FA35B',
  alerta: '#E8A317',
  erro: '#D64545',
};

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export function formatarReais(valor: number) {
  const [inteiro, centavos] = valor.toFixed(2).split('.');
  return 'R$ ' + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + centavos;
}
