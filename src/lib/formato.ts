import type { Endereco } from '../data/tipos';

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export const hojeISO = () => isoLocal(new Date());

export function isoLocal(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** "Hoje", "Amanhã" ou "qua, 10/12" para uma data AAAA-MM-DD. */
export function rotuloData(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  const data = new Date(a, m - 1, d);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diff = Math.round((data.getTime() - hoje.getTime()) / 86400000);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  if (diff === -1) return 'Ontem';
  return `${DIAS[data.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
}

export function proximosDias(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return isoLocal(d);
  });
}

export function hora(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** "há 5 min", "há 3 h", "ontem 14:20", "05/12 09:10". */
export function quando(iso: string) {
  const d = new Date(iso);
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  if (min < 60 * 12) return `há ${Math.round(min / 60)} h`;
  return `${rotuloData(isoLocal(d)).toLowerCase()} ${hora(iso)}`;
}

export function minutosDesde(iso: string) {
  return Math.round((Date.now() - new Date(iso).getTime()) / 60000);
}

export function enderecoCurto(e: Endereco) {
  return `${e.logradouro}, ${e.numero}${e.complemento ? ` (${e.complemento})` : ''}`;
}

export function enderecoCompleto(e: Endereco) {
  return `${enderecoCurto(e)} · ${e.bairro}, ${e.cidade}/${e.uf}`;
}

export function nota(n?: number) {
  return n ? n.toFixed(1).replace('.', ',') : '—';
}

export function primeiroNome(nome: string) {
  return nome.split(' ')[0];
}

export function distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
