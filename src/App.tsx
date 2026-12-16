import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { QrCode } from 'lucide-react';
import { ActivationSuccess } from './components/ActivationSuccess';
import { ClientAppQrCard } from './components/ClientAppQrCard';
import { CustomerForm } from './components/CustomerForm';
import { Header } from './components/Header';
import { PlanSelector } from './components/PlanSelector';
import { SellerLogin } from './components/SellerLogin';
import { db } from './lib/firebase';
import {
  buildContractText,
  buildCustomerLoginBase,
  CARE_DEFAULT_TAGLINE,
  CLIENT_APP_BASE_URL,
  extractPin4,
  generateAccessCode,
  generateSaleId,
  isValidCpf,
  isValidPhone,
  normalizeSellerLogin,
  onlyDigits,
  sanitizeCareTagline,
  sanitizeDisplayCopy,
  SELLER_ACCOUNTS_KEY,
  SELLER_SESSION_KEY,
  SELLER_STORAGE_KEY,
  sha256Hex,
} from './lib/utils';
import type {
  ActivatedCustomerResult,
  ClubConfig,
  CustomerFormData,
  FormErrors,
  LocalSellerAccount,
  PlanModel,
  PlanTemplate,
  SellerAccountRecord,
  SellerSession,
} from './types/club';

const DEFAULT_CLUB_CONFIG: ClubConfig = {
  clubId: 'default',
  clubName: 'Clube GHT Higienizações',
  tagline: CARE_DEFAULT_TAGLINE,
  phone: '',
  ownerUid: 'default',
  planTemplates: [],
  sellers: [],
};

