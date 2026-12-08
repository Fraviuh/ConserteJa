import { Text, View } from 'react-native';
import { Cartao, Indicador, Linha, Tela, s } from '../../components/ui';
import { COMISSAO } from '../../data/mock';
import { cores, espaco, formatarReais } from '../../theme';

export default function AdminFinancas() {
  const recebido = 18920;
  return (
    <Tela>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md }}>
        <Indicador icone="arrow-down-circle" rotulo="Pagamentos recebidos" valor={formatarReais(recebido)} />
        <Indicador icone="arrow-up-circle" rotulo="Saques de prestadores" valor={formatarReais(12340)} />
        <Indicador icone="pie-chart" rotulo={`Comissão (${COMISSAO * 100}%)`} valor={formatarReais(recebido * COMISSAO)} />
      </View>
      <Cartao>
        <Text style={s.subtitulo}>Saques pendentes</Text>
        <Linha icone="person" texto="Carlos Lima · Pix" direita={<Text style={{ color: cores.alerta }}>R$ 400,00</Text>} />
        <Linha icone="person" texto="Renata Alves · Pix" direita={<Text style={{ color: cores.alerta }}>R$ 1.250,00</Text>} />
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Configurações gerais</Text>
        <Linha icone="settings" texto={`Taxa de comissão: ${COMISSAO * 100}%`} />
        <Linha icone="document-text" texto="Termos de uso · versão 1.0" />
      </Cartao>
    </Tela>
  );
}
