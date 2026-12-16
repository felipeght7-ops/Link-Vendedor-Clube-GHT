export type PlanModel = 'poupanca' | 'vip';

export interface PlanTemplate {
  id: string;
  rawName: string;
  displayName: string;
  model: PlanModel;
  monthlyValue: number;
  description: string;
}

export interface SellerAccountRecord {
  login: string;
  displayName: string;
  pin4?: string;
  pinHash?: string;
}

export interface SellerSession {
  login: string;
  displayName: string;
  ownerUid: string;
  signedInAt: string;
}

export interface LocalSellerAccount {
  login: string;
  displayName: string;
  ownerUid: string;
  pinHash: string;
  createdAt: string;
}

export interface ClubConfig {
  clubId: string;
  clubName: string;
  tagline: string;
  phone: string;
  ownerUid: string;
  planTemplates: PlanTemplate[];
  sellers: SellerAccountRecord[];
}

export interface CustomerFormData {
  fullName: string;
  cpf: string;
  phone: string;
  neighborhood: string;
  address: string;
  dueDay: number;
  sellerName: string;
  notes: string;
  contractAccepted: boolean;
  signatureDataUrl: string;
}

export interface FormErrors {
  fullName?: string;
  cpf?: string;
  phone?: string;
  neighborhood?: string;
  address?: string;
  dueDay?: string;
  plan?: string;
  contractAccepted?: string;
  signature?: string;
}

export interface ActivatedCustomerResult {
  passId: string;
  ownerUid: string;
  customerLogin: string;
  pin4: string;
  accessCode: string;
  saleId: string;
  clientName: string;
  clientCpf: string;
  clientPhoneDigits: string;
  clientPhoneMasked: string;
  planDisplayName: string;
  planModel: PlanModel;
  monthlyValue: number;
  dueDay: number;
  sellerName: string;
  clientAppUrl: string;
  signedAt: string;
  signatureDataUrl: string;
  contractText: string;
}
