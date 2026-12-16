import { useState } from 'react';
import { Check, Copy, ExternalLink, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CLIENT_APP_BASE_URL } from '../lib/utils';

interface ClientAppQrCardProps {
  onClose?: () => void;
}

export function ClientAppQrCard({ onClose }: ClientAppQrCardProps) {
  const [copiedAppLink, setCopiedAppLink] = useState(false);

  const handleCopyBaseUrl = async () => {
    try {
      await navigator.clipboard.writeText(CLIENT_APP_BASE_URL);
      setCopiedAppLink(true);
      setTimeout(() => setCopiedAppLink(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CLIENT_APP_BASE_URL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedAppLink(true);
        setTimeout(() => setCopiedAppLink(false), 2400);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-400/45 bg-gradient-to-br from-[#061124] via-[#0c2347] to-[#1a1608] p-5 sm:p-6 text-white shadow-xl">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar QR Code"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/25 bg-[#050d1a]/70 text-slate-200 transition-colors hover:border-amber-300 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-2 text-amber-300">
          <QrCode className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold">
            QR Code para o Cliente
          </span>
        </div>

        <h3 className="mt-1 text-lg font-bold tracking-tight text-white text-balance">
          Baixar App e Validar Cadastro
        </h3>

        <p className="mt-1.5 max-w-sm text-xs sm:text-sm leading-relaxed text-slate-200">
          Peça ao cliente para apontar a câmera do celular para o QR Code abaixo, baixar o app e validar seu cadastro.
        </p>

        <div className="mt-4 rounded-2xl bg-white p-3.5 shadow-lg shadow-black/30">
          <QRCodeSVG
            value={CLIENT_APP_BASE_URL}
            size={184}
            bgColor="#ffffff"
            fgColor="#050d1a"
            level="M"
            includeMargin={false}
          />
        </div>

        <p className="mt-3 max-w-full break-all font-mono text-[11px] sm:text-xs text-amber-200 select-all px-2">
          {CLIENT_APP_BASE_URL}
        </p>

        <div className="mt-4 flex w-full max-w-xs gap-2">
          <button
            type="button"
            onClick={handleCopyBaseUrl}
            className="flex flex-1 min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-[#07152b] px-3 py-2 text-xs sm:text-sm font-semibold text-amber-200 transition-colors hover:border-amber-300 hover:text-white"
          >
            {copiedAppLink ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copiar link
              </>
            )}
          </button>

          <a
            href={CLIENT_APP_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2 text-xs sm:text-sm font-bold text-[#050d1a] transition-colors hover:bg-amber-300"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Abrir app
          </a>
        </div>
      </div>
    </div>
  );
}
