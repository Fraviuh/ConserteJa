import { useState } from 'react';
import { Text, View } from 'react-native';
import { Botao, Cartao, GraficoBarras, ItemLista, Secao, Tela, Titulo, s } from '../../../components/ui';
import { useStore } from '../../../data/store';
import { cores, espaco, formatarReais } from '../../../theme';

const ganhosSemana = [
  { rotulo: 'Seg', valor: 180 },
  { rotulo: 'Ter', valor: 290 },
  { rotulo: 'Qua', valor: 220 },
  { rotulo: 'Qui', valor: 360 },
  { rotulo: 'Sex', valor: 195 },
  { rotulo: 'Sáb', valor: 270 },
];

export default function Carteira() {
  const { saldoPrestador, sacar } = useStore();
  const [aviso, setAviso] = useState('');
  return (
    <Tela topo>
      <Titulo>Carteira</Titulo>
      <Cartao style={{ backgroundColor: cores.primaria }}>
        <Text style={{ color: '#DCE6FF', fontSize: 13 }}>Saldo disponível</Text>
        <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800' }}>{formatarReais(saldoPrestador)}</Text>
        <Text style={{ color: '#DCE6FF', fontSize: 12 }}>Já descontada a taxa da plataforma (15%)</Text>
      </Cartao>
      <Botao
        titulo="Sacar via Pix"
        icone="flash"
        desabilitado={saldoPrestador <= 0}
        onPress={() => setAviso(`Saque de ${formatarReais(sacar())} enviado para a chave Pix carlos@exemplo.com`)}
      />
      {aviso ? <Text style={{ color: cores.sucesso, fontWeight: '600' }}>{aviso}</Text> : null}

      <Cartao>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={s.subtitulo}>Ganhos da semana</Text>
          <Text style={[s.suave, { fontSize: 13 }]}>{formatarReais(ganhosSemana.reduce((t, d) => t + d.valor, 0))}</Text>
        </View>
        <View style={{ marginTop: espaco.sm }}>
          <GraficoBarras dados={ganhosSemana} destaque={3} formatar={(v) => formatarReais(v).replace(',00', '')} />
        </View>
      </Cartao>

      <Secao titulo="Últimas movimentações" acao="Ver tudo" />
      <ItemLista icone="arrow-down" corDestaque={cores.sucesso} titulo="Serviço #1042 · Hidráulica" subDestaque="+ R$ 93,50" sub="ontem" />
      <ItemLista icone="arrow-down" corDestaque={cores.sucesso} titulo="Serviço #1031 · Elétrica" subDestaque="+ R$ 102,00" sub="há 3 dias" />
      <ItemLista icone="arrow-up" corDestaque={cores.erro} titulo="Saque Pix" subDestaque="- R$ 400,00" sub="há 5 dias" />
    </Tela>
  );
}
