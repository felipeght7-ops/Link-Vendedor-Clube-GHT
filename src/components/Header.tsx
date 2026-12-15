import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { TRANSPARENT_LOGO_URL } from '../lib/utils';

interface HeaderProps {
  clubName: string;
  sellerName?: string;
  onLogoutSeller?: () => void;
}

export function Header({
  clubName,
  sellerName,
  onLogoutSeller,
}: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const hasSeller = Boolean(sellerName?.trim());

  return (
    <header className="w-full pt-5 pb-4 sm:pt-7 sm:pb-5">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <h1 className="sr-only">{clubName}</h1>
        <div
          className={`flex flex-col items-center gap-3 ${
            hasSeller ? 'sm:flex-row sm:justify-between' : 'justify-center'
          }`}
        >
          <div className="shrink-0 flex items-center justify-center bg-transparent border-0 p-0">
            {!logoFailed ? (
              <img
                src={TRANSPARENT_LOGO_URL}
                alt="Logo oficial Clube GHT Higienizações"
                onError={() => setLogoFailed(true)}
                className="h-24 sm:h-28 md:h-32 w-auto object-contain select-none border-0 bg-transparent drop-shadow-[0_6px_18px_rgba(0,0,0,0.38)]"
              />
            ) : (
              <div className="flex items-center gap-3 bg-transparent border-0">
                <svg
                  viewBox="0 0 36 36"
                  className="h-12 w-12 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M18 3C18 3 7 15.2 7 22.5C7 28.575 11.925 33.5 18 33.5C24.075 33.5 29 28.575 29 22.5C29 15.2 18 3 18 3Z"
                    fill="#0ea5e9"
                  />
                  <path
                    d="M14 19C12.5 21 12.2 24 13.5 26.5"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
                <span className="text-lg font-bold tracking-tight text-white">
                  Clube GHT
                </span>
              </div>
            )}
          </div>

          {hasSeller && (
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <span>
                Vendedor:{' '}
                <strong className="font-semibold text-white">
                  {sellerName?.trim()}
                </strong>
              </span>
              {onLogoutSeller && (
                <button
                  type="button"
                  onClick={onLogoutSeller}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-amber-400/35 bg-[#0b1f3f]/80 px-2.5 py-1 text-xs font-semibold text-amber-300 transition-colors hover:border-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sair
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
