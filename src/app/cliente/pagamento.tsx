import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useToast } from '../../components/toast';
import { Aviso, Botao, Cartao, Fotos, IconeSuave, Linha, Secao, Tela, s, type NomeIcone } from '../../components/ui';
import { categoriaPorId, servicoPorId } from '../../data/catalogo';
import { rascunho } from '../../data/rascunho';
import { useStore } from '../../data/store';
import { enderecoCompleto, rotuloData } from '../../lib/formato';
import { copiar } from '../../lib/navegador';
import { cores, espaco, formatarReais } from '../../theme';

function celulasQr(semente: string, n: number) {
  let h = 0;
  for (const ch of semente) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return Array.from({ length: n * n }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    const x = i % n;
    const y = Math.floor(i / n);
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const a = x - ox;
      const b = y - oy;
      if (a >= -1 && a <= 7 && b >= -1 && b <= 7) {
        return a >= 0 && a < 7 && b >= 0 && b < 7 && (a === 0 || a === 6 || b === 0 || b === 6 || (a >= 2 && a <= 4 && b >= 2 && b <= 4));
      }
    }
    return (h >> 16) % 2 === 0;
  });
}

function novoCodigoPix(valor: number) {
  const ref = Date.now().toString(36).toUpperCase();
  return `00020126580014BR.GOV.BCB.PIX0136conserteja-${ref}5204000053039865406${valor.toFixed(2)}5802BR5915CONSERTEJA LTDA6008CAMPINAS62070503***6304A1B2`;
}

/** Desenho de QR Code meramente ilustrativo (o código copia-e-cola é o que vale no teste). */
function QrIlustrativo({ semente }: { semente: string }) {
  const n = 25;
  const celulas = celulasQr(semente, n);
  return (
    <View style={{ width: 200, height: 200, flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center', backgroundColor: '#fff', padding: 8 }}>
      {celulas.map((c, i) => (
        <View key={i} style={{ width: 184 / n, height: 184 / n, backgroundColor: c ? cores.texto : '#fff' }} />
      ))}
    </View>
  );
}

export default function Pagamento() {
  const { clienteAtual, criarPedido } = useStore();
  const toast = useToast();
  const p = rascunho.ler();
  const principal = clienteAtual?.pagamentos.find((x) => x.principal);
  const [forma, setForma] = useState<string>(principal?.id ?? 'pix');
  const [pixGerado, setPixGerado] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [codigoPix] = useState(() => novoCodigoPix(p ? servicoPorId(p.categoriaId, p.servicoId).preco : 0));

  if (!clienteAtual) return <Redirect href="/cliente/entrar" />;
  if (!p) return <Redirect href="/cliente/novo-pedido" />;

  const cat = categoriaPorId(p.categoriaId);
  const sv = servicoPorId(p.categoriaId, p.servicoId);
  const cartoes = clienteAtual.pagamentos.filter((x) => x.tipo === 'cartao');
  const cartao = cartoes.find((x) => x.id === forma);

  const finalizar = (pagamento: { tipo: 'cartao' | 'pix'; detalhe: string }) => {
    const id = toast.tentar(() => criarPedido({ ...p, pagamento }), 'Pagamento autorizado! Estamos procurando um prestador.');
    if (id) {
      rascunho.limpar();
      router.dismissAll();
      router.push(`/cliente/pedido/${id}`);
    }
  };

  const autorizarCartao = () => {
    if (!cartao) return;
    setProcessando(true);
    setTimeout(() => {
      setProcessando(false);
      if (cartao.final === '0002') return toast.erro('Pagamento recusado pelo emissor do cartão. Tente outro cartão ou Pix.');
      finalizar({ tipo: 'cartao', detalhe: `${cartao.bandeira} final ${cartao.final}` });
    }, 1400);
  };

  const confirmarPix = () => {
    setProcessando(true);
    setTimeout(() => {
      setProcessando(false);
      finalizar({ tipo: 'pix', detalhe: 'Pix' });
    }, 1800);
  };

  const opcoes: { id: string; nome: string; icone: NomeIcone; detalhe: string }[] = [
    ...cartoes.map((c) => ({ id: c.id, nome: `${c.bandeira} final ${c.final}`, icone: 'card' as NomeIcone, detalhe: `${c.titular} · vence ${c.validade}` })),
    { id: 'pix', nome: 'Pix', icone: 'qr-code', detalhe: 'Aprovação em segundos' },
  ];

  return (
    <Tela>
      <Cartao>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
          <IconeSuave icone={cat.icone as NomeIcone} cor={cores.destaque} />
          <View style={{ flex: 1 }}>
            <Text style={s.subtitulo}>{cat.nome}</Text>
            <Text style={s.suave}>{sv.nome}</Text>
          </View>
        </View>
        <Linha icone="document-text" texto={p.descricao} />
        <Linha icone="calendar" texto={`${rotuloData(p.data)} às ${p.horario}`} />
        <Linha icone="location" texto={enderecoCompleto(p.endereco)} />
        {p.fotos.length ? <Fotos fotos={p.fotos} tamanho={56} /> : null}
        <View style={{ borderTopWidth: 1, borderColor: cores.borda, paddingTop: espaco.md, marginTop: espaco.xs, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={s.subtitulo}>Total</Text>
          <Text style={[s.subtitulo, { color: cores.primaria, fontSize: 20 }]}>{formatarReais(sv.preco)}</Text>
        </View>
      </Cartao>

      <Secao titulo="Forma de pagamento" acao="+ cartão" onAcao={() => router.push('/cliente/metodo-pagamento')} />
      {opcoes.map((f) => (
        <Pressable key={f.id} onPress={() => { setForma(f.id); setPixGerado(false); }}>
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

      <Aviso icone="shield-checkmark" titulo="Pagamento protegido" texto="O valor fica reservado e só é repassado ao prestador quando o serviço for concluído. Cancelou antes do aceite? Estorno integral." />

      {forma === 'pix' ? (
        pixGerado ? (
          <Cartao style={{ alignItems: 'stretch' }}>
            <Text style={[s.subtitulo, { textAlign: 'center' }]}>Pague com o app do seu banco</Text>
            <QrIlustrativo semente={codigoPix} />
            <Text selectable style={{ fontSize: 11, color: cores.textoSuave, textAlign: 'center' }} numberOfLines={2}>{codigoPix}</Text>
            <Botao
              titulo="Copiar código Pix"
              variante="secundario"
              icone="copy-outline"
              onPress={() => copiar(codigoPix).then(() => toast.sucesso('Código Pix copiado.'), (e: Error) => toast.erro(e.message))}
            />
            <Botao titulo={processando ? 'Confirmando pagamento...' : 'Já paguei'} icone="checkmark-circle-outline" carregando={processando} onPress={confirmarPix} />
            <Text style={[s.suave, { fontSize: 12, textAlign: 'center' }]}>Ambiente de teste: nenhum valor é cobrado. “Já paguei” simula a confirmação do banco.</Text>
          </Cartao>
        ) : (
          <Botao titulo={`Gerar Pix de ${formatarReais(sv.preco)}`} icone="qr-code-outline" onPress={() => setPixGerado(true)} />
        )
      ) : (
        <Botao titulo={processando ? 'Autorizando...' : `Autorizar ${formatarReais(sv.preco)}`} icone="lock-closed" carregando={processando} onPress={autorizarCartao} />
      )}
    </Tela>
  );
}
