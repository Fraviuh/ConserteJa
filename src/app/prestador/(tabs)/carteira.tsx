import { useState } from 'react';
import { Text } from 'react-native';
import { Botao, Cartao, Linha, Tela, s } from '../../../components/ui';
import { useStore } from '../../../data/store';
import { cores, formatarReais } from '../../../theme';

export default function Carteira() {
  const { saldoPrestador, sacar } = useStore();
  const [aviso, setAviso] = useState('');
  return (
    <Tela>
      <Cartao style={{ backgroundColor: cores.primaria, borderColor: cores.primaria }}>
        <Text style={{ color: '#DCE6FF' }}>Saldo disponível</Text>
        <Text style={{ color: '#fff', fontSize: 34, fontWeight: '900' }}>{formatarReais(saldoPrestador)}</Text>
        <Text style={{ color: '#DCE6FF', fontSize: 12 }}>Já descontada a taxa da plataforma (15%)</Text>
      </Cartao>
      <Botao
        titulo="Sacar via Pix"
        icone="flash"
        variante="sucesso"
        desabilitado={saldoPrestador <= 0}
        onPress={() => setAviso(`Saque de ${formatarReais(sacar())} enviado para a chave Pix carlos@exemplo.com`)}
      />
      {aviso ? <Text style={{ color: cores.sucesso, fontWeight: '600' }}>{aviso}</Text> : null}
      <Cartao>
        <Text style={s.subtitulo}>Últimas movimentações</Text>
        <Linha icone="arrow-down-circle" texto="Serviço #1042 · Hidráulica" direita={<Text style={{ color: cores.sucesso }}>+ R$ 93,50</Text>} />
        <Linha icone="arrow-down-circle" texto="Serviço #1031 · Elétrica" direita={<Text style={{ color: cores.sucesso }}>+ R$ 102,00</Text>} />
        <Linha icone="arrow-up-circle" texto="Saque Pix" direita={<Text style={{ color: cores.erro }}>- R$ 400,00</Text>} />
      </Cartao>
    </Tela>
  );
}
