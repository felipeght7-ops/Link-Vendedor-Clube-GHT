import type { FormEvent } from 'react';
import { CheckCircle2, Loader2, UserCheck } from 'lucide-react';
import { formatBRL, formatCpf, formatPhone, isValidCpf, onlyDigits } from '../lib/utils';
import type { CustomerFormData, FormErrors, PlanTemplate } from '../types/club';

interface CustomerFormProps {
  formData: CustomerFormData;
  errors: FormErrors;
  selectedPlan: PlanTemplate | undefined;
  isSubmitting: boolean;
  submitError: string | null;
  onChangeField: <K extends keyof CustomerFormData>(
    field: K,
    value: CustomerFormData[K]
  ) => void;
  onSubmit: (e: FormEvent) => void;
}

const QUICK_DUE_DAYS = [5, 10, 15, 20, 25];
const ALL_DUE_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export function CustomerForm({
  formData,
  errors,
  selectedPlan,
  isSubmitting,
  submitError,
  onChangeField,
  onSubmit,
}: CustomerFormProps) {
  const cpfDigits = onlyDigits(formData.cpf);
  const cpfLooksComplete = cpfDigits.length === 11;
  const cpfIsValid = cpfLooksComplete && isValidCpf(formData.cpf);

  return (
    <section aria-labelledby="form-heading">
      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-2xl bg-white p-5 sm:p-7 text-slate-900 shadow-2xl shadow-black/25"
      >
        <div className="border-b border-slate-100 pb-4">
          <h2
            id="form-heading"
            className="text-lg sm:text-xl font-bold tracking-tight text-slate-900"
          >
            2. Dados do Assinante
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Ativação imediata no Clube GHT sem necessidade de senha.
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {/* Nome completo */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-semibold text-slate-800"
            >
              Nome completo <span className="text-rose-600">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={formData.fullName}
              onChange={(e) => onChangeField('fullName', e.target.value)}
              placeholder="Ex: João Carlos Pereira"
              aria-invalid={Boolean(errors.fullName)}
              className={`mt-1.5 block w-full min-h-[46px] rounded-xl border px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.fullName
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-600/20'
              }`}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                {errors.fullName}
              </p>
            )}
          </div>

          {/* CPF & WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="cpf"
                  className="block text-sm font-semibold text-slate-800"
                >
                  CPF <span className="text-rose-600">*</span>
                </label>
                {cpfIsValid && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Válido
                  </span>
                )}
              </div>
              <input
                id="cpf"
                name="cpf"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                required
                maxLength={14}
                value={formData.cpf}
                onChange={(e) => onChangeField('cpf', formatCpf(e.target.value))}
                placeholder="000.000.000-00"
                aria-invalid={Boolean(errors.cpf)}
                className={`mt-1.5 block w-full min-h-[46px] rounded-xl border px-3.5 py-2.5 font-numeric text-base text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.cpf
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                    : cpfIsValid
                    ? 'border-emerald-500 bg-emerald-50/20 focus:border-emerald-600 focus:ring-emerald-600/20'
                    : 'border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-600/20'
                }`}
              />
              {errors.cpf && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {errors.cpf}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-semibold text-slate-800"
              >
                WhatsApp / Telefone <span className="text-rose-600">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                maxLength={15}
                value={formData.phone}
                onChange={(e) => onChangeField('phone', formatPhone(e.target.value))}
                placeholder="(00) 00000-0000"
                aria-invalid={Boolean(errors.phone)}
                className={`mt-1.5 block w-full min-h-[46px] rounded-xl border px-3.5 py-2.5 font-numeric text-base text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-600/20'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          {/* Bairro & Endereço */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="neighborhood"
                className="block text-sm font-semibold text-slate-800"
              >
                Bairro <span className="text-rose-600">*</span>
              </label>
              <input
                id="neighborhood"
                name="neighborhood"
                type="text"
                required
                value={formData.neighborhood}
                onChange={(e) => onChangeField('neighborhood', e.target.value)}
                placeholder="Ex: Jardim América"
                aria-invalid={Boolean(errors.neighborhood)}
                className={`mt-1.5 block w-full min-h-[46px] rounded-xl border px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.neighborhood
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-600/20'
                }`}
              />
              {errors.neighborhood && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {errors.neighborhood}
                </p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="address"
                className="block text-sm font-semibold text-slate-800"
              >
                Endereço completo <span className="text-rose-600">*</span>
              </label>
              <input
                id="address"
                name="address"
                type="text"
                autoComplete="street-address"
                required
                value={formData.address}
                onChange={(e) => onChangeField('address', e.target.value)}
                placeholder="Rua, número, apto ou casa"
                aria-invalid={Boolean(errors.address)}
                className={`mt-1.5 block w-full min-h-[46px] rounded-xl border px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.address
                    ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-600/20'
                }`}
              />
              {errors.address && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {errors.address}
                </p>
              )}
            </div>
          </div>

          {/* Dia de vencimento PIX */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="dueDay"
                className="block text-sm font-semibold text-slate-800"
              >
                Dia de vencimento mensal <span className="text-rose-600">*</span>
              </label>
              <span className="text-xs font-medium text-slate-500">
                Entre dia 1 e 28
              </span>
            </div>

            <div className="mt-2 grid grid-cols-6 gap-2">
              {QUICK_DUE_DAYS.map((day) => {
                const active = formData.dueDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => onChangeField('dueDay', day)}
                    className={`min-h-[44px] rounded-xl border font-numeric text-sm transition-colors ${
                      active
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}

              <select
                id="dueDay"
                name="dueDay"
                aria-label="Escolher outro dia de vencimento PIX"
                value={formData.dueDay}
                onChange={(e) => onChangeField('dueDay', Number(e.target.value))}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-2 text-center font-numeric text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {ALL_DUE_DAYS.map((d) => (
                  <option key={d} value={d}>
                    Dia {d}
                  </option>
                ))}
              </select>
            </div>

            {errors.dueDay && (
              <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                {errors.dueDay}
              </p>
            )}
          </div>

          {/* Vendedor & Observações */}
          <div className="border-t border-slate-100 pt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sellerName"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Vendedor responsável
                </label>
                <span className="text-xs font-medium text-emerald-700">
                  Vinculado ao seu acesso
                </span>
              </div>
              <input
                id="sellerName"
                name="sellerName"
                type="text"
                value={formData.sellerName}
                onChange={(e) => onChangeField('sellerName', e.target.value)}
                placeholder="Identificação do vendedor"
                className="mt-1.5 block w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="notes"
                className="block text-sm font-semibold text-slate-800"
              >
                Observações <span className="font-normal text-slate-500">(opcional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={2}
                value={formData.notes}
                onChange={(e) => onChangeField('notes', e.target.value)}
                placeholder="Ponto de referência, itens principais ou observação do atendimento"
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {submitError}
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          {selectedPlan && (
            <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 px-1">
              <span className="truncate pr-2">
                Pacote: <strong className="font-semibold text-slate-900">{selectedPlan.displayName}</strong>
              </span>
              <span className="font-numeric text-emerald-700 shrink-0">
                {formatBRL(selectedPlan.monthlyValue)}/mês · Dia {formData.dueDay}
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !selectedPlan}
            className="flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-amber-400 px-5 py-3.5 text-base font-bold text-[#050d1a] shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Ativando assinante...
              </>
            ) : (
              <>
                <UserCheck className="h-5 w-5" aria-hidden="true" />
                Ativar Assinante no Clube GHT
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
