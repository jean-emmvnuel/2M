export const CURRENCIES = {
  XOF: {
    code: 'XOF',
    symbol: 'FCFA',
    name: 'Franc CFA (BCEAO)',
    decimals: 0,
    rateFromXOF: 1,
    position: 'suffix',
    locale: 'fr-FR',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    decimals: 2,
    rateFromXOF: 1 / 656,
    position: 'suffix',
    locale: 'fr-FR',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'Dollar américain',
    decimals: 2,
    rateFromXOF: 1 / 610,
    position: 'prefix',
    locale: 'en-US',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'Livre sterling',
    decimals: 2,
    rateFromXOF: 1 / 765,
    position: 'prefix',
    locale: 'en-GB',
  },
};

export const DEFAULT_CURRENCY = 'XOF';
export const CURRENCY_LIST = Object.values(CURRENCIES);
