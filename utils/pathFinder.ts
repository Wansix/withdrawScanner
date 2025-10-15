import { Chain, Wallet, Exchange, ExchangesData, WithdrawalRoute, ScanResult, DEXsData } from '@/types';
import { formatNumber } from './formatNumber';
import dexData from '@/data/dex.json';

// 체인과 네트워크 매핑
const CHAIN_NETWORK_MAP: Record<string, string[]> = {
  ETH: ['ETH'],
  SOL: ['SOLANA'],
  AVAX: ['AVAX'],
  POL: ['POL'],
  BNB: ['BNB'],
  KAIA: ['KAIA'],
  OP: ['op'],
  ARB1: ['arb1'],
  BASE: ['base'],
};

// 지갑이 지원하는 체인 매핑
const WALLET_CHAIN_SUPPORT: Record<Wallet, string[]> = {
  metamask: ['ETH', 'AVAX', 'POL', 'BNB', 'OP', 'ARB1', 'KAIA', 'BASE'], // EVM 체인들
  phantom: ['SOL'],
  burrito: ['ETH', 'AVAX', 'POL', 'BNB', 'OP', 'ARB1', 'KAIA', 'BASE'], // EVM 체인들
};

// 네트워크가 어떤 체인에 속하는지 확인
function getChainFromNetwork(network: string): string | null {
  const networkUpper = network.toUpperCase();
  for (const [chain, networks] of Object.entries(CHAIN_NETWORK_MAP)) {
    if (networks.some(n => n.toUpperCase() === networkUpper)) {
      return chain;
    }
  }
  return null;
}

// 지갑이 특정 체인을 지원하는지 확인
function walletSupportsChain(wallet: Wallet, chain: Chain): boolean {
  return WALLET_CHAIN_SUPPORT[wallet]?.includes(chain) || false;
}

// 거래소가 특정 지갑을 지원하는지 확인 (데이터 기반)
function exchangeSupportsWallet(
  exchangeData: any,
  wallet: Wallet,
  targetChain: Chain
): boolean {
  const walletSupport = exchangeData.wallet_support[wallet];
  if (!walletSupport) return false;

  // EVM 지원 확인
  if (walletSupport.includes('EVM')) {
    return ['ETH', 'AVAX', 'POL', 'BNB', 'KAIA', 'OP', 'ARB1', 'BASE'].includes(targetChain);
  }

  // SOLANA 지원 확인
  if (walletSupport.includes('SOLANA')) {
    return targetChain === 'SOL';
  }

  // 직접 체인 지원 확인
  return walletSupport.includes(targetChain);
}

export function findWithdrawalPath(
  targetChain: Chain,
  targetWallet: Wallet,
  selectedExchanges: Exchange[],
  exchangesData: ExchangesData
): ScanResult {
  const routes: WithdrawalRoute[] = [];

  console.log("targetChain", targetChain);
  console.log("targetWallet", targetWallet);
  console.log("selectedExchanges", selectedExchanges);
  console.log("exchangesData", exchangesData);

  for (const exchangeName of selectedExchanges) {
    const exchangeData = exchangesData.exchanges[exchangeName];
    if (!exchangeData) continue;

    // Rule 1: 직접 출금 가능한 경로 찾기
    const directRoute = findDirectRoute(
      exchangeName,
      exchangeData,
      targetChain,
      targetWallet
    );

    if (directRoute) {
      routes.push(directRoute);
    } else {
      console.log("no direct route find alternative route");
        // Rule 2 & 3: 대체 경로 찾기
        const alternativeRoutes = findAlternativeRouteWithCrossChainSwap(
          exchangeName,
          exchangeData,
          targetChain,
          targetWallet
        );

        console.log("alternativeRoutes", alternativeRoutes);

        routes.push(...alternativeRoutes);
    }
  }

  console.log("routes", routes);
  // 가장 저렴한 경로를 추천으로 선택
  const recommendation = routes.length > 0
    ? routes.reduce((best, current) => {
        const bestFee = best.fee ?? Infinity;
        const currentFee = current.fee ?? Infinity;
        
        // 직접 경로를 우선하고, 수수료가 낮은 것을 선택
        if (best.isDirectRoute && !current.isDirectRoute) return best;
        if (!best.isDirectRoute && current.isDirectRoute) return current;
        
        return currentFee < bestFee ? current : best;
      })
    : undefined;

  return { routes, recommendation };
}

