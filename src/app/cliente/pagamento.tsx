import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Botao, Cartao, Linha, Tela, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId } from '../../data/mock';
import { useStore } from '../../data/store';
import { cores, espaco, formatarReais } from '../../theme';

type Params = { categoria: string; descricao: string; data: string; horario: string; endereco: string };

const formas: { id: string; nome: string; icone: NomeIcone; detalhe: string }[] = [
  { id: 'cartao', nome: 'Cartão de crédito', icone: 'card', detalhe: 'Visa •••• 4321' },
  { id: 'pix', nome: 'Pix', icone: 'qr-code', detalhe: 'Aprovação na hora' },
];

export default function Pagamento() {
  const p = useLocalSearchParams<Params>();
  const { criarPedido } = useStore();
  const [forma, setForma] = useState('cartao');
  const cat = categoriaPorId(p.categoria);

  const confirmar = () => {
    const id = criarPedido({
      categoriaId: cat.id,
      descricao: p.descricao,
      endereco: p.endereco,
      bairro: 'Centro',
      data: p.data,
      horario: p.horario,
      valor: cat.precoBase,
    });
    router.dismissTo(`/cliente/pedido/${id}`);
  };

  return (
    <Tela>
      <Cartao>
        <Text style={s.subtitulo}>Resumo do pedido</Text>
        <Linha icone="construct" texto={cat.nome} />
        <Linha icone="document-text" texto={p.descricao} />
        <Linha icone="calendar" texto={`${p.data} às ${p.horario}`} />
        <Linha icone="location" texto={p.endereco} />
        <View style={{ borderTopWidth: 1, borderColor: cores.borda, paddingTop: espaco.sm, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={s.subtitulo}>Total</Text>
          <Text style={s.subtitulo}>{formatarReais(cat.precoBase)}</Text>
        </View>
      </Cartao>

      <Text style={s.subtitulo}>Forma de pagamento</Text>
      {formas.map((f) => (
        <Pressable key={f.id} onPress={() => setForma(f.id)}>
          <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, borderColor: forma === f.id ? cores.primaria : cores.borda }}>
            <Ionicons name={f.icone} size={24} color={cores.primaria} />
            <View style={{ flex: 1 }}>
              <Text style={s.rotulo}>{f.nome}</Text>
              <Text style={s.suave}>{f.detalhe}</Text>
            </View>
            <Ionicons name={forma === f.id ? 'radio-button-on' : 'radio-button-off'} size={22} color={cores.primaria} />
          </Cartao>
        </Pressable>
      ))}

      <Cartao style={{ backgroundColor: '#EEF3FF', borderColor: '#EEF3FF' }}>
        <Linha icone="shield-checkmark" texto="O valor fica reservado e só é repassado ao prestador quando o serviço for concluído." />
      </Cartao>

      <Botao titulo="Autorizar cobrança e pedir serviço" icone="lock-closed" onPress={confirmar} />
    </Tela>
  );
}
