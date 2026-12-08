import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import type { Endereco } from '../data/tipos';
import { buscarCep, enderecoPorPosicao, pegarPosicao } from '../lib/navegador';
import { mascaraCep, soDigitos } from '../lib/validacao';
import { cores, espaco } from '../theme';
import { useToast } from './toast';
import { Campo } from './ui';

export const enderecoVazio: Endereco = { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' };

export function errosEndereco(e: Endereco) {
  const erros: Partial<Record<keyof Endereco, string>> = {};
  if (soDigitos(e.cep).length !== 8) erros.cep = 'CEP com 8 números.';
  if (!e.logradouro.trim()) erros.logradouro = 'Informe a rua.';
  if (!e.numero.trim()) erros.numero = 'Informe o número.';
  if (!e.bairro.trim()) erros.bairro = 'Informe o bairro.';
  if (!e.cidade.trim()) erros.cidade = 'Informe a cidade.';
  if (!/^[A-Za-z]{2}$/.test(e.uf.trim())) erros.uf = 'UF';
  return erros;
}

/** Endereço com preenchimento por CEP (ViaCEP) e pela localização do navegador. */
export function FormEndereco({ valor, onChange, erros = {} }: { valor: Endereco; onChange: (e: Endereco) => void; erros?: Partial<Record<keyof Endereco, string>> }) {
  const toast = useToast();
  const [buscando, setBuscando] = useState<'cep' | 'gps' | null>(null);
  const set = (k: keyof Endereco) => (v: string) => onChange({ ...valor, [k]: v });

  const porCep = async (cep: string) => {
    setBuscando('cep');
    try {
      const r = await buscarCep(cep);
      onChange({ ...valor, cep: mascaraCep(cep), ...r, lat: undefined, lng: undefined });
      toast.sucesso('Endereço encontrado. Confira o número e o complemento.');
    } catch (e) {
      toast.erro((e as Error).message || 'Não foi possível buscar o CEP.');
    } finally {
      setBuscando(null);
    }
  };

  const porGps = async () => {
    setBuscando('gps');
    try {
      const pos = await pegarPosicao();
      let novo: Endereco = { ...valor, ...pos };
      try {
        const r = await enderecoPorPosicao(pos);
        novo = { ...novo, bairro: r.bairro || novo.bairro, cidade: r.cidade || novo.cidade, uf: r.uf || novo.uf };
        if (soDigitos(r.cep).length === 8) {
          const c = await buscarCep(r.cep).catch(() => null);
          novo = { ...novo, cep: mascaraCep(r.cep), ...(c ? { logradouro: c.logradouro || novo.logradouro, bairro: c.bairro || novo.bairro } : {}) };
        }
      } catch {
        // mantém só as coordenadas
      }
      onChange(novo);
      toast.sucesso('Localização aplicada. Confira a rua e o número.');
    } catch (e) {
      toast.erro((e as Error).message);
    } finally {
      setBuscando(null);
    }
  };

  return (
    <View style={{ gap: espaco.md }}>
      <Pressable onPress={porGps} disabled={!!buscando} style={{ flexDirection: 'row', gap: espaco.xs, alignItems: 'center', alignSelf: 'flex-start' }}>
        {buscando === 'gps' ? <ActivityIndicator size="small" color={cores.primaria} /> : <Ionicons name="navigate" size={16} color={cores.primaria} />}
        <Text style={{ color: cores.primaria, fontWeight: '600' }}>Usar minha localização atual</Text>
      </Pressable>
      {valor.lat !== undefined ? <Text style={{ color: cores.sucesso, fontSize: 12, fontWeight: '600' }}>Localização registrada ({valor.lat.toFixed(4)}, {valor.lng?.toFixed(4)})</Text> : null}
      <Campo
        rotulo="CEP"
        value={valor.cep}
        keyboardType="numeric"
        placeholder="00000-000"
        erro={erros.cep}
        onChangeText={(t) => {
          const cep = mascaraCep(t);
          onChange({ ...valor, cep });
          if (soDigitos(cep).length === 8 && soDigitos(valor.cep).length !== 8) porCep(cep);
        }}
        direita={buscando === 'cep' ? <ActivityIndicator color={cores.primaria} /> : null}
      />
      <Campo rotulo="Rua / avenida" value={valor.logradouro} onChangeText={set('logradouro')} erro={erros.logradouro} />
      <View style={{ flexDirection: 'row', gap: espaco.sm }}>
        <View style={{ flex: 1 }}>
          <Campo rotulo="Número" value={valor.numero} onChangeText={set('numero')} keyboardType="numeric" erro={erros.numero} />
        </View>
        <View style={{ flex: 2 }}>
          <Campo rotulo="Complemento (opcional)" value={valor.complemento ?? ''} onChangeText={set('complemento')} placeholder="ap., bloco, casa" />
        </View>
      </View>
      <Campo rotulo="Bairro" value={valor.bairro} onChangeText={set('bairro')} erro={erros.bairro} />
      <View style={{ flexDirection: 'row', gap: espaco.sm }}>
        <View style={{ flex: 3 }}>
          <Campo rotulo="Cidade" value={valor.cidade} onChangeText={set('cidade')} erro={erros.cidade} />
        </View>
        <View style={{ flex: 1 }}>
          <Campo rotulo="UF" value={valor.uf} onChangeText={(t) => set('uf')(t.toUpperCase().slice(0, 2))} autoCapitalize="characters" erro={erros.uf} />
        </View>
      </View>
    </View>
  );
}
