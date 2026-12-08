import Ionicons from '@expo/vector-icons/Ionicons';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { ErroAcao } from '../data/store';
import { cores, raio, sombra } from '../theme';

type Tipo = 'sucesso' | 'erro' | 'info';
type Aviso = { id: number; tipo: Tipo; texto: string };
type Toast = {
  sucesso: (t: string) => void;
  erro: (t: string) => void;
  info: (t: string) => void;
  /** Roda a ação; se ela lançar erro, mostra a mensagem num toast e devolve undefined. */
  tentar: <T>(acao: () => T, sucesso?: string | ((r: T) => string)) => T | undefined;
};

const Ctx = createContext<Toast | null>(null);

const visual: Record<Tipo, { cor: string; icone: 'checkmark-circle' | 'alert-circle' | 'information-circle' }> = {
  sucesso: { cor: cores.sucesso, icone: 'checkmark-circle' },
  erro: { cor: cores.erro, icone: 'alert-circle' },
  info: { cor: cores.primaria, icone: 'information-circle' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const seq = useRef(0);

  const mostrar = useCallback((tipo: Tipo, texto: string) => {
    const id = ++seq.current;
    setAvisos((a) => [...a.slice(-2), { id, tipo, texto }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), tipo === 'erro' ? 4500 : 3000);
  }, []);

  const api: Toast = {
    sucesso: (t) => mostrar('sucesso', t),
    erro: (t) => mostrar('erro', t),
    info: (t) => mostrar('info', t),
    tentar(acao, sucesso) {
      try {
        const r = acao();
        if (sucesso) mostrar('sucesso', typeof sucesso === 'function' ? sucesso(r) : sucesso);
        return r;
      } catch (e) {
        mostrar('erro', e instanceof ErroAcao || e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.');
        return undefined;
      }
    },
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 96, left: 0, right: 0, alignItems: 'center', gap: 8, paddingHorizontal: 16 }}>
        {avisos.map((a) => (
          <View
            key={a.id}
            accessibilityRole="alert"
            style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 480, width: '100%', backgroundColor: cores.texto, borderRadius: raio.md, paddingVertical: 12, paddingHorizontal: 14 }, sombra]}
          >
            <Ionicons name={visual[a.tipo].icone} size={20} color={visual[a.tipo].cor} />
            <Text style={{ color: '#fff', flex: 1, fontSize: 14, fontWeight: '500' }}>{a.texto}</Text>
          </View>
        ))}
      </View>
    </Ctx.Provider>
  );
}

export function useToast() {
  const t = useContext(Ctx);
  if (!t) throw new Error('useToast precisa estar dentro de ToastProvider');
  return t;
}
