import { View } from 'react-native';
import { Cartao, GraficoBarras, Indicador, ItemLista, Linha, Secao, Tela, Titulo } from '../../components/ui';
import { COMISSAO } from '../../data/mock';
import { cores, espaco, formatarReais } from '../../theme';

const comissaoMeses = [
  { rotulo: 'Jul', valor: 1450 },
  { rotulo: 'Ago', valor: 1980 },
  { rotulo: 'Set', valor: 1720 },
  { rotulo: 'Out', valor: 2310 },
  { rotulo: 'Nov', valor: 2640 },
  { rotulo: 'Dez', valor: 2838 },
];

export default function AdminFinancas() {
  const recebido = 18920;
  return (
    <Tela topo>
      <Titulo>Finanças</Titulo>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        <Indicador icone="arrow-down" rotulo="Pagamentos recebidos" valor={formatarReais(recebido)} />
        <Indicador icone="arrow-up" rotulo="Saques de prestadores" valor={formatarReais(12340)} />
      </View>
      <Cartao>
        <Secao titulo={`Comissão (${COMISSAO * 100}%)`} acao={formatarReais(recebido * COMISSAO)} />
        <GraficoBarras dados={comissaoMeses} formatar={(v) => formatarReais(v).replace(',00', '')} />
      </Cartao>
      <Secao titulo="Saques pendentes" />
      <ItemLista icone="person-outline" corDestaque={cores.alerta} titulo="Carlos Lima" sub="Pix" subDestaque="R$ 400,00" />
      <ItemLista icone="person-outline" corDestaque={cores.alerta} titulo="Renata Alves" sub="Pix" subDestaque="R$ 1.250,00" />
      <Secao titulo="Configurações gerais" />
      <Cartao>
        <Linha icone="settings-outline" texto={`Taxa de comissão: ${COMISSAO * 100}%`} />
        <Linha icone="document-text-outline" texto="Termos de uso · versão 1.0" />
      </Cartao>
    </Tela>
  );
}
