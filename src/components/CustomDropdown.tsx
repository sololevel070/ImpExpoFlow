import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface Option {
    label: string;
    value: string;
    description?: string;
}

interface CustomDropdownProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    label?: string;
    className?: string;
    dropdownWidth?: string;
    rounded?: string;
    buttonClass?: string;
}

export default function CustomDropdown({
    options,
    value,
    onChange,
    label,
    className = '',
    dropdownWidth = 'w-64',
    rounded = 'rounded-xl',
    buttonClass = ''
}: CustomDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value) || options[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            {label && <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">{label}</label>}

            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between px-4 py-2.5 bg-white border border-slate-100 ${rounded} hover:bg-slate-50 hover:border-slate-200 transition-all shadow-sm focus:ring-4 focus:ring-primary/5 outline-none ${buttonClass}`}
            >
                <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-600 truncate mr-2">{selectedOption.label}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className={`absolute left-0 lg:left-auto lg:right-0 mt-2 ${dropdownWidth} bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200`}>
                    <div className="p-1.5 space-y-0.5">
                        {options.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${value === option.value
                                    ? 'bg-[#4f6bff] text-white font-bold'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                    }`}
                            >
                                <div className="flex flex-col items-start text-left">
                                    <span className="text-[10px] uppercase tracking-widest font-black">{option.label}</span>
                                    {option.description && <span className={`text-[9px] lowercase italic ${value === option.value ? 'text-white/70' : 'text-slate-500'}`}>{option.description}</span>}
                                </div>
                                {value === option.value && <Check className="w-4 h-4 text-white" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
