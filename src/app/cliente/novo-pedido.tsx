import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Botao, Campo, Cartao, Tela, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId, categorias } from '../../data/mock';
import { cores, espaco, formatarReais } from '../../theme';

const datas = ['Hoje', 'Amanhã', 'Sex 11/12', 'Sáb 12/12'];
const horarios = ['08:00', '10:00', '14:00', '16:00', '18:00'];

function Chips({ opcoes, valor, onChange }: { opcoes: string[]; valor: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm }}>
      {opcoes.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[s.chip, o === valor && { backgroundColor: cores.primaria, borderColor: cores.primaria }]}>
          <Text style={{ color: o === valor ? '#fff' : cores.texto, fontWeight: '600' }}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function NovoPedido() {
  const params = useLocalSearchParams<{ categoria?: string }>();
  const [categoria, setCategoria] = useState(params.categoria ?? categorias[0].id);
  const [descricao, setDescricao] = useState('');
  const [fotos, setFotos] = useState(0);
  const [data, setData] = useState(datas[0]);
  const [horario, setHorario] = useState(horarios[4]);
  const [endereco, setEndereco] = useState('Rua das Flores, 120 - Centro');
  const cat = categoriaPorId(categoria);

  return (
    <Tela>
      <Text style={s.subtitulo}>1. Categoria</Text>
      <Chips opcoes={categorias.map((c) => c.nome)} valor={cat.nome} onChange={(nome) => setCategoria(categorias.find((c) => c.nome === nome)!.id)} />

      <Text style={s.subtitulo}>2. Descreva o problema</Text>
      <Campo
        rotulo="O que está acontecendo?"
        value={descricao}
        onChangeText={setDescricao}
        placeholder="Ex.: a torneira da cozinha está pingando sem parar"
        multiline
        style={{ minHeight: 90, textAlignVertical: 'top' }}
      />

      <Text style={s.subtitulo}>3. Fotos</Text>
      <View style={{ flexDirection: 'row', gap: espaco.sm }}>
        {Array.from({ length: fotos }).map((_, i) => (
          <View key={i} style={{ width: 72, height: 72, borderRadius: 12, backgroundColor: cores.borda, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="image" size={28} color={cores.textoSuave} />
          </View>
        ))}
        {fotos < 3 ? (
          <Pressable
            onPress={() => setFotos(fotos + 1)}
            style={{ width: 72, height: 72, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: cores.primaria, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="camera" size={26} color={cores.primaria} />
          </Pressable>
        ) : null}
      </View>

      <Text style={s.subtitulo}>4. Data e horário</Text>
      <Chips opcoes={datas} valor={data} onChange={setData} />
      <Chips opcoes={horarios} valor={horario} onChange={setHorario} />

      <Text style={s.subtitulo}>5. Endereço</Text>
      <Campo rotulo="Onde será o serviço?" value={endereco} onChangeText={setEndereco} />
      <Pressable onPress={() => setEndereco('Rua das Flores, 120 - Centro (localização atual)')} style={{ flexDirection: 'row', gap: espaco.xs, alignItems: 'center' }}>
        <Ionicons name="navigate" size={16} color={cores.primaria} />
        <Text style={{ color: cores.primaria, fontWeight: '600' }}>Usar minha localização</Text>
      </Pressable>

      <Cartao style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name={cat.icone as NomeIcone} size={28} color={cores.destaque} />
        <View style={{ flex: 1, marginLeft: espaco.md }}>
          <Text style={s.suave}>Valor pré-definido</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: cores.texto }}>{formatarReais(cat.precoBase)}</Text>
        </View>
      </Cartao>

      <Botao
        titulo="Continuar para pagamento"
        icone="arrow-forward"
        onPress={() =>
          router.push({
            pathname: '/cliente/pagamento',
            params: { categoria, descricao: descricao || 'Serviço solicitado pelo app', data, horario, endereco },
          })
        }
      />
    </Tela>
  );
}
