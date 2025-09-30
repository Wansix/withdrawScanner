import { ScanResult } from '@/types';
import { formatNumber } from '@/utils/formatNumber';

interface ResultCardProps {
  result: ScanResult | null;
}

export default function ResultCard({ result }: ResultCardProps) {
  if (!result) return null;

  if (result.routes.length === 0) {
    return (
      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">
          경로를 찾을 수 없습니다
        </h3>
        <p className="text-yellow-700">
          선택한 조건으로는 출금 경로를 찾을 수 없습니다. 다른 체인이나 지갑을 선택해보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      {result.recommendation && (
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-green-800">
              ✅ 추천 경로 (Recommended Route)
            </h3>
            {result.recommendation.isDirectRoute && (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                직접 출금
              </span>
            )}
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">거래소:</span>
              <span className="text-sm font-bold text-gray-900">
                {result.recommendation.exchange.toUpperCase()}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">토큰:</span>
              <span className="text-sm font-bold text-gray-900">
                {result.recommendation.token}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">네트워크:</span>
              <span className="text-sm font-bold text-gray-900">
                {result.recommendation.network}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">출금 수수료:</span>
              <span className="text-sm font-bold text-green-600">
                {formatNumber(result.recommendation.fee)} {result.recommendation.token}
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-green-200">
              <p className="text-xs font-semibold text-gray-700 mb-2">단계별 안내:</p>
              <ol className="space-y-2">
                {result.recommendation.steps.map((step, index) => (
                  <li key={index} className="flex items-start">
                    <span className="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold mr-2">
                      {index + 1}
                    </span>
                    <span className="text-sm text-gray-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {result.recommendation.alternativeWallet && (
              <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded">
                <p className="text-xs text-yellow-800">
                  ⚠️ 선택한 지갑으로 직접 출금이 불가능하여 {result.recommendation.alternativeWallet} 지갑을 경유합니다.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
