import { create } from 'zustand';

type Currency = 'USD' | 'INR' | 'EUR' | 'GBP';

interface CurrencyState {
    currency: Currency;
    rate: number;
    symbol: string;
    setCurrency: (currency: Currency) => void;
}

const RATES: Record<Currency, { rate: number, symbol: string }> = {
    USD: { rate: 1, symbol: '$' },
    INR: { rate: 83.5, symbol: '₹' },
    EUR: { rate: 0.92, symbol: '€' },
    GBP: { rate: 0.79, symbol: '£' }
};

export const useCurrency = create<CurrencyState>((set) => ({
    currency: 'USD',
    rate: 1,
    symbol: '$',
    setCurrency: (currency: Currency) => {
        const data = RATES[currency];
        set({
            currency,
            rate: data.rate,
            symbol: data.symbol
        });
    }
}));
