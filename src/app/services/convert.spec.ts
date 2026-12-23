import { convert, IRate } from './convert';

describe('convert', () => {
  const rates: IRate[] = [
    { currency: 'EUR', buy: 61.3, sell: 61.8, flag: '', checked: true },
    { currency: 'USD', buy: 56.5, sell: 58.3, flag: '', checked: true },
    { currency: 'DKK', buy: 0, sell: 0, flag: '', checked: false },
    { currency: 'NOK', buy: 5.2, sell: 5.4, flag: '', checked: false },
  ];

  it('uses the buy rate into MKD', () => expect(convert(rates, 100, 'EUR', 'MKD')).toBeCloseTo(6130, 2));
  it('uses the sell rate out of MKD', () => expect(convert(rates, 1000, 'MKD', 'EUR')).toBeCloseTo(16.18, 2));
  it('crosses two currencies through MKD', () => expect(convert(rates, 100, 'EUR', 'USD')).toBeCloseTo(105.15, 2));

  it('has no result for a currency that is not on the list', () => {
    expect(convert(rates, 100, 'EUR', 'DKK')).toBeNull();
    expect(convert(rates, 100, 'NOK', 'EUR')).toBeNull();
    expect(convert(rates, 100, 'EUR', '')).toBeNull();
  });

  it('has no result without a positive amount', () => {
    expect(convert(rates, -50, 'EUR', 'MKD')).toBeNull();
    expect(convert(rates, 0, 'EUR', 'MKD')).toBeNull();
    expect(convert(rates, null, 'EUR', 'MKD')).toBeNull();
  });
});
