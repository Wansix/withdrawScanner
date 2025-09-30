export type Chain = 'ETH' | 'SOL' | 'AVAX' | 'POL' | 'BNB' | 'KAIA' | 'OP' | 'ARB1';
export type Wallet = 'metamask' | 'phantom' | 'burrito';
export type Exchange = 'upbit' | 'bithumb';

export interface WithdrawFees {
  [token: string]: {
    [network: string]: number | null;
  };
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
