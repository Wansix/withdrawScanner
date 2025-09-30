// 작은 숫자도 과학적 표기법 없이 온전하게 표시하는 함수
export function formatNumber(num: number | null): string {
  if (num === null) return '0';
  
  // 숫자를 문자열로 변환 (과학적 표기법 사용 안함)
  const str = num.toString();
  
  // 이미 과학적 표기법이 아니면 그대로 반환
  if (!str.includes('e')) {
    return str;
  }
  
  // 과학적 표기법을 일반 표기법으로 변환
  return num.toFixed(20).replace(/\.?0+$/, '');
}
