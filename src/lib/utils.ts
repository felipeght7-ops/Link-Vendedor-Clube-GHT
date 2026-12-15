import type { PlanModel } from '../types/club';

export const SELLER_STORAGE_KEY = 'clube_ght_seller_name';
export const SELLER_SESSION_KEY = 'clube_ght_seller_session_v1';
export const SELLER_ACCOUNTS_KEY = 'clube_ght_seller_accounts_v1';
export const CLIENT_APP_BASE_URL =
  'https://ais-pre-wsvm3jobwwx5cgqnokrg4p-330695644661.us-east1.run.app/clube';
export const TRANSPARENT_LOGO_URL = '/assets/clube-ght-logo.png';
export const CARE_DEFAULT_TAGLINE =
  'Cuidado contínuo, higiene e proteção para sua família e seu lar.';

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCpf(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

export function isValidCpf(cpf: string): boolean {
  const digits = onlyDigits(cpf);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(digits[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += Number(digits[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  return remainder === Number(digits[10]);
}

export function formatPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function isValidPhone(value: string): boolean {
  const digits = onlyDigits(value);
  return digits.length === 10 || digits.length === 11;
}

export function isValidSellerPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function normalizeSellerLogin(login: string): string {
  return login
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
}

export function extractPin4(phone: string): string {
  const digits = onlyDigits(phone);
  return digits.slice(-4).padStart(4, '0');
}

export function buildCustomerLoginBase(fullName: string, pin4: string): string {
  const firstWord = fullName.trim().split(/\s+/)[0] || '';
  const normalized = firstWord
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');

  const safePrefix = normalized.length > 0 ? normalized.slice(0, 18) : 'cliente';
  let handle = `${safePrefix}${pin4}`.replace(/[^a-z0-9_-]/g, '');
  if (handle.length < 3) {
    handle = `ght${handle}`.slice(0, 24);
  }
  return handle;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateAccessCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `GHT${num}`;
}

export function generateSaleId(): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `sale-${Date.now()}-${rand}`;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function sanitizeDisplayCopy(text: string): string {
  if (!text) return '';
  return text
    .replace(/poupan[çc]a/gi, 'higienização programada')
    .replace(/dinheiro acumulado/gi, 'pacote de higienização programada')
    .replace(/saldo em reais/gi, 'atendimentos programados')
    .replace(/resgates?/gi, 'agendamento')
    .replace(/reembolsos?/gi, 'ajuste contratual');
}

export function sanitizeCareTagline(text: string): string {
  const cleaned = sanitizeDisplayCopy(text).trim();
  if (!cleaned || /\bpix\b|pagamento|mensalidade/i.test(cleaned)) {
    return CARE_DEFAULT_TAGLINE;
  }
  return cleaned;
}

export function getPlanModelDisplayLabel(model: PlanModel | string): string {
  return model === 'vip'
    ? 'Plano VIP · Higienização Programada'
    : 'Pacote de Higienização Programada';
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const clean = onlyDigits(phoneDigits);
  const withCountry = clean.startsWith('55') && clean.length >= 12 ? clean : `55${clean}`;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}
