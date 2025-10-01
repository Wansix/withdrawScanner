export type Chain = 'ETH' | 'SOL' | 'AVAX' | 'POL' | 'BNB' | 'KAIA' | 'OP' | 'ARB1' | 'BASE';
export type Wallet = 'metamask' | 'phantom' | 'burrito';
export type Exchange = 'upbit' | 'bithumb';
export type DEX = '1inch';

export interface DEXData {
  support_chains: string[];
}

export interface DEXsData {
  dexs: {
    [key: string]: DEXData;
  };
}

export interface WithdrawFee {
  withdraw_fee: number | null;
}

export interface SupportChain {
  [chain: string]: WithdrawFee;
}

export interface TokenWithdraw {
  support_chain: SupportChain;
}

export interface WithdrawFees {
  [token: string]: TokenWithdraw;
}

export interface WalletSupport {
  [wallet: string]: string[];
}

export interface ExchangeData {
  withdraw: WithdrawFees;
  wallet_support: WalletSupport;
}

export interface ExchangesData {
  exchanges: {
    [key: string]: ExchangeData;
  };
}

export interface WithdrawalRoute {
  exchange: string;
  token: string;
  network: string;
  fee: number | null;
  wallet: string;
  steps: string[];
  isDirectRoute: boolean;
  alternativeWallet?: string;
}

export interface ScanResult {
  routes: WithdrawalRoute[];
  recommendation?: WithdrawalRoute;
}
