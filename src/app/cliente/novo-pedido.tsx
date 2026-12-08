import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { FormEndereco, errosEndereco } from '../../components/FormEndereco';
import { useToast } from '../../components/toast';
import { Botao, Campo, Cartao, Chips, Fotos, IconeSuave, Secao, Tela, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId, categorias } from '../../data/catalogo';
import { rascunho } from '../../data/rascunho';
import { useStore } from '../../data/store';
import type { Endereco } from '../../data/tipos';
import { proximosDias, rotuloData } from '../../lib/formato';
import { escolherFotos } from '../../lib/navegador';
import { cores, espaco, formatarReais } from '../../theme';

const HORARIOS = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

function horariosDisponiveis(data: string) {
  if (data !== proximosDias(1)[0]) return HORARIOS;
  const limite = new Date().getHours() + 2; // antecedência mínima de 2h
  return HORARIOS.filter((h) => Number(h.slice(0, 2)) >= limite);
}

export default function NovoPedido() {
  const params = useLocalSearchParams<{ categoria?: string; servico?: string }>();
  const { clienteAtual } = useStore();
  const toast = useToast();
  const salvo = rascunho.ler();
  const anterior = salvo && (!params.categoria || salvo.categoriaId === params.categoria) && (!params.servico || salvo.servicoId === params.servico) ? salvo : null;
  const [categoria, setCategoria] = useState(anterior?.categoriaId ?? params.categoria ?? categorias[0].id);
  const [servico, setServico] = useState(anterior?.servicoId ?? params.servico ?? categoriaPorId(params.categoria ?? categorias[0].id).servicos[0].id);
  const [descricao, setDescricao] = useState(anterior?.descricao ?? '');
  const [fotos, setFotos] = useState<string[]>(anterior?.fotos ?? []);
  const [lendoFotos, setLendoFotos] = useState(false);
  const dias = proximosDias(7).filter((d) => horariosDisponiveis(d).length > 0);
  const [data, setData] = useState(anterior?.data ?? dias[0]);
  const [horario, setHorario] = useState(anterior?.horario ?? horariosDisponiveis(dias[0])[0]);
  const [endereco, setEndereco] = useState<Endereco>(anterior?.endereco ?? clienteAtual?.endereco ?? { cep: '', logradouro: '', numero: '', bairro: '', cidade: '', uf: '' });
  const [erroDescricao, setErroDescricao] = useState('');
  const [errosEnd, setErrosEnd] = useState<Partial<Record<keyof Endereco, string>>>({});
  if (!clienteAtual) return <Redirect href="/cliente/entrar" />;

  const cat = categoriaPorId(categoria);
  const sv = cat.servicos.find((x) => x.id === servico) ?? cat.servicos[0];
  const horarios = horariosDisponiveis(data);

  const trocarCategoria = (nome: string) => {
    const c = categorias.find((x) => x.nome === nome)!;
    setCategoria(c.id);
    setServico(c.servicos[0].id);
  };

  const trocarData = (d: string) => {
    setData(d);
    if (!horariosDisponiveis(d).includes(horario)) setHorario(horariosDisponiveis(d)[0]);
  };

  const addFotos = async () => {
    setLendoFotos(true);
    try {
      const novas = await escolherFotos(4 - fotos.length);
      if (novas.length) {
        setFotos([...fotos, ...novas].slice(0, 4));
        toast.sucesso(novas.length === 1 ? 'Foto adicionada.' : `${novas.length} fotos adicionadas.`);
      }
    } catch (e) {
      toast.erro((e as Error).message);
    } finally {
      setLendoFotos(false);
    }
  };

  const continuar = () => {
    const ee = errosEndereco(endereco);
    const ed = descricao.trim().length < 10 ? 'Conte em pelo menos 10 caracteres o que está acontecendo.' : '';
    setErrosEnd(ee);
    setErroDescricao(ed);
    if (ed || Object.keys(ee).length) return toast.erro('Revise os campos destacados.');
    rascunho.salvar({ categoriaId: cat.id, servicoId: sv.id, descricao: descricao.trim(), fotos, data, horario, endereco });
    router.push('/cliente/pagamento');
  };

  return (
    <Tela>
      <Secao titulo="1. Categoria" />
      <Chips opcoes={categorias.map((c) => c.nome)} valor={cat.nome} onChange={trocarCategoria} />

      <Secao titulo="2. Serviço (preço fechado)" />
      {cat.servicos.map((x) => {
        const sel = x.id === sv.id;
        return (
          <Pressable key={x.id} onPress={() => setServico(x.id)}>
            <Cartao style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, borderWidth: 2, borderColor: sel ? cores.primaria : 'transparent', paddingVertical: 14 }}>
              <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={22} color={cores.primaria} />
              <View style={{ flex: 1 }}>
                <Text style={s.rotulo}>{x.nome}</Text>
                <Text style={[s.suave, { fontSize: 12 }]}>Duração estimada: {x.duracao}</Text>
              </View>
              <Text style={{ fontWeight: '800', color: cores.texto }}>{formatarReais(x.preco)}</Text>
            </Cartao>
          </Pressable>
        );
      })}
      <Text style={[s.suave, { fontSize: 12 }]}>Peças e materiais não estão incluídos. Se o prestador identificar outro problema, ele combina com você pelo chat antes de qualquer serviço extra.</Text>

      <Secao titulo="3. Descreva o problema" />
      <Campo
        rotulo="O que está acontecendo?"
        value={descricao}
        onChangeText={setDescricao}
        placeholder="Ex.: a torneira da cozinha pinga mesmo fechada"
        multiline
        erro={erroDescricao}
        style={{ minHeight: 90, textAlignVertical: 'top' }}
      />
      <Text style={[s.suave, { fontSize: 13, fontWeight: '600' }]}>Fotos (opcional, até 4)</Text>
      <Fotos fotos={fotos} onAdicionar={addFotos} carregando={lendoFotos} onRemover={(i) => setFotos(fotos.filter((_, j) => j !== i))} />

      <Secao titulo="4. Data e horário" />
      <Chips opcoes={dias.map(rotuloData)} valor={rotuloData(data)} onChange={(r) => trocarData(dias.find((d) => rotuloData(d) === r)!)} />
      <Chips opcoes={horarios} valor={horario} onChange={setHorario} />
      <Text style={[s.suave, { fontSize: 12 }]}>O prestador chega dentro de uma janela de 1 hora a partir do horário escolhido.</Text>

      <Secao titulo="5. Endereço do serviço" />
      <FormEndereco valor={endereco} onChange={setEndereco} erros={errosEnd} />

      <Cartao style={{ flexDirection: 'row', alignItems: 'center' }}>
        <IconeSuave icone={cat.icone as NomeIcone} tamanho={52} cor={cores.destaque} />
        <View style={{ flex: 1, marginLeft: espaco.xs }}>
          <Text style={s.suave}>Valor pré-definido</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: cores.texto }}>{formatarReais(sv.preco)}</Text>
        </View>
      </Cartao>

      <Botao titulo="Continuar para pagamento" icone="arrow-forward" onPress={continuar} />
    </Tela>
  );
}
