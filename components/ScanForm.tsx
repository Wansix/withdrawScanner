'use client';

import { useState, useEffect } from 'react';
import { Chain, Wallet, Exchange } from '@/types';

interface ScanFormProps {
  onScan: (chain: Chain, wallet: Wallet, exchanges: Exchange[]) => void;
}

const CHAINS: Chain[] = ['ETH', 'SOL', 'AVAX', 'POL', 'BNB', 'KAIA', 'OP', 'ARB1', 'BASE'];
const WALLETS: { value: Wallet; label: string }[] = [
  { value: 'metamask', label: 'Metamask (EVM)' },
  { value: 'phantom', label: 'Phantom (Solana)' },
  { value: 'burrito', label: 'Burrito (EVM)' },
];
const EXCHANGES: { value: Exchange; label: string }[] = [
  { value: 'upbit', label: 'Upbit' },
  { value: 'bithumb', label: 'Bithumb' },
];

export default function ScanForm({ onScan }: ScanFormProps) {
  const [selectedChain, setSelectedChain] = useState<Chain>('ETH');
  const [selectedWallet, setSelectedWallet] = useState<Wallet>('metamask');
  const [selectedExchanges, setSelectedExchanges] = useState<Exchange[]>([
    'upbit',
    'bithumb',
  ]);

  // 체인에 따라 사용 가능한 지갑 필터링
  const availableWallets = WALLETS.filter((wallet) => {
    if (selectedChain === 'SOL') {
      return wallet.value === 'phantom';
    }
    // EVM 체인들 (ETH, AVAX, POL, BNB, KAIA, OP, ARB1, BASE)
    return wallet.value !== 'phantom';
  });

  // 체인이 변경될 때 자동으로 지갑 설정
  useEffect(() => {
    if (selectedChain === 'SOL') {
      // SOL 선택 시 자동으로 Phantom 선택
      setSelectedWallet('phantom');
    } else {
      // EVM 체인 선택 시, 현재 지갑이 Phantom이면 Metamask로 변경
      if (selectedWallet === 'phantom') {
        setSelectedWallet('metamask');
      }
    }
  }, [selectedChain, selectedWallet]);

  const handleExchangeToggle = (exchange: Exchange) => {
    setSelectedExchanges((prev) =>
      prev.includes(exchange)
        ? prev.filter((e) => e !== exchange)
        : [...prev, exchange]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedExchanges.length === 0) {
      alert('최소 하나의 거래소를 선택해주세요.');
      return;
    }
    onScan(selectedChain, selectedWallet, selectedExchanges);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-lg shadow-md">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          받을 체인 (Receive Chain)
        </label>
        <select
          value={selectedChain}
          onChange={(e) => setSelectedChain(e.target.value as Chain)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {CHAINS.map((chain) => (
            <option key={chain} value={chain}>
              {chain}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          지갑 (Wallet)
        </label>
        <select
          value={selectedWallet}
          onChange={(e) => setSelectedWallet(e.target.value as Wallet)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          disabled={selectedChain === 'SOL'}
        >
          {availableWallets.map((wallet) => (
            <option key={wallet.value} value={wallet.value}>
              {wallet.label}
            </option>
          ))}
        </select>
        {selectedChain === 'SOL' && (
          <p className="mt-1 text-xs text-gray-500">
            Solana 체인은 Phantom 지갑만 지원합니다.
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          거래소 (Exchanges)
        </label>
        <div className="space-y-2">
          {EXCHANGES.map((exchange) => (
            <label
              key={exchange.value}
              className="flex items-center space-x-3 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedExchanges.includes(exchange.value)}
                onChange={() => handleExchangeToggle(exchange.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{exchange.label}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
      >
        경로 스캔 (Scan)
      </button>
    </form>
  );
}
