import { Linking, Platform } from 'react-native';
import { soDigitos } from './validacao';

// Recursos do navegador usados no MVP web: fotos, geolocalização, CEP e área de transferência.

const web = Platform.OS === 'web' && typeof window !== 'undefined';

/** Abre o seletor de arquivos e devolve as imagens já reduzidas (JPEG ~900px) como data URL. */
export function escolherFotos(max: number): Promise<string[]> {
  if (!web) return Promise.reject(new Error('Envio de fotos disponível na versão web do MVP.'));
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = max > 1;
    input.onchange = async () => {
      const arquivos = Array.from(input.files ?? []).slice(0, max);
      try {
        resolve(await Promise.all(arquivos.map((a) => reduzirImagem(a))));
      } catch {
        reject(new Error('Não foi possível ler a imagem. Tente outro arquivo.'));
      }
    };
    input.click();
  });
}

function reduzirImagem(arquivo: File, lado = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!arquivo.type.startsWith('image/')) return reject(new Error('tipo'));
    const leitor = new FileReader();
    leitor.onerror = reject;
    leitor.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const escala = Math.min(1, lado / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.62));
      };
      img.src = leitor.result as string;
    };
    leitor.readAsDataURL(arquivo);
  });
}

export type EnderecoCep = { logradouro: string; bairro: string; cidade: string; uf: string };

export async function buscarCep(cep: string): Promise<EnderecoCep> {
  const d = soDigitos(cep);
  if (d.length !== 8) throw new Error('Digite os 8 números do CEP.');
  const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
  if (!r.ok) throw new Error('Serviço de CEP indisponível. Preencha o endereço manualmente.');
  const j = await r.json();
  if (j.erro) throw new Error('CEP não encontrado.');
  return { logradouro: j.logradouro ?? '', bairro: j.bairro ?? '', cidade: j.localidade ?? '', uf: j.uf ?? '' };
}

export function pegarPosicao(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!web || !navigator.geolocation) return reject(new Error('Seu navegador não oferece localização.'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(new Error(e.code === 1 ? 'Permissão de localização negada no navegador.' : 'Não foi possível obter sua localização.')),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}

/** Converte coordenadas em bairro/cidade/CEP (serviço gratuito, sem chave). */
export async function enderecoPorPosicao(pos: { lat: number; lng: number }) {
  const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.lat}&longitude=${pos.lng}&localityLanguage=pt`);
  if (!r.ok) throw new Error('Não foi possível converter a localização em endereço.');
  const j = await r.json();
  const uf = String(j.principalSubdivisionCode ?? '').replace('BR-', '');
  return { bairro: j.locality ?? '', cidade: j.city ?? '', uf, cep: j.postcode ?? '' };
}

export function abrirMapa(pos: { lat: number; lng: number } | string) {
  const q = typeof pos === 'string' ? encodeURIComponent(pos) : `${pos.lat},${pos.lng}`;
  Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
}

export function ligar(celular: string) {
  Linking.openURL(`tel:+55${soDigitos(celular)}`);
}

export async function copiar(texto: string) {
  if (web && navigator.clipboard) await navigator.clipboard.writeText(texto);
  else throw new Error('Copie o código manualmente.');
}
