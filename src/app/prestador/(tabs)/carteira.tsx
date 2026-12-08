import { useState } from 'react';
import { Text, View } from 'react-native';
import { useToast } from '../../../components/toast';
import { Botao, Campo, Cartao, GraficoBarras, ItemLista, Secao, Tela, Titulo, s } from '../../../components/ui';
import { liquidoPrestador, saldoPrestador } from '../../../data/consultas';
import { useStore } from '../../../data/store';
import { isoLocal, quando } from '../../../lib/formato';
import { cores, espaco, formatarReais } from '../../../theme';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const nomeSaque = { pendente: 'Em análise', pago: 'Pago', recusado: 'Recusado' };
const corSaque = { pendente: cores.alerta, pago: cores.sucesso, recusado: cores.erro };

export default function Carteira() {
  const { banco, prestadorAtual, solicitarSaque } = useStore();
  const toast = useToast();
  const [valor, setValor] = useState('');
  const [verTudo, setVerTudo] = useState(false);
  if (!prestadorAtual) return null;
  const eu = prestadorAtual;
  const saldo = saldoPrestador(banco, eu.id);
  const aReceber = banco.pedidos.filter((p) => p.prestadorId === eu.id && (p.status === 'aceito' || p.status === 'em_andamento')).reduce((t, p) => t + liquidoPrestador(p), 0);
  const lancamentos = banco.lancamentos.filter((l) => l.prestadorId === eu.id);
  const saques = banco.saques.filter((x) => x.prestadorId === eu.id);
  const pendente = saques.find((x) => x.status === 'pendente');

  const semana = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const iso = isoLocal(d);
    return {
      rotulo: DIAS[d.getDay()],
      valor: lancamentos.filter((l) => l.tipo === 'credito' && isoLocal(new Date(l.em)) === iso).reduce((t, l) => t + l.valor, 0),
    };
  });
  const totalSemana = semana.reduce((t, d) => t + d.valor, 0);

  const sacar = () => {
    const v = valor ? Number(valor.replace(/\./g, '').replace(',', '.')) : saldo;
    const ok = toast.tentar(() => solicitarSaque(v), `Saque de ${formatarReais(v)} solicitado. A equipe financeira faz o Pix em até 1 dia útil.`);
    if (ok) setValor('');
  };

  return (
    <Tela topo>
      <Titulo>Carteira</Titulo>
      <Cartao style={{ backgroundColor: cores.primaria }}>
        <Text style={{ color: '#DCE6FF', fontSize: 13 }}>Saldo disponível</Text>
        <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800' }}>{formatarReais(saldo)}</Text>
        <Text style={{ color: '#DCE6FF', fontSize: 12 }}>
          Já descontada a comissão da plataforma · {formatarReais(aReceber)} a receber de serviços em andamento
        </Text>
      </Cartao>

      <Cartao>
        <Text style={s.subtitulo}>Sacar via Pix</Text>
        {pendente ? (
          <Text style={{ color: cores.alerta, fontWeight: '600' }}>
            Saque de {formatarReais(pendente.valor)} em análise desde {quando(pendente.solicitadoEm)}. Você pode pedir outro quando ele for pago.
          </Text>
        ) : (
          <>
            <Campo
              rotulo="Valor (deixe vazio para sacar tudo)"
              value={valor}
              onChangeText={(t) => setValor(t.replace(/[^\d,]/g, ''))}
              keyboardType="decimal-pad"
              placeholder={formatarReais(saldo).replace('R$ ', '')}
              dica={`Chave Pix: ${eu.chavePix} · mínimo R$ 20,00`}
            />
            <Botao titulo="Solicitar saque" icone="flash" desabilitado={saldo < 20} onPress={sacar} />
          </>
        )}
      </Cartao>

      <Cartao>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={s.subtitulo}>Ganhos dos últimos 7 dias</Text>
          <Text style={[s.suave, { fontSize: 13 }]}>{formatarReais(totalSemana)}</Text>
        </View>
        <View style={{ marginTop: espaco.sm }}>
          <GraficoBarras dados={semana} formatar={(v) => formatarReais(v).replace(',00', '')} />
        </View>
      </Cartao>

      {saques.length ? <Secao titulo="Saques" /> : null}
      {saques.map((x) => (
        <ItemLista
          key={x.id}
          icone="arrow-up"
          corDestaque={corSaque[x.status]}
          titulo={`Pix ${formatarReais(x.valor)}`}
          subDestaque={nomeSaque[x.status]}
          sub={x.resolvidoEm ? quando(x.resolvidoEm) : `solicitado ${quando(x.solicitadoEm)}`}
        />
      ))}

      <Secao titulo="Movimentações" acao={lancamentos.length > 5 ? (verTudo ? 'Ver menos' : 'Ver tudo') : undefined} onAcao={() => setVerTudo(!verTudo)} />
      {lancamentos.length === 0 ? <Text style={s.suave}>Seus ganhos aparecem aqui assim que você concluir o primeiro serviço.</Text> : null}
      {(verTudo ? lancamentos : lancamentos.slice(0, 5)).map((l) => (
        <ItemLista
          key={l.id}
          icone={l.valor >= 0 ? 'arrow-down' : 'arrow-up'}
          corDestaque={l.valor >= 0 ? cores.sucesso : cores.erro}
          titulo={l.descricao}
          subDestaque={`${l.valor >= 0 ? '+' : '−'} ${formatarReais(Math.abs(l.valor))}`}
          sub={quando(l.em)}
        />
      ))}
    </Tela>
  );
}
