import { Check, RefreshCw, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { formatBRL, getPlanModelDisplayLabel } from '../lib/utils';
import type { PlanTemplate } from '../types/club';

interface PlanSelectorProps {
  plans: PlanTemplate[];
  selectedPlanId: string;
  onSelectPlan: (planId: string) => void;
  isLoading: boolean;
  loadError: string | null;
  onRetry: () => void;
  validationError?: string;
}

export function PlanSelector({
  plans,
  selectedPlanId,
  onSelectPlan,
  isLoading,
  loadError,
  onRetry,
  validationError,
}: PlanSelectorProps) {
  const prefersReducedMotion = useReducedMotion();

  const gridColsClass =
    plans.length === 1
      ? 'grid-cols-1'
      : plans.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section aria-labelledby="plans-heading" className="w-full">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#061124] via-[#0c2347] to-[#1a1608] p-5 sm:p-7 text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
      >
        {/* Linha luminosa dourada animada no topo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-amber-500/20"
        >
          {!prefersReducedMotion && (
            <motion.div
              className="h-full w-1/2 bg-gradient-to-r from-transparent via-amber-300 to-transparent"
              animate={{ x: ['-100%', '220%'] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
                repeatDelay: 1.2,
              }}
            />
          )}
        </div>

        {/* Brilho ambiente sutil azul/dourado */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-amber-300">
              Pacotes em Destaque · Clube GHT
            </p>
            <h2
              id="plans-heading"
              className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-white text-balance"
            >
              1. Escolha o Pacote de Higienização Programada
            </h2>
            <p className="mt-1 text-sm text-slate-200/90">
              Cuidado contínuo e proteção programada para manter seus estofados e ambientes sempre saudáveis.
            </p>
          </div>
          {!isLoading && plans.length > 0 && (
            <span className="font-numeric text-xs text-amber-300 whitespace-nowrap shrink-0">
              {plans.length} {plans.length === 1 ? 'opção disponível' : 'opções disponíveis'}
            </span>
          )}
        </div>

        {isLoading ? (
          <div
            className="relative mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5"
            aria-busy="true"
            aria-label="Carregando planos"
          >
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-32 w-full animate-pulse rounded-xl border border-amber-400/20 bg-[#0d2244]/70"
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="relative mt-5 rounded-xl border border-rose-400/40 bg-rose-950/60 p-4 text-sm text-rose-100">
            <p className="font-semibold">Não foi possível carregar os pacotes do clube</p>
            <p className="mt-1 text-rose-200">{loadError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-[#050d1a] transition-colors hover:bg-amber-300"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        ) : plans.length === 0 ? (
          <div className="relative mt-5 rounded-xl border border-amber-400/30 bg-amber-950/40 p-4 text-sm text-amber-100">
            Nenhum pacote configurado para este clube no momento.
          </div>
        ) : (
          <div
            className={`relative mt-5 grid gap-3.5 sm:gap-4 ${gridColsClass}`}
            role="radiogroup"
            aria-label="Pacotes disponíveis"
          >
            {plans.map((plan, index) => {
              const isSelected = plan.id === selectedPlanId;
              const modelLabel = getPlanModelDisplayLabel(plan.model);

              return (
                <motion.button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectPlan(plan.id)}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: prefersReducedMotion ? 0 : index * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  className={`group relative overflow-hidden w-full min-h-[44px] rounded-xl border p-4 sm:p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081730] ${
                    isSelected
                      ? 'border-amber-400 bg-gradient-to-br from-[#0e2a54] via-[#133463] to-[#2e2307] shadow-[0_10px_30px_rgba(245,158,11,0.22)] ring-1 ring-amber-300/70'
                      : 'border-amber-400/25 bg-gradient-to-br from-[#081730]/95 via-[#0c2142]/95 to-[#0b1b33]/95 hover:border-amber-300/60 hover:from-[#0b1f40] hover:to-[#182338]'
                  }`}
                >
                  {/* Reflexo dourado animado no card selecionado */}
                  {isSelected && !prefersReducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-300/15 to-transparent"
                      animate={{ x: ['-120%', '360%'] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        repeatDelay: 2.2,
                        ease: 'easeInOut',
                      }}
                    />
                  )}

                  <div className="relative flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-amber-300' : 'text-sky-200/80'
                        }`}
                      >
                        {modelLabel}
                      </p>
                      <h3 className="mt-0.5 text-base sm:text-lg font-bold text-white">
                        {plan.displayName}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <span className="block font-numeric text-xl text-amber-300">
                          {formatBRL(plan.monthlyValue)}
                        </span>
                        <span className="block text-[11px] font-medium text-slate-300">
                          por mês
                        </span>
                      </div>

                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? 'border-amber-300 bg-gradient-to-br from-amber-300 to-amber-500 text-[#050d1a]'
                            : 'border-amber-400/40 bg-[#050d1a]/60 text-transparent group-hover:border-amber-300/70'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    </div>
                  </div>

                  {plan.description && (
                    <p className="relative mt-2.5 text-sm leading-relaxed text-slate-200/90">
                      {plan.description}
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {validationError && (
          <p className="relative mt-3 text-sm font-semibold text-amber-300" role="alert">
            {validationError}
          </p>
        )}

        <div className="relative mt-4 flex items-start gap-2.5 border-t border-amber-400/20 pt-3.5 text-xs text-slate-200/90">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            Assinatura em <strong className="font-semibold text-amber-200">Pacote de Higienização Programada</strong> com mensalidade fixa, proteção contínua para sua família e sem devolução em dinheiro.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
