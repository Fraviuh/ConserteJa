// Validações e máscaras usadas nos formulários.

export const soDigitos = (v: string) => v.replace(/\D/g, '');

export function cpfValido(cpf: string) {
  const d = soDigitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const calc = (n: number) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
}

export function mascaraCpf(v: string) {
  const d = soDigitos(v).slice(0, 11);
  return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function mascaraCelular(v: string) {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const celularValido = (v: string) => {
  const d = soDigitos(v);
  return d.length === 11 && d[2] === '9';
};

export const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function mascaraCep(v: string) {
  const d = soDigitos(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function mascaraCartao(v: string) {
  return soDigitos(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function cartaoValido(numero: string) {
  const d = soDigitos(numero);
  if (d.length < 13 || d.length > 16) return false;
  let soma = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    soma += n;
  }
  return soma % 10 === 0;
}

export function bandeiraCartao(numero: string) {
  const d = soDigitos(numero);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  if (/^(636368|438935|504175|451416|636297|5067|4576|4011|506699)/.test(d)) return 'Elo';
  return 'Cartão';
}

export function mascaraValidade(v: string) {
  const d = soDigitos(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function validadeOk(v: string) {
  const [m, a] = v.split('/').map(Number);
  if (!m || !a || m < 1 || m > 12) return false;
  const agora = new Date();
  const ano = 2000 + a;
  return ano > agora.getFullYear() || (ano === agora.getFullYear() && m >= agora.getMonth() + 1);
}

/** Aceita chave Pix do tipo CPF, celular, e-mail ou chave aleatória (UUID). */
export function tipoChavePix(v: string): 'CPF' | 'Celular' | 'E-mail' | 'Aleatória' | null {
  const t = v.trim();
  if (emailValido(t)) return 'E-mail';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)) return 'Aleatória';
  if (cpfValido(t)) return 'CPF';
  if (celularValido(t)) return 'Celular';
  return null;
}
