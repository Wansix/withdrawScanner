'use client';

import { useState } from 'react';
import ScanForm from '@/components/ScanForm';
import ResultCard from '@/components/ResultCard';
import { findWithdrawalPath } from '@/utils/pathFinder';
import { Chain, Wallet, Exchange, ScanResult } from '@/types';
import exchangesData from '@/data/exchanges.json';

export default function Home() {
  const [result, setResult] = useState<ScanResult | null>(null);

  const handleScan = (chain: Chain, wallet: Wallet, exchanges: Exchange[]) => {
    const scanResult = findWithdrawalPath(chain, wallet, exchanges, exchangesData);
    setResult(scanResult);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            암호화폐 출금 경로 찾기
          </h1>
          <p className="text-gray-600">
            가장 저렴한 출금 경로를 찾아드립니다
          </p>
        </div>

        <ScanForm onScan={handleScan} />
        <ResultCard result={result} />

        <footer className="mt-12 text-center text-sm text-gray-600">
          <p>
            지원 체인: ETH, SOL, AVAX, POL, BNB, KAIA, OP, ARB1, BASE
          </p>
          <p className="mt-1">
            지원 거래소: Upbit, Bithumb
          </p>
        </footer>
      </div>
    </main>
  );
}