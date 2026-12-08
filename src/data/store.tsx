import { createContext, useContext, useState, type ReactNode } from 'react';
import { pedidosIniciais, prestadores as prestadoresIniciais, type Mensagem, type Pedido, type Prestador, type StatusPedido } from './mock';

// Estado em memória: o que o Cliente faz aparece no app do Prestador e no Admin.
// No app real, isto vem do backend (ex.: Supabase).

export const CLIENTE_DEMO = 'Ana Souza';
export const PRESTADOR_DEMO = 'Carlos Lima';

type Store = {
  pedidos: Pedido[];
  prestadores: Prestador[];
  saldoPrestador: number;
  criarPedido: (p: Omit<Pedido, 'id' | 'status' | 'cliente' | 'mensagens' | 'distanciaKm'>) => string;
  mudarStatus: (id: string, status: StatusPedido) => void;
  aceitarPedido: (id: string) => void;
  recusarPedido: (id: string) => void;
  enviarMensagem: (id: string, m: Mensagem) => void;
  avaliar: (id: string, nota: number) => void;
  sacar: () => number;
  mudarStatusPrestador: (id: string, status: Prestador['status']) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [pedidos, setPedidos] = useState<Pedido[]>(pedidosIniciais);
  const [prestadores, setPrestadores] = useState<Prestador[]>(prestadoresIniciais);
  const [recusados, setRecusados] = useState<string[]>([]);
  const [saldoPrestador, setSaldo] = useState(842.5);

  const atualizar = (id: string, fn: (p: Pedido) => Pedido) =>
    setPedidos((lista) => lista.map((p) => (p.id === id ? fn(p) : p)));

  const store: Store = {
    pedidos: pedidos.filter((p) => !recusados.includes(p.id) || p.cliente === CLIENTE_DEMO),
    prestadores,
    saldoPrestador,
    criarPedido: (dados) => {
      const id = String(1060 + pedidos.length);
      const novo: Pedido = {
        ...dados,
        id,
        status: 'buscando',
        cliente: CLIENTE_DEMO,
        distanciaKm: 2.8,
        mensagens: [{ autor: 'suporte', texto: 'Olá! Recebemos seu pedido e já estamos procurando um prestador perto de você.' }],
      };
      setPedidos((lista) => [novo, ...lista]);
      return id;
    },
    mudarStatus: (id, status) => {
      atualizar(id, (p) => ({ ...p, status }));
      if (status === 'concluido') {
        const pedido = pedidos.find((p) => p.id === id);
        if (pedido) setSaldo((s) => s + pedido.valor * 0.85);
      }
    },
    aceitarPedido: (id) =>
      atualizar(id, (p) => ({
        ...p,
        status: 'aceito',
        prestador: PRESTADOR_DEMO,
        mensagens: [...p.mensagens, { autor: 'prestador', texto: `Olá, aqui é o ${PRESTADOR_DEMO}. Aceitei seu pedido e chego no horário combinado.` }],
      })),
    recusarPedido: (id) => setRecusados((r) => [...r, id]),
    enviarMensagem: (id, m) => atualizar(id, (p) => ({ ...p, mensagens: [...p.mensagens, m] })),
    avaliar: (id, nota) => atualizar(id, (p) => ({ ...p, avaliacao: nota })),
    sacar: () => {
      const valor = saldoPrestador;
      setSaldo(0);
      return valor;
    },
    mudarStatusPrestador: (id, status) =>
      setPrestadores((lista) => lista.map((p) => (p.id === id ? { ...p, status } : p))),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore precisa estar dentro de StoreProvider');
  return s;
}
