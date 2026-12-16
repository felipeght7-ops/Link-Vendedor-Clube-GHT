import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  Loader2,
  MessageCircle,
  UserPlus,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatBRL,
  generateSignedContractPng,
} from '../lib/utils';
import type { ActivatedCustomerResult } from '../types/club';
import { ClientAppQrCard } from './ClientAppQrCard';

interface ActivationSuccessProps {
  result: ActivatedCustomerResult;
  clubName: string;
  onRegisterNew: () => void;
}

export function ActivationSuccess({
  result,
  clubName,
  onRegisterNew,
}: ActivationSuccessProps) {
  const [copied, setCopied] = useState(false);
  const [isGeneratingContract, setIsGeneratingContract] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(result.clientAppUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = result.clientAppUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2600);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownloadContract = async () => {
    setIsGeneratingContract(true);
    try {
      const pngUrl = await generateSignedContractPng({
        clubName,
        contractText: result.contractText,
        signatureDataUrl: result.signatureDataUrl,
        clientName: result.clientName,
        clientCpf: result.clientCpf,
        accessCode: result.accessCode,
        saleId: result.saleId,
        signedAtIso: result.signedAt,
      });

      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `contrato-${result.customerLogin}-${result.accessCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsGeneratingContract(false);
    }
  };

  const signedFormatted = new Date(result.signedAt).toLocaleString('pt-BR');

  const welcomeMessage = [
    `Olá, ${result.clientName}! Seja bem-vindo(a) ao ${clubName}!`,
    '',
    `Seu Pacote de Higienização Programada (${result.planDisplayName}) já está ativo com mensalidade fixa de ${formatBRL(result.monthlyValue)} e vencimento todo dia ${result.dueDay}.`,
    '',
    `Termo de adesão assinado digitalmente em ${signedFormatted}.`,
    '',
    'Acesse seu cartão digital pelo link abaixo:',
    result.clientAppUrl,
    '',
    'Dados de acesso:',
    `Login: ${result.customerLogin}`,
    `PIN: ${result.pin4} (4 últimos dígitos do seu telefone)`,
    `Código do assinante: ${result.accessCode}`,
    '',
    'Conte com nossa equipe para o cuidado e proteção do seu lar!',
  ].join('\n');

  const whatsappHref = buildWhatsAppUrl(result.clientPhoneDigits, welcomeMessage);

  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-2xl rounded-2xl bg-white p-5 sm:p-8 text-slate-900 shadow-2xl shadow-black/30"
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>

        <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 text-balance">
          Cliente ativado no sistema!
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md">
          O cadastro e o contrato digital de <strong className="font-semibold text-slate-900">{result.clientName}</strong> foram registrados com sucesso.
        </p>
      </div>

      {/* Resumo da ativação */}
      <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <div>
          <dt className="text-xs font-medium text-slate-500">Pacote contratado</dt>
          <dd className="mt-0.5 font-semibold text-slate-900">
            {result.planDisplayName}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Mensalidade fixa · Vencimento</dt>
          <dd className="mt-0.5 font-numeric text-emerald-700">
            {formatBRL(result.monthlyValue)}/mês · Dia {result.dueDay}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Login do cliente</dt>
          <dd className="mt-0.5 font-numeric text-slate-900">
            {result.customerLogin}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">PIN e Código de acesso</dt>
          <dd className="mt-0.5 font-numeric text-slate-900">
            PIN {result.pin4} · {result.accessCode}
          </dd>
        </div>
      </dl>

      {/* Comprovante do Contrato Assinado */}
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-slate-900">
                Contrato Assinado Digitalmente
              </p>
              <p className="text-xs text-slate-600">
                Registrado em {signedFormatted} · CPF <span className="font-numeric">{result.clientCpf}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadContract}
            disabled={isGeneratingContract}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-50 shrink-0"
          >
            {isGeneratingContract ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Gerando...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                Baixar Contrato Assinado
              </>
            )}
          </button>
        </div>

        {result.signatureDataUrl && (
          <div className="mt-3 flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2">
            <img
              src={result.signatureDataUrl}
              alt={`Assinatura digital de ${result.clientName}`}
              className="h-16 w-auto object-contain"
            />
          </div>
        )}
      </div>

      {/* QR Code para o cliente baixar o app e validar cadastro */}
      <div className="mt-5">
        <ClientAppQrCard />
      </div>

      {/* Link do app do cliente */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <p className="text-xs font-semibold text-slate-600">
          Link exclusivo de acesso do assinante
        </p>
        <p className="mt-1 break-all font-mono text-xs text-slate-700 select-all">
          {result.clientAppUrl}
        </p>
      </div>

      {/* Ações */}
      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={handleCopyLink}
          className={`flex w-full min-h-[50px] items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-sm sm:text-base font-bold transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            copied
              ? 'bg-emerald-700 text-white focus-visible:ring-emerald-600'
              : 'bg-amber-400 text-[#050d1a] hover:bg-amber-300 shadow-lg shadow-amber-500/20 focus-visible:ring-amber-400'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-5 w-5" aria-hidden="true" />
              Link do cliente copiado!
            </>
          ) : (
            <>
              <Copy className="h-5 w-5" aria-hidden="true" />
              Copiar link do app do cliente
            </>
          )}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full min-h-[50px] items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-5 py-3 text-sm sm:text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Enviar boas-vindas no WhatsApp
        </a>

        <button
          type="button"
          onClick={onRegisterNew}
          className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm sm:text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
        >
          <UserPlus className="h-5 w-5 text-slate-600" aria-hidden="true" />
          Cadastrar Novo Cliente
        </button>
      </div>
    </section>
  );
}