function findDirectRoute(
  exchangeName: string,
  exchangeData: any,
  targetChain: Chain,
  targetWallet: Wallet
): WithdrawalRoute | null {
  // 지갑이 목표 체인을 지원하는지 확인
  if (!walletSupportsChain(targetWallet, targetChain)) {
    return null;
  }

  // 거래소가 해당 지갑을 지원하는지 확인
  if (!exchangeSupportsWallet(exchangeData, targetWallet, targetChain)) {
    return null;
  }

  // 목표 체인에 해당하는 네트워크 찾기
  const possibleNetworks = CHAIN_NETWORK_MAP[targetChain] || [];
  
  // 거래소의 출금 데이터에서 가장 저렴한 경로 찾기
  let bestRoute: WithdrawalRoute | null = null;
  
  for (const token in exchangeData.withdraw) {
    const tokenData = exchangeData.withdraw[token];
    const supportChains = tokenData.support_chain;
    
    for (const network in supportChains) {
      const feeData = supportChains[network];
      const fee = feeData.withdraw_fee;
      
      // null 수수료는 출금 불가능한 것으로 간주
      if (fee === null) continue;
      
      const chainFromNetwork = getChainFromNetwork(network);
      
      // 네트워크가 목표 체인과 일치하는지 확인
      if (chainFromNetwork === targetChain || possibleNetworks.some(n => n.toUpperCase() === network.toUpperCase())) {
        if (!bestRoute || fee < (bestRoute.fee ?? Infinity)) {
          // SOL 출금 시에는 반드시 Phantom 지갑 사용
          const actualWallet = token === 'SOL' ? 'phantom' : targetWallet;
          
          bestRoute = {
            exchange: exchangeName,
            token,
            network,
            fee,
            wallet: actualWallet,
            steps: [
              `${exchangeName.toUpperCase()}에서 ${token} 출금 → ${actualWallet} 지갑`,
              `네트워크: ${network}`,
              `수수료: ${formatNumber(fee)} ${token}`
            ],
            isDirectRoute: true,
          };
        }
      }
    }
  }

  return bestRoute;
}

function findAlternativeRouteWithCrossChainSwap(
  exchangeName: string,
  exchangeData: any,
  targetChain: Chain,
  targetWallet: Wallet
): WithdrawalRoute[] {
  const possibleRoutes: WithdrawalRoute[] = [];

  for (const token in exchangeData.withdraw) {
    const tokenData = exchangeData.withdraw[token];
    console.log("tokenData", tokenData);
    const supportChains = tokenData.support_chain;
    console.log("supportChains", supportChains);
    
    for (const network in supportChains) {
      const feeData = supportChains[network];
      const fee = feeData.withdraw_fee;
      
      if (fee === null) continue;
      
      // 출금할 체인 찾기
      const withdrawChain = getChainFromNetwork(network);
      if (!withdrawChain) continue;

      // 출금 체인에서 목표 체인으로 DEX 스왑 가능한지 확인
      const dexSwapRoute = findDEXSwapRoute(withdrawChain, targetChain);
      if (!dexSwapRoute) continue;

      // SOL 출금 시에는 반드시 Phantom 지갑 사용
      const actualWallet = token === 'SOL' ? 'phantom' : targetWallet;
      
      const route: WithdrawalRoute = {
        exchange: exchangeName,
        token,
        network,
        fee,
        wallet: actualWallet,
        steps: [
          `${exchangeName.toUpperCase()}에서 ${token} 출금 → ${actualWallet} 지갑`,
          `네트워크: ${network}`,
          `수수료: ${formatNumber(fee)} ${token}`,
          `${withdrawChain}에서 ${targetChain}으로 ${dexSwapRoute.dex} 스왑`
        ],
        isDirectRoute: false,
      };

      possibleRoutes.push(route);
    }
  }

  return possibleRoutes;
}

// DEX를 통해 두 체인 간 스왑이 가능한지 확인
function findDEXSwapRoute(fromChain: string, toChain: string): { dex: string; supported: boolean } | null {
  const dexs = dexData as DEXsData;
  
  for (const dexName in dexs.dexs) {
    const dex = dexs.dexs[dexName];
    if (dex.support_chains.includes(fromChain) && dex.support_chains.includes(toChain)) {
      return { dex: dexName, supported: true };
    }
  }
  
  return null;
}
