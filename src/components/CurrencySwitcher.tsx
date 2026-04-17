import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useCurrency } from '../lib/currencyStore';

export default function CurrencySwitcher() {
    const { currency, setCurrency } = useCurrency();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const currencies = [
        { code: 'USD', symbol: '$', label: 'US Dollar' },
        { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
        { code: 'EUR', symbol: '€', label: 'Euro' },
        { code: 'GBP', symbol: '£', label: 'British Pound' },
    ];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className="relative inline-block" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 rounded-xl border-2 border-slate-100 shadow-sm transition-all focus:ring-2 focus:ring-primary/20 outline-none"
            >
                <Globe className={`w-4 h-4 text-primary transition-transform ${isOpen ? 'rotate-12' : ''}`} />
                <span className="text-xs font-black text-slate-700 tracking-tight">{currency}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute left-0 lg:left-auto lg:right-0 top-full mt-2 w-48 bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-1.5 space-y-0.5">
                        <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Currency</div>
                        {currencies.map((curr) => (
                            <button
                                key={curr.code}
                                onClick={() => {
                                    setCurrency(curr.code as any);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${currency === curr.code
                                    ? 'bg-[#4f6bff] text-white font-bold'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm ${currency === curr.code ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-500'}`}>
                                        {curr.symbol}
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider">{curr.code}</span>
                                </div>
                                {currency === curr.code && (
                                    <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
