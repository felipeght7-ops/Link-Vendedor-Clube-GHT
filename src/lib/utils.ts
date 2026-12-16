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

export interface ContractParams {
  clubName: string;
  clientName: string;
  clientCpf: string;
  clientPhone: string;
  address: string;
  neighborhood: string;
  planName: string;
  monthlyValue: number;
  dueDay: number;
  sellerName?: string;
}

export function buildContractText(params: ContractParams): string {
  const nome = params.clientName.trim() || '[Nome do Assinante]';
  const cpf = params.clientCpf.trim() || '[CPF]';
  const tel = params.clientPhone.trim() || '[Telefone]';
  const end = [params.address.trim(), params.neighborhood.trim()]
    .filter(Boolean)
    .join(' - ') || '[Endereço]';
  const valor = formatBRL(params.monthlyValue);

  return [
    `TERMO DE ADESÃO AO PACOTE DE HIGIENIZAÇÃO PROGRAMADA — ${params.clubName.toUpperCase()}`,
    '',
    `CONTRATANTE (ASSINANTE): ${nome}, inscrito(a) no CPF nº ${cpf}, telefone ${tel}, residente em ${end}.`,
    `CONTRATADA: ${params.clubName}${params.sellerName ? ` (Atendimento por: ${params.sellerName})` : ''}.`,
    '',
    `CLÁUSULA 1ª — DO OBJETO:`,
    `O presente termo tem por objeto a adesão ao Pacote de Higienização Programada "${params.planName}", com mensalidade fixa de ${valor} e vencimento todo dia ${params.dueDay} de cada mês.`,
    '',
    `CLÁUSULA 2ª — DA NATUREZA DO PACOTE E NÃO DEVOLUÇÃO EM DINHEIRO:`,
    `As mensalidades quitadas destinam-se exclusivamente ao custeio e disponibilização dos atendimentos programados de higienização previstos no pacote contratado. As partes reconhecem expressamente que este pacote NÃO constitui aplicação financeira, conta de depósito ou garantia pecuniária, NÃO sendo devida qualquer conversão, saque ou devolução de valores em dinheiro em nenhuma hipótese após o prazo legal.`,
    '',
    `CLÁUSULA 3ª — DO PRAZO LEGAL E DO CANCELAMENTO:`,
    `Em caso de contratação externa, fica resguardado o prazo legal de 7 (sete) dias corridos previsto no art. 49 do Código de Defesa do Consumidor caso nenhum serviço tenha sido utilizado. Decorrido esse prazo, eventual cancelamento interrompe apenas as cobranças futuras, sem devolução em dinheiro das mensalidades já quitadas referentes à cobertura do ciclo vigente.`,
    '',
    `CLÁUSULA 4ª — DA ASSINATURA ELETRÔNICA E ACEITE:`,
    `O(A) CONTRATANTE declara ter lido integralmente as cláusulas acima, concordando de forma livre e inequívoca com a contratação do Pacote de Higienização Programada e com a impossibilidade de devolução em dinheiro, reconhecendo a validade jurídica desta assinatura eletrônica nos termos do art. 10, § 2º, da MP nº 2.200-2/2001 e da Lei nº 14.063/2020.`,
  ].join('\n');
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function generateSignedContractPng(params: {
  clubName: string;
  contractText: string;
  signatureDataUrl: string;
  clientName: string;
  clientCpf: string;
  accessCode: string;
  saleId: string;
  signedAtIso: string;
}): Promise<string> {
  const width = 900;
  const padding = 52;
  const contentWidth = width - padding * 2;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return params.signatureDataUrl;

  mCtx.font = '18px Arial, Helvetica, sans-serif';
  const wrappedLines = wrapCanvasLines(mCtx, params.contractText, contentWidth);
  const lineHeight = 27;
  const headerHeight = 120;
  const textHeight = wrappedLines.length * lineHeight;
  const signatureBoxHeight = 220;
  const footerHeight = 90;
  const totalHeight = headerHeight + textHeight + signatureBoxHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return params.signatureDataUrl;

  // White paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, totalHeight);

  // Navy header band
  ctx.fillStyle = '#071322';
  ctx.fillRect(0, 0, width, 92);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 14px Arial, Helvetica, sans-serif';
  ctx.fillText('COMPROVANTE DE CONTRATO DIGITAL ASSINADO', padding, 36);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial, Helvetica, sans-serif';
  ctx.fillText(params.clubName, padding, 68);

  // Body text
  ctx.fillStyle = '#0f172a';
  let y = headerHeight + 10;
  for (const line of wrappedLines) {
    if (!line) {
      y += lineHeight * 0.6;
      continue;
    }
    const isHeading = line.startsWith('CLÁUSULA') || line.startsWith('TERMO DE ADESÃO');
    ctx.font = isHeading
      ? 'bold 18px Arial, Helvetica, sans-serif'
      : '17px Arial, Helvetica, sans-serif';
    ctx.fillText(line, padding, y);
    y += lineHeight;
  }

  // Signature area
  y += 22;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(padding, y, contentWidth, 165);

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 14px Arial, Helvetica, sans-serif';
  ctx.fillText('ASSINATURA DIGITAL DO(A) CONTRATANTE:', padding + 16, y + 26);

  if (params.signatureDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxSigW = 360;
        const maxSigH = 105;
        const scale = Math.min(maxSigW / img.width, maxSigH / img.height, 1);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        ctx.drawImage(img, padding + 20, y + 38, drawW, drawH);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = params.signatureDataUrl;
    });
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 15px Arial, Helvetica, sans-serif';
  ctx.fillText(
    `${params.clientName} · CPF ${params.clientCpf}`,
    padding + 16,
    y + 152
  );

  // Audit footer
  const signedFormatted = new Date(params.signedAtIso).toLocaleString('pt-BR');
  ctx.fillStyle = '#64748b';
  ctx.font = '13px Arial, Helvetica, sans-serif';
  ctx.fillText(
    `Assinado eletronicamente em ${signedFormatted} · Código ${params.accessCode} · Registro ${params.saleId}`,
    padding,
    y + 202
  );

  return canvas.toDataURL('image/png');
}
