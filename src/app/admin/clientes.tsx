import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useToast } from '../../components/toast';
import { Avatar, Botao, Campo, Cartao, Tela, Titulo, Vazio, s } from '../../components/ui';
import { reputacaoCliente } from '../../data/consultas';
import { useStore } from '../../data/store';
import { enderecoCompleto, nota, quando } from '../../lib/formato';
import { cores, espaco, formatarReais } from '../../theme';

export default function AdminClientes() {
  const { banco, bloquearCliente } = useStore();
  const toast = useToast();
  const [busca, setBusca] = useState('');
  const termo = busca.trim().toLowerCase();
  const lista = banco.clientes.filter((c) => !termo || `${c.nome} ${c.email} ${c.cpf}`.toLowerCase().includes(termo));

  return (
    <Tela topo largo>
      <Titulo sub={`${banco.clientes.length} clientes cadastrados`}>Clientes</Titulo>
      <Campo rotulo="Buscar" value={busca} onChangeText={setBusca} placeholder="Nome, e-mail ou CPF" />
      {lista.length === 0 ? <Vazio icone="people-outline" titulo="Nenhum cliente encontrado" /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md, alignItems: 'flex-start' }}>
        {lista.map((c) => {
          const pedidos = banco.pedidos.filter((p) => p.clienteId === c.id);
          const gasto = pedidos.filter((p) => p.pagamento.status === 'capturado').reduce((t, p) => t + p.valor, 0);
          const rep = reputacaoCliente(banco, c.id);
          return (
            <Cartao key={c.id} style={{ flexBasis: 340, flexGrow: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
                <Avatar nome={c.nome} cor={c.bloqueado ? cores.erro : cores.primaria} />
                <View style={{ flex: 1 }}>
                  <Text style={s.rotulo}>{c.nome}</Text>
                  <Text style={{ color: c.bloqueado ? cores.erro : cores.sucesso, fontWeight: '700', fontSize: 12 }}>{c.bloqueado ? 'Bloqueado' : 'Ativo'} · desde {quando(c.criadoEm)}</Text>
                </View>
              </View>
              <Text style={[s.suave, { fontSize: 13 }]}>{c.email} · {c.celular} · CPF {c.cpf}</Text>
              <Text style={[s.suave, { fontSize: 13 }]}>{enderecoCompleto(c.endereco)}</Text>
              <Text style={{ color: cores.texto, fontSize: 13 }}>
                {pedidos.length} pedidos · {formatarReais(gasto)} pagos · nota dos prestadores {nota(rep.nota)}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xs }}>
                {pedidos.slice(0, 4).map((p) => (
                  <Text key={p.id} onPress={() => router.push(`/admin/pedido/${p.id}`)} style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }}>
                    #{p.id}
                  </Text>
                ))}
              </View>
              <Botao
                titulo={c.bloqueado ? 'Desbloquear conta' : 'Bloquear conta'}
                variante={c.bloqueado ? 'secundario' : 'perigo'}
                pequeno
                onPress={() => {
                  bloquearCliente(c.id, !c.bloqueado);
                  toast.sucesso(c.bloqueado ? `${c.nome} desbloqueado.` : `${c.nome} bloqueado. Novos pedidos ficam impedidos.`);
                }}
              />
            </Cartao>
          );
        })}
      </View>
    </Tela>
  );
}
