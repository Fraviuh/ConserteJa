import { Redirect, router } from 'expo-router';
import { Entrar } from '../../components/Entrar';
import { useStore } from '../../data/store';
import { cores } from '../../theme';

export default function EntrarCliente() {
  const { banco, clienteAtual, entrarCliente } = useStore();
  if (clienteAtual) return <Redirect href="/cliente" />;
  return (
    <Entrar
      icone="home"
      cor={cores.primaria}
      titulo="Conserto em casa, com preço fechado"
      texto="Eletricistas, encanadores, técnicos de ar-condicionado e montadores verificados. Você só paga quando o serviço termina."
      entrar={entrarCliente}
      aoEntrar={() => router.replace('/cliente')}
      aoCriarConta={() => router.push('/cliente/cadastro')}
      contasDemo={banco.clientes.filter((c) => !c.bloqueado).map((c) => ({ id: c.id, nome: c.nome, email: c.email, detalhe: `${c.endereco.bairro} · ${c.email}` }))}
    />
  );
}
