import { type FormEvent, useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { isValidSellerPin, normalizeSellerLogin, onlyDigits } from '../lib/utils';

type AuthMode = 'login' | 'register';

interface SellerLoginProps {
  onLogin: (login: string, pin4: string) => Promise<void>;
  onRegister: (displayName: string, login: string, pin4: string) => Promise<void>;
  isLoadingClub: boolean;
  errorMessage: string | null;
  onClearError: () => void;
}

export function SellerLogin({
  onLogin,
  onRegister,
  isLoadingClub,
  errorMessage,
  onClearError,
}: SellerLoginProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [login, setLogin] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setLocalError(null);
    onClearError();
    setPin('');
    setConfirmPin('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const trimmedLogin = login.trim();
    const normalized = normalizeSellerLogin(trimmedLogin);

    if (mode === 'register' && displayName.trim().length < 3) {
      setLocalError('Informe seu nome completo para o cadastro.');
      return;
    }

    if (normalized.length < 3) {
      setLocalError('Informe um login com pelo menos 3 caracteres.');
      return;
    }

    if (!isValidSellerPin(pin)) {
      setLocalError('A senha deve ter exatamente 4 números.');
      return;
    }

    if (mode === 'register' && pin !== confirmPin) {
      setLocalError('As duas senhas numéricas não conferem.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        await onRegister(displayName.trim(), trimmedLogin, pin);
      } else {
        await onLogin(trimmedLogin, pin);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = localError || errorMessage;

  return (
    <section aria-labelledby="seller-login-heading" className="mx-auto max-w-md w-full">
      <motion.form
        onSubmit={handleSubmit}
        noValidate
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-gradient-to-br from-[#061124] via-[#0c2347] to-[#1a1608] p-6 sm:p-8 text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent"
        />

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-amber-300">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="seller-login-heading"
              className="text-xl font-bold tracking-tight text-white"
            >
              Acesso do Vendedor
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {mode === 'login'
                ? 'Entre com seu login e senha de 4 números'
                : 'Crie seu acesso individual para registrar assinantes'}
            </p>
          </div>
        </div>

        {/* Alternador Entrar / Cadastrar */}
        <div
          role="tablist"
          aria-label="Modo de acesso do vendedor"
          className="mt-5 grid grid-cols-[0.75fr_1.25fr] gap-1.5 rounded-xl border border-amber-400/20 bg-[#050f20] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => switchMode('login')}
            className={`min-h-[44px] flex items-center justify-center rounded-lg px-2 sm:px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === 'login'
                ? 'bg-amber-400 text-[#050d1a] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => switchMode('register')}
            className={`min-h-[44px] flex items-center justify-center rounded-lg px-2 sm:px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === 'register'
                ? 'bg-amber-400 text-[#050d1a] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Cadastrar Vendedor
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="seller-fullname"
                className="block text-sm font-semibold text-slate-100"
              >
                Nome completo <span className="text-amber-300">*</span>
              </label>
              <input
                id="seller-fullname"
                name="seller-fullname"
                type="text"
                autoComplete="name"
                required
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (localError) setLocalError(null);
                  onClearError();
                }}
                className="mt-1.5 block w-full min-h-[48px] rounded-xl border border-amber-400/30 bg-[#07152b] px-3.5 py-2.5 text-base text-white transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="seller-login"
              className="block text-sm font-semibold text-slate-100"
            >
              Login do vendedor <span className="text-amber-300">*</span>
            </label>
            <input
              id="seller-login"
              name="seller-login"
              type="text"
              autoComplete="username"
              required
              value={login}
              onChange={(e) => {
                setLogin(e.target.value);
                if (localError) setLocalError(null);
                onClearError();
              }}
              className="mt-1.5 block w-full min-h-[48px] rounded-xl border border-amber-400/30 bg-[#07152b] px-3.5 py-2.5 text-base text-white transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="seller-pin"
                className="block text-sm font-semibold text-slate-100"
              >
                Senha (4 números) <span className="text-amber-300">*</span>
              </label>
              <span className="font-numeric text-xs text-amber-300">4 dígitos</span>
            </div>

            <div className="relative mt-1.5">
              <input
                id="seller-pin"
                name="seller-pin"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                required
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(onlyDigits(e.target.value).slice(0, 4));
                  if (localError) setLocalError(null);
                  onClearError();
                }}
                className="block w-full min-h-[48px] rounded-xl border border-amber-400/30 bg-[#07152b] pl-3.5 pr-12 py-2.5 font-numeric text-lg tracking-[0.35em] text-amber-200 transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute inset-y-0 right-0 flex min-w-[44px] items-center justify-center text-slate-300 hover:text-white"
              >
                {showPin ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label
                htmlFor="seller-pin-confirm"
                className="block text-sm font-semibold text-slate-100"
              >
                Confirmar senha (4 números) <span className="text-amber-300">*</span>
              </label>
              <input
                id="seller-pin-confirm"
                name="seller-pin-confirm"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="new-password"
                required
                maxLength={4}
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(onlyDigits(e.target.value).slice(0, 4));
                  if (localError) setLocalError(null);
                  onClearError();
                }}
                className="mt-1.5 block w-full min-h-[48px] rounded-xl border border-amber-400/30 bg-[#07152b] px-3.5 py-2.5 font-numeric text-lg tracking-[0.35em] text-amber-200 transition-colors focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
              />
            </div>
          )}
        </div>

        {displayError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-sm font-medium text-rose-100"
          >
            {displayError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || isLoadingClub}
          className="mt-6 flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 px-5 py-3.5 text-base font-bold text-[#050d1a] shadow-lg shadow-amber-500/20 transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081730]"
        >
          {isSubmitting || isLoadingClub ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              {mode === 'register' ? 'Cadastrando...' : 'Entrando...'}
            </>
          ) : mode === 'register' ? (
            <>
              <UserPlus className="h-5 w-5" aria-hidden="true" />
              Cadastrar e Entrar
            </>
          ) : (
            <>
              <LogIn className="h-5 w-5" aria-hidden="true" />
              Entrar no Portal
            </>
          )}
        </button>

        <div className="mt-5 flex items-start gap-2.5 border-t border-amber-400/20 pt-4 text-xs text-slate-300">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            Ao finalizar o cadastro do assinante, sua identificação e a venda aparecem automaticamente no sistema oficial.
          </p>
        </div>
      </motion.form>
    </section>
  );
}