function getStoredSellerSession(): SellerSession | null {
  try {
    const raw = localStorage.getItem(SELLER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SellerSession>;
    if (parsed && typeof parsed.login === 'string' && typeof parsed.displayName === 'string') {
      return {
        login: parsed.login,
        displayName: parsed.displayName,
        ownerUid: typeof parsed.ownerUid === 'string' ? parsed.ownerUid : 'default',
        signedInAt: typeof parsed.signedInAt === 'string' ? parsed.signedInAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getInitialSellerName(session: SellerSession | null): string {
  if (session?.displayName) return session.displayName;
  try {
    return localStorage.getItem(SELLER_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function getStoredLocalSellers(): LocalSellerAccount[] {
  try {
    const raw = localStorage.getItem(SELLER_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalSellerAccount[]) : [];
  } catch {
    return [];
  }
}

function saveLocalSellerAccount(account: LocalSellerAccount): void {
  try {
    const existing = getStoredLocalSellers().filter(
      (item) =>
        !(
          normalizeSellerLogin(item.login) === normalizeSellerLogin(account.login) &&
          item.ownerUid === account.ownerUid
        )
    );
    existing.push(account);
    localStorage.setItem(SELLER_ACCOUNTS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

function createInitialFormData(sellerName: string): CustomerFormData {
  return {
    fullName: '',
    cpf: '',
    phone: '',
    neighborhood: '',
    address: '',
    dueDay: 10,
    sellerName,
    notes: '',
    contractAccepted: false,
    signatureDataUrl: '',
  };
}

function parsePlanTemplates(raw: unknown): PlanTemplate[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx): PlanTemplate | null => {
      if (!item || typeof item !== 'object') return null;
      const record = item as Record<string, unknown>;
      const rawName = String(record.nome ?? record.name ?? `Pacote ${idx + 1}`).trim();
      const model: PlanModel = record.model === 'vip' ? 'vip' : 'poupanca';
      const monthlyValue = Number(record.monthlyValue ?? 0);
      const description = sanitizeDisplayCopy(String(record.description ?? '').trim());
      return {
        id: `${model}-${idx}-${rawName.toLowerCase().replace(/\s+/g, '-')}`,
        rawName,
        displayName: sanitizeDisplayCopy(rawName),
        model,
        monthlyValue: Number.isFinite(monthlyValue) ? monthlyValue : 0,
        description,
      };
    })
    .filter((p): p is PlanTemplate => p !== null);
}

function parseSellerAccounts(raw: unknown): SellerAccountRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): SellerAccountRecord | null => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const login = String(rec.login ?? rec.username ?? rec.handle ?? rec.name ?? '').trim();
      if (!login) return null;
      const displayName = String(rec.displayName ?? rec.name ?? rec.nome ?? login).trim();
      const pin4 = typeof rec.pin4 === 'string' || typeof rec.pin4 === 'number'
        ? String(rec.pin4).trim()
        : typeof rec.pin === 'string' || typeof rec.pin === 'number'
        ? String(rec.pin).trim()
        : undefined;
      const pinHash = typeof rec.pinHash === 'string' ? rec.pinHash.trim() : undefined;
      return { login, displayName, pin4, pinHash };
    })
    .filter((s): s is SellerAccountRecord => s !== null);
}

export default function App() {
  const clubSlug = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('u')?.trim() || 'default';
  }, []);

  const [clubConfig, setClubConfig] = useState<ClubConfig>(DEFAULT_CLUB_CONFIG);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [isLoadingClub, setIsLoadingClub] = useState<boolean>(true);
  const [clubLoadError, setClubLoadError] = useState<string | null>(null);

  const [sellerSession, setSellerSession] = useState<SellerSession | null>(() =>
    getStoredSellerSession()
  );
  const [sellerLoginError, setSellerLoginError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CustomerFormData>(() =>
    createInitialFormData(getInitialSellerName(getStoredSellerSession()))
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activatedResult, setActivatedResult] =
    useState<ActivatedCustomerResult | null>(null);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  const loadClubConfig = useCallback(async () => {
    setIsLoadingClub(true);
    setClubLoadError(null);

    try {
      const clubRef = doc(db, 'publicClubs', clubSlug);
      const snapshot = await getDoc(clubRef);

      if (!snapshot.exists()) {
        setClubLoadError(
          `Configuração do clube (${clubSlug}) não encontrada no sistema.`
        );
        setClubConfig({
          ...DEFAULT_CLUB_CONFIG,
          clubId: clubSlug,
          ownerUid: clubSlug,
          planTemplates: [],
        });
        setSelectedPlanId('');
        return;
      }

      const data = snapshot.data() as Record<string, unknown>;
      const templates = parsePlanTemplates(data.planTemplates);
      const sellers = parseSellerAccounts(data.sellers ?? data.vendedores);

      const loaded: ClubConfig = {
        clubId: clubSlug,
        clubName: String(data.clubName || DEFAULT_CLUB_CONFIG.clubName),
        tagline: sanitizeCareTagline(String(data.tagline || '')),
        phone: String(data.phone || ''),
        ownerUid: String(data.ownerUid || clubSlug),
        planTemplates: templates,
        sellers,
      };

      setClubConfig(loaded);
      setSelectedPlanId((prev) =>
        templates.some((t) => t.id === prev) ? prev : templates[0]?.id || ''
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro de conexão com o banco de dados oficial.';
      setClubLoadError(message);
    } finally {
      setIsLoadingClub(false);
    }
  }, [clubSlug]);

  useEffect(() => {
    void loadClubConfig();
  }, [loadClubConfig]);

  const activateSellerSession = (login: string, displayName: string) => {
    const session: SellerSession = {
      login,
      displayName,
      ownerUid: clubConfig.ownerUid,
      signedInAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(SELLER_SESSION_KEY, JSON.stringify(session));
      localStorage.setItem(SELLER_STORAGE_KEY, displayName);
    } catch {
      // Ignore storage restrictions
    }

    setSellerSession(session);
    setFormData((prev) => ({ ...prev, sellerName: displayName }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSellerRegister = async (
    displayName: string,
    rawLogin: string,
    pin4: string
  ) => {
    setSellerLoginError(null);
    const normalizedLogin = normalizeSellerLogin(rawLogin);
    const pinHash = await sha256Hex(`clube-pin:${normalizedLogin}:${pin4}`);

    // Check if login already exists in publicClubs sellers directory
    if (
      clubConfig.sellers.some(
        (s) => normalizeSellerLogin(s.login) === normalizedLogin
      )
    ) {
      setSellerLoginError('Este login já está cadastrado. Use a aba Entrar.');
      return;
    }

    // Check local registered sellers
    const localMatch = getStoredLocalSellers().find(
      (s) =>
        normalizeSellerLogin(s.login) === normalizedLogin &&
        s.ownerUid === clubConfig.ownerUid
    );
    if (localMatch) {
      setSellerLoginError('Este login já está cadastrado. Use a aba Entrar.');
      return;
    }

    // Optionally check & register in Firestore clubSellers/{login} if permitted
    try {
      const sellerDocRef = doc(db, 'clubSellers', normalizedLogin);
      const existingSnap = await getDoc(sellerDocRef);
      if (existingSnap.exists()) {
        setSellerLoginError('Este login já está em uso. Escolha outro ou entre.');
        return;
      }

      await setDoc(sellerDocRef, {
        id: normalizedLogin,
        login: normalizedLogin,
        displayName: displayName.trim(),
        ownerUid: clubConfig.ownerUid,
        pinHash,
        createdAt: new Date().toISOString(),
        syncedCreatedAt: serverTimestamp(),
        syncedUpdatedAt: serverTimestamp(),
      });
    } catch {
      // If Firestore rules restrict clubSellers, continue with local multi-seller registry
    }

    saveLocalSellerAccount({
      login: normalizedLogin,
      displayName: displayName.trim(),
      ownerUid: clubConfig.ownerUid,
      pinHash,
      createdAt: new Date().toISOString(),
    });

    activateSellerSession(normalizedLogin, displayName.trim());
  };

  const handleSellerLogin = async (rawLogin: string, pin4: string) => {
    setSellerLoginError(null);
    const normalizedInput = normalizeSellerLogin(rawLogin);
    const expectedPinHash = await sha256Hex(`clube-pin:${normalizedInput}:${pin4}`);
    const rawPinHash = await sha256Hex(pin4);

    // 1. Check sellers directory on publicClubs if configured
    if (clubConfig.sellers.length > 0) {
      const matched = clubConfig.sellers.find(
        (s) =>
          normalizeSellerLogin(s.login) === normalizedInput ||
          normalizeSellerLogin(s.displayName) === normalizedInput
      );

      if (matched) {
        const pinMatches =
          (matched.pin4 && matched.pin4 === pin4) ||
          (matched.pinHash &&
            (matched.pinHash === expectedPinHash || matched.pinHash === rawPinHash));

        if ((matched.pin4 || matched.pinHash) && !pinMatches) {
          setSellerLoginError('Senha de 4 números incorreta.');
          return;
        }

        activateSellerSession(normalizedInput, matched.displayName);
        return;
      }
    }

    // 2. Check Firestore clubSellers/{login} if readable
    try {
      const sellerSnap = await getDoc(doc(db, 'clubSellers', normalizedInput));
      if (sellerSnap.exists()) {
        const sData = sellerSnap.data() as Record<string, unknown>;
        const storedPin4 =
          typeof sData.pin4 === 'string' || typeof sData.pin4 === 'number'
            ? String(sData.pin4)
            : undefined;
        const storedHash =
          typeof sData.pinHash === 'string' ? sData.pinHash : undefined;

        if (
          (storedPin4 && storedPin4 !== pin4) ||
          (storedHash && storedHash !== expectedPinHash && storedHash !== rawPinHash)
        ) {
          setSellerLoginError('Senha de 4 números incorreta.');
          return;
        }

        const resolvedName =
          typeof sData.displayName === 'string' && sData.displayName.trim()
            ? sData.displayName.trim()
            : typeof sData.name === 'string' && sData.name.trim()
            ? sData.name.trim()
            : rawLogin.trim();

        activateSellerSession(normalizedInput, resolvedName);
        return;
      }
    } catch {
      // Ignore if clubSellers collection is read-restricted
    }

    // 3. Check local multi-seller registry
    const localAccount = getStoredLocalSellers().find(
      (s) =>
        normalizeSellerLogin(s.login) === normalizedInput &&
        s.ownerUid === clubConfig.ownerUid
    );

    if (localAccount) {
      if (localAccount.pinHash !== expectedPinHash) {
        setSellerLoginError('Senha de 4 números incorreta.');
        return;
      }
      activateSellerSession(localAccount.login, localAccount.displayName);
      return;
    }

    setSellerLoginError(
      'Vendedor ainda não cadastrado. Clique em "Cadastrar Vendedor" acima.'
    );
  };

  const handleLogoutSeller = () => {
    try {
      localStorage.removeItem(SELLER_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setSellerSession(null);
    setSellerLoginError(null);
    setActivatedResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedPlan = useMemo(
    () => clubConfig.planTemplates.find((p) => p.id === selectedPlanId),
    [clubConfig.planTemplates, selectedPlanId]
  );

  const handleFieldChange = <K extends keyof CustomerFormData>(
    field: K,
    value: CustomerFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === 'sellerName' && typeof value === 'string') {
      try {
        localStorage.setItem(SELLER_STORAGE_KEY, value);
      } catch {
        // Ignore storage quota or private-mode restrictions
      }
    }

    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSelectPlan = (planId: string) => {
    setSelectedPlanId(planId);
    if (errors.plan) {
      setErrors((prev) => ({ ...prev, plan: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!selectedPlan) {
      nextErrors.plan = 'Selecione um pacote de higienização programada.';
    }
    if (formData.fullName.trim().length < 3) {
      nextErrors.fullName = 'Informe o nome completo do assinante.';
    }
    if (!isValidCpf(formData.cpf)) {
      nextErrors.cpf = 'CPF inválido. Verifique os 11 dígitos.';
    }
    if (!isValidPhone(formData.phone)) {
      nextErrors.phone = 'Informe um WhatsApp ou telefone válido com DDD.';
    }
    if (formData.neighborhood.trim().length < 2) {
      nextErrors.neighborhood = 'Informe o bairro.';
    }
    if (formData.address.trim().length < 5) {
      nextErrors.address = 'Informe o endereço completo.';
    }
    if (!Number.isInteger(formData.dueDay) || formData.dueDay < 1 || formData.dueDay > 28) {
      nextErrors.dueDay = 'Escolha um dia entre 1 e 28.';
    }
    if (!formData.contractAccepted) {
      nextErrors.contractAccepted = 'O cliente precisa concordar com os termos do contrato.';
    }
    if (!formData.signatureDataUrl) {
      nextErrors.signature = 'A assinatura digital do cliente é obrigatória.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resolveUniqueCustomerLogin = async (
    fullName: string,
    pin4: string
  ): Promise<string> => {
    const base = buildCustomerLoginBase(fullName, pin4);

    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate =
        attempt === 0
          ? base
          : attempt <= 6
          ? `${base}-${attempt + 1}`
          : `${base}-${Math.floor(10 + Math.random() * 89)}`;

      try {
        const handleSnap = await getDoc(doc(db, 'clubLoginHandles', candidate));
        if (!handleSnap.exists()) {
          return candidate;
        }
      } catch {
        return candidate;
      }
    }

    return `${base}-${Date.now().toString().slice(-4)}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm() || !selectedPlan) {
      return;
    }

    setIsSubmitting(true);

    try {
      const resolvedSellerName =
        formData.sellerName.trim() || sellerSession?.displayName || '';
      try {
        localStorage.setItem(SELLER_STORAGE_KEY, resolvedSellerName);
      } catch {
        // Ignore storage errors
      }

      const pin4 = extractPin4(formData.phone);
      const phoneDigits = onlyDigits(formData.phone);
      let customerLogin = await resolveUniqueCustomerLogin(formData.fullName, pin4);

      const writeLoginHandle = async (loginCandidate: string) => {
        await setDoc(doc(db, 'clubLoginHandles', loginCandidate), {
          loginKey: loginCandidate,
          ownerUid: clubConfig.ownerUid,
          syncedCreatedAt: serverTimestamp(),
          syncedUpdatedAt: serverTimestamp(),
        });
      };

      try {
        await writeLoginHandle(customerLogin);
      } catch {
        customerLogin = `${buildCustomerLoginBase(formData.fullName, pin4)}-${Math.floor(
          100 + Math.random() * 899
        )}`;
        await writeLoginHandle(customerLogin);
      }

      const passId = await sha256Hex(`clube-pin:${customerLogin}:${pin4}`);
      const accessCode = generateAccessCode();
      const saleId = generateSaleId();

      await setDoc(doc(db, 'clubPasses', passId), {
        ownerUid: clubConfig.ownerUid,
        authorizedEmail: '',
        subscriberId: passId,
        displayName: formData.fullName.trim(),
        planName: selectedPlan.rawName,
        planModel: selectedPlan.model,
        monthlyValue: Number(selectedPlan.monthlyValue),
        dueDay: Number(formData.dueDay),
        creditBalance: 0,
        monthsPaid: 0,
        status: 'ativo',
        accessCode,
        customerLogin,
        syncedCreatedAt: serverTimestamp(),
        syncedUpdatedAt: serverTimestamp(),
      });

      const signedAtIso = new Date().toISOString();
      const contractText = buildContractText({
        clubName: clubConfig.clubName,
        clientName: formData.fullName.trim(),
        clientCpf: formData.cpf.trim(),
        clientPhone: formData.phone.trim(),
        address: formData.address.trim(),
        neighborhood: formData.neighborhood.trim(),
        planName: selectedPlan.displayName,
        monthlyValue: selectedPlan.monthlyValue,
        dueDay: formData.dueDay,
        sellerName: resolvedSellerName,
      });

      const contractAuditLine = `Contrato aceito e assinado digitalmente em ${new Date(
        signedAtIso
      ).toLocaleString('pt-BR')} (CPF ${formData.cpf.trim()})`;
      const trimmedNotes = formData.notes.trim();
      const combinedNotes = trimmedNotes
        ? `${trimmedNotes} | ${contractAuditLine}`
        : contractAuditLine;

      await setDoc(doc(db, 'clubSellerSales', saleId), {
        id: saleId,
        ownerUid: clubConfig.ownerUid,
        passId,
        customerLogin,
        clientName: formData.fullName.trim(),
        clientCpf: formData.cpf.trim(),
        clientPhone: formData.phone.trim(),
        neighborhood: formData.neighborhood.trim(),
        address: formData.address.trim(),
        planName: selectedPlan.rawName,
        planModel: selectedPlan.model,
        monthlyValue: Number(selectedPlan.monthlyValue),
        dueDay: Number(formData.dueDay),
        accessCode,
        ...(resolvedSellerName ? { sellerName: resolvedSellerName } : {}),
        notes: combinedNotes,
        createdAt: signedAtIso,
        syncedCreatedAt: serverTimestamp(),
        syncedUpdatedAt: serverTimestamp(),
      });

      const clientAppUrl = `${CLIENT_APP_BASE_URL}?t=${encodeURIComponent(
        passId
      )}&u=${encodeURIComponent(clubConfig.ownerUid)}`;

      setActivatedResult({
        passId,
        ownerUid: clubConfig.ownerUid,
        customerLogin,
        pin4,
        accessCode,
        saleId,
        clientName: formData.fullName.trim(),
        clientCpf: formData.cpf.trim(),
        clientPhoneDigits: phoneDigits,
        clientPhoneMasked: formData.phone.trim(),
        planDisplayName: selectedPlan.displayName,
        planModel: selectedPlan.model,
        monthlyValue: selectedPlan.monthlyValue,
        dueDay: formData.dueDay,
        sellerName: resolvedSellerName,
        clientAppUrl,
        signedAt: signedAtIso,
        signatureDataUrl: formData.signatureDataUrl,
        contractText,
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o cadastro. Tente novamente.';
      setSubmitError(`Falha ao ativar assinante: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterNew = () => {
    setActivatedResult(null);
    setSubmitError(null);
    setErrors({});
    setFormData(createInitialFormData(getInitialSellerName(sellerSession)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        clubName={clubConfig.clubName}
        sellerName={sellerSession?.displayName}
        onLogoutSeller={sellerSession ? handleLogoutSeller : undefined}
      />

      <main className="flex-1 w-full pb-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {!sellerSession ? (
            <SellerLogin
              onLogin={handleSellerLogin}
              onRegister={handleSellerRegister}
              isLoadingClub={isLoadingClub}
              errorMessage={sellerLoginError}
              onClearError={() => setSellerLoginError(null)}
            />
          ) : activatedResult ? (
            <ActivationSuccess
              result={activatedResult}
              clubName={clubConfig.clubName}
              onRegisterNew={handleRegisterNew}
            />
          ) : (
            <div className="space-y-6">
              <PlanSelector
                plans={clubConfig.planTemplates}
                selectedPlanId={selectedPlanId}
                onSelectPlan={handleSelectPlan}
                isLoading={isLoadingClub}
                loadError={clubLoadError}
                onRetry={() => void loadClubConfig()}
                validationError={errors.plan}
              />

              <CustomerForm
                clubName={clubConfig.clubName}
                formData={formData}
                errors={errors}
                selectedPlan={selectedPlan}
                isSubmitting={isSubmitting}
                submitError={submitError}
                onChangeField={handleFieldChange}
                onSubmit={handleSubmit}
              />

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-amber-400/40 bg-[#081730]/90 px-4 py-2.5 text-sm font-semibold text-amber-300 transition-colors hover:border-amber-300 hover:text-amber-200"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  Mostrar QR Code do App para o Cliente
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="QR Code do App do Cliente"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowQrModal(false);
          }}
        >
          <div className="w-full max-w-md">
            <ClientAppQrCard onClose={() => setShowQrModal(false)} />
          </div>
        </div>
      )}

      <footer className="py-5 text-center text-xs text-slate-400 px-4">
        <span>{clubConfig.clubName}</span>
        <span aria-hidden="true" className="mx-2 text-slate-600">
          ·
        </span>
        <span>Cuidado e proteção contínua em higienização programada</span>
      </footer>
    </div>
  );
}
