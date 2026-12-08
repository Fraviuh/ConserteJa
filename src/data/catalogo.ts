import type { Categoria, StatusPedido } from './tipos';

// Tabela de preços fixos do piloto. O cliente paga exatamente este valor;
// a plataforma retém a comissão configurada no Admin e repassa o resto ao prestador.
export const categorias: Categoria[] = [
  {
    id: 'eletrica',
    nome: 'Elétrica',
    icone: 'flash',
    resumo: 'Tomadas, chuveiros, iluminação e disjuntores',
    servicos: [
      { id: 'tomada', nome: 'Troca de tomada ou interruptor (até 3 pontos)', preco: 90, duracao: 'até 1h' },
      { id: 'chuveiro', nome: 'Instalação ou troca de chuveiro elétrico', preco: 140, duracao: 'até 1h30' },
      { id: 'luminaria', nome: 'Instalação de luminária ou lustre', preco: 120, duracao: 'até 1h30' },
      { id: 'disjuntor', nome: 'Diagnóstico de queda de energia / disjuntor', preco: 150, duracao: 'até 2h' },
    ],
  },
  {
    id: 'hidraulica',
    nome: 'Hidráulica',
    icone: 'water',
    resumo: 'Vazamentos, torneiras, descargas e entupimentos',
    servicos: [
      { id: 'vazamento', nome: 'Reparo de vazamento em pia ou torneira', preco: 130, duracao: 'até 1h30' },
      { id: 'torneira', nome: 'Troca de torneira, sifão ou flexível', preco: 100, duracao: 'até 1h' },
      { id: 'desentupimento', nome: 'Desentupimento de pia ou ralo', preco: 160, duracao: 'até 2h' },
      { id: 'descarga', nome: 'Reparo de caixa acoplada ou válvula de descarga', preco: 120, duracao: 'até 1h30' },
    ],
  },
  {
    id: 'climatizacao',
    nome: 'Climatização',
    icone: 'snow',
    resumo: 'Limpeza e instalação de ar-condicionado split',
    servicos: [
      { id: 'limpeza-split', nome: 'Limpeza de split até 12.000 BTU', preco: 180, duracao: 'até 2h' },
      { id: 'instalacao-split', nome: 'Instalação de split até 12.000 BTU (sem material)', preco: 480, duracao: 'até 4h' },
      { id: 'diagnostico-ar', nome: 'Diagnóstico de ar-condicionado que não gela', preco: 150, duracao: 'até 1h30' },
    ],
  },
  {
    id: 'montagem',
    nome: 'Montagem',
    icone: 'hammer',
    resumo: 'Móveis, painéis e suportes de TV',
    servicos: [
      { id: 'guarda-roupa', nome: 'Montagem de guarda-roupa (até 6 portas)', preco: 240, duracao: 'até 4h' },
      { id: 'rack', nome: 'Montagem de rack ou painel de TV', preco: 130, duracao: 'até 2h' },
      { id: 'cama', nome: 'Montagem de cama, berço ou cômoda', preco: 140, duracao: 'até 2h' },
      { id: 'suporte-tv', nome: 'Instalação de suporte de TV na parede', preco: 110, duracao: 'até 1h' },
    ],
  },
];

export function categoriaPorId(id: string) {
  return categorias.find((c) => c.id === id) ?? categorias[0];
}

export function servicoPorId(categoriaId: string, servicoId: string) {
  const c = categoriaPorId(categoriaId);
  return c.servicos.find((s) => s.id === servicoId) ?? c.servicos[0];
}

export const nomesStatus: Record<StatusPedido, string> = {
  buscando: 'Buscando prestador',
  aceito: 'Aceito',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

// Coordenadas aproximadas dos bairros atendidos no piloto (para estimar distância).
export const bairrosCampinas: Record<string, { lat: number; lng: number }> = {
  'Cambuí': { lat: -22.8935, lng: -47.0526 },
  'Centro': { lat: -22.9056, lng: -47.0608 },
  'Taquaral': { lat: -22.8738, lng: -47.056 },
  'Barão Geraldo': { lat: -22.8236, lng: -47.079 },
  'Guanabara': { lat: -22.8899, lng: -47.0702 },
  'Castelo': { lat: -22.8838, lng: -47.0763 },
  'Jardim Proença': { lat: -22.9126, lng: -47.0468 },
  'Swift': { lat: -22.9227, lng: -47.0712 },
};
