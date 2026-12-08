import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Botao, Cartao, IconeSuave, Linha, Secao, Tela, s, type NomeIcone } from '../../components/ui';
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
        <View style={{ borderTopWidth: 1, borderColor: cores.borda, paddingTop: espaco.md, marginTop: espaco.xs, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={s.subtitulo}>Total</Text>
          <Text style={[s.subtitulo, { color: cores.primaria, fontSize: 20 }]}>{formatarReais(cat.precoBase)}</Text>
        </View>
      </Cartao>

      <Secao titulo="Forma de pagamento" />
      {formas.map((f) => (
        <Pressable key={f.id} onPress={() => setForma(f.id)}>
          <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, borderWidth: 2, borderColor: forma === f.id ? cores.primaria : 'transparent' }}>
            <IconeSuave icone={f.icone} />
            <View style={{ flex: 1 }}>
              <Text style={s.rotulo}>{f.nome}</Text>
              <Text style={s.suave}>{f.detalhe}</Text>
            </View>
            <Ionicons name={forma === f.id ? 'radio-button-on' : 'radio-button-off'} size={22} color={cores.primaria} />
          </Cartao>
        </Pressable>
      ))}

      <Cartao style={{ backgroundColor: cores.primariaClara }}>
        <Linha icone="shield-checkmark" texto="O valor fica reservado e só é repassado ao prestador quando o serviço for concluído." />
      </Cartao>

      <Botao titulo="Autorizar cobrança e pedir serviço" icone="lock-closed" onPress={confirmar} />
    </Tela>
  );
}
