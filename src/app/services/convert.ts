export interface IRate {
  currency: string;
  buy: number;
  sell: number;
  flag: string;
  checked: boolean;
}

// The office buys `from` at its buy rate and sells `to` at its sell rate; both are quoted in MKD.
// Returns null when the amount or one of the rates is missing.
export function convert(rates: IRate[], amount: number | null, from: string, to: string): number | null {
  const rateOf = (code: string, side: 'buy' | 'sell') => {
    if (code === 'MKD') {
      return 1;
    }
    const rate = rates.find(item => item.checked && item.currency === code);
    return rate ? rate[side] : 0;
  };
  const buy = rateOf(from, 'buy');
  const sell = rateOf(to, 'sell');
  return amount !== null && amount > 0 && buy > 0 && sell > 0 ? amount * buy / sell : null;
}
