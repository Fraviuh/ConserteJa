import { Platform, type ViewStyle } from 'react-native';

// Visual inspirado em interfaces "smart home": fundo cinza-claro, cartões brancos
// bem arredondados, azul vivo como única cor de ação e sombras bem suaves.
export const cores = {
  primaria: '#2F6BFF',
  primariaEscura: '#1F4FD6',
  primariaClara: '#E6EDFF',
  primariaMedia: '#A9C1FF',
  destaque: '#FF8A3D',
  fundo: '#F2F4F8',
  cartao: '#FFFFFF',
  texto: '#111827',
  textoSuave: '#8A93A6',
  borda: '#E8EBF1',
  sucesso: '#22B07D',
  alerta: '#F2A93B',
  erro: '#EF4E4E',
};

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const raio = { sm: 12, md: 18, lg: 24, pilula: 999 };

export const sombra: ViewStyle = Platform.select<ViewStyle>({
  web: { boxShadow: '0px 6px 24px rgba(17, 24, 39, 0.06)' } as ViewStyle,
  default: {
    shadowColor: '#111827',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
});

export function formatarReais(valor: number) {
  const [inteiro, centavos] = valor.toFixed(2).split('.');
  return 'R$ ' + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + centavos;
}
