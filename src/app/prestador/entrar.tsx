import { Redirect, router } from 'expo-router';
import { Entrar } from '../../components/Entrar';
import { nomeCategoria } from '../../data/consultas';
import { useStore } from '../../data/store';
import { cores } from '../../theme';

const nomesStatus = { em_analise: 'em análise', aprovado: 'ativo', reprovado: 'reprovado', bloqueado: 'bloqueado' };

export default function EntrarPrestador() {
  const { banco, prestadorAtual, entrarPrestador } = useStore();
  if (prestadorAtual) return <Redirect href="/prestador" />;
  return (
    <Entrar
      icone="construct"
      cor={cores.destaque}
      titulo="Mais serviços, sem correr atrás de cliente"
      texto="Receba pedidos com preço fechado perto de você, pagamento garantido e saque via Pix."
      entrar={entrarPrestador}
      aoEntrar={() => router.replace('/prestador')}
      aoCriarConta={() => router.push('/prestador/cadastro')}
      contasDemo={banco.prestadores.map((p) => ({
        id: p.id,
        nome: p.nome,
        email: p.email,
        detalhe: `${p.especialidades.map(nomeCategoria).join(', ')} · ${nomesStatus[p.status]}`,
      }))}
    />
  );
}
