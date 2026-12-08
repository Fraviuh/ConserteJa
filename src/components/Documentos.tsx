import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import type { Documento, TipoDocumento } from '../data/tipos';
import { escolherFotos } from '../lib/navegador';
import { cores, espaco, raio } from '../theme';
import { useToast } from './toast';
import { s } from './ui';

export const tiposDocumento: { tipo: TipoDocumento; nome: string; dica: string }[] = [
  { tipo: 'identidade', nome: 'Documento com foto', dica: 'RG ou CNH, frente legível' },
  { tipo: 'endereco', nome: 'Comprovante de endereço', dica: 'Conta de consumo dos últimos 90 dias' },
  { tipo: 'antecedentes', nome: 'Certidão de antecedentes', dica: 'Emitida no site da SSP do seu estado' },
];

function novoDocumento(tipo: TipoDocumento, imagem: string): Documento {
  const agora = new Date();
  return { tipo, nomeArquivo: `${tipo}-${agora.getTime().toString(36)}.jpg`, imagem, enviadoEm: agora.toISOString() };
}

/** Lista de documentos com envio (preview local) ou visualização. */
export function Documentos({ documentos, onChange }: { documentos: Documento[]; onChange?: (d: Documento[]) => void }) {
  const toast = useToast();
  const [enviando, setEnviando] = useState<TipoDocumento | null>(null);
  const [aberto, setAberto] = useState<TipoDocumento | null>(null);

  const enviar = async (tipo: TipoDocumento) => {
    if (!onChange) return;
    setEnviando(tipo);
    try {
      const [img] = await escolherFotos(1);
      if (img) {
        onChange([...documentos.filter((d) => d.tipo !== tipo), novoDocumento(tipo, img)]);
        toast.sucesso('Documento anexado.');
      }
    } catch (e) {
      toast.erro((e as Error).message);
    } finally {
      setEnviando(null);
    }
  };

  return (
    <View style={{ gap: espaco.sm }}>
      {tiposDocumento.map((t) => {
        const doc = documentos.find((d) => d.tipo === t.tipo);
        return (
          <View key={t.tipo} style={{ gap: espaco.sm }}>
            <Pressable
              onPress={() => (onChange ? enviar(t.tipo) : doc?.imagem ? setAberto(aberto === t.tipo ? null : t.tipo) : undefined)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.md, borderRadius: raio.md, backgroundColor: doc ? cores.sucesso + '12' : cores.fundo }}
            >
              {doc?.imagem ? (
                <Image source={{ uri: doc.imagem }} style={{ width: 44, height: 44, borderRadius: 10 }} />
              ) : (
                <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: cores.cartao, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={doc ? 'document-text' : 'cloud-upload-outline'} size={22} color={doc ? cores.sucesso : cores.textoSuave} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={s.rotulo}>{t.nome}</Text>
                <Text style={[s.suave, { fontSize: 12 }]} numberOfLines={1}>{doc ? doc.nomeArquivo : t.dica}</Text>
              </View>
              {enviando === t.tipo ? (
                <ActivityIndicator color={cores.primaria} />
              ) : onChange ? (
                <Text style={{ color: cores.primaria, fontWeight: '700', fontSize: 13 }}>{doc ? 'Trocar' : 'Enviar'}</Text>
              ) : (
                <Ionicons name={doc ? 'checkmark-circle' : 'alert-circle'} size={20} color={doc ? cores.sucesso : cores.alerta} />
              )}
            </Pressable>
            {aberto === t.tipo && doc?.imagem ? <Image source={{ uri: doc.imagem }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: raio.md }} resizeMode="contain" /> : null}
          </View>
        );
      })}
    </View>
  );
}
