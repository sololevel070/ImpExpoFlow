import { useState, useEffect } from 'react';
import { Calculator, TrendingUp, DollarSign, Package, Truck, ShieldCheck } from 'lucide-react';
import { calculateLandedCost, calculateProfitMargin } from '../lib/calculations';
import { useCurrency } from '../lib/currencyStore';
import CurrencySwitcher from '../components/CurrencySwitcher';
import CustomDropdown from '../components/CustomDropdown';


interface CalculatorInputs {
    productCost: number | string;
    freight: number | string;
    insurance: number | string;
    dutiesPercent: number | string;
    otherFees: number | string;
    sellPrice: number | string;
    incoterm: string;
}

export default function CostCalculator() {
    const { currency, symbol, rate } = useCurrency();

    const [inputs, setInputs] = useState<CalculatorInputs>({
        productCost: 10000,
        freight: 1200,
        insurance: 150,
        dutiesPercent: 10,
        otherFees: 50,
        sellPrice: 15000,
        incoterm: 'CIF',
    });

    const [results, setResults] = useState<any>(null);

    useEffect(() => {
        const res = calculateLandedCost(
            Number(inputs.productCost) || 0,
            Number(inputs.freight) || 0,
            Number(inputs.insurance) || 0,
            Number(inputs.dutiesPercent) || 0,
            Number(inputs.otherFees) || 0
        );
        const margin = calculateProfitMargin(Number(inputs.sellPrice) || 0, res.landedCost);
        setResults({ ...res, margin });
    }, [inputs]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'incoterm') {
            setInputs(prev => ({ ...prev, [name]: value }));
            return;
        }

        // Allow empty string or numbers
        if (value === "" || !isNaN(Number(value))) {
            setInputs(prev => ({ ...prev, [name]: value }));
        }
    };

    const fmt = (val: number) => `${symbol}${(val * rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
            <div className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2 md:gap-3">
                        <Calculator className="w-6 h-6 md:w-8 md:h-8 text-sky-500" />
                        Commercial Brain
                    </h1>
                    <p className="text-slate-500 mt-1 uppercase text-[8px] md:text-[10px] font-bold tracking-widest leading-tight">Global Trade Financial Intelligence</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full sm:w-auto">
                    <CurrencySwitcher />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Inputs Column */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                            Parameter Configuration
                        </h3>

                        <div className="space-y-4">
                            <CustomDropdown
                                label="Incoterm"
                                value={inputs.incoterm}
                                onChange={(val) => setInputs(prev => ({ ...prev, incoterm: val }))}
                                options={[
                                    { label: 'EXW', value: 'EXW', description: 'Ex Works' },
                                    { label: 'FOB', value: 'FOB', description: 'Free on Board' },
                                    { label: 'CIF', value: 'CIF', description: 'Cost, Insurance, Freight' },
                                ]}
                                dropdownWidth="w-full"
                            />

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Product Base Cost ({currency})</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">{symbol}</span>
                                    <input
                                        type="number"
                                        name="productCost"
                                        value={inputs.productCost ?? ""}
                                        onChange={handleInputChange}
                                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none font-semibold"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Freight</label>
                                    <input
                                        type="number"
                                        name="freight"
                                        value={inputs.freight ?? ""}
                                        onChange={handleInputChange}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Insurance</label>
                                    <input
                                        type="number"
                                        name="insurance"
                                        value={inputs.insurance ?? ""}
                                        onChange={handleInputChange}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Duties & Taxes (%)</label>
                                <input
                                    type="number"
                                    name="dutiesPercent"
                                    value={inputs.dutiesPercent ?? ""}
                                    onChange={handleInputChange}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Unit Selling Price ({currency})</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-500 text-sm font-bold">{symbol}</span>
                                    <input
                                        type="number"
                                        name="sellPrice"
                                        value={inputs.sellPrice ?? ""}
                                        onChange={handleInputChange}
                                        className="w-full pl-8 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none font-bold text-sky-900"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Primary Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                <DollarSign className="w-16 h-16 text-slate-900" />
                            </div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Landed Cost ({currency})</p>
                            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-1">
                                {fmt(results?.landedCost)}
                            </h2>
                            <div className="mt-4 flex items-center gap-3">
                                <div className="bg-slate-100 px-2 py-1 rounded text-[10px] font-bold text-slate-600 uppercase">{currency}</div>
                                <div className="text-[10px] text-slate-400 font-medium italic">Rate: {rate}x</div>
                            </div>
                        </div>

                        <div className={`p-6 rounded-2xl border shadow-sm relative overflow-hidden group transition-colors ${results?.margin > 20 ? 'bg-emerald-50 border-emerald-100' : results?.margin > 5 ? 'bg-amber-50 border-amber-100' : 'bg-rose-50 border-rose-100'}`}>
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                <TrendingUp className="w-16 h-16 text-slate-900" />
                            </div>
                            <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${results?.margin > 20 ? 'text-emerald-600' : results?.margin > 5 ? 'text-amber-600' : 'text-rose-600'}`}>Est. Profit Margin</p>
                            <h2 className={`text-3xl sm:text-4xl font-black ${results?.margin > 20 ? 'text-emerald-700' : results?.margin > 5 ? 'text-amber-700' : 'text-rose-700'}`}>
                                {results?.margin.toFixed(2)}%
                            </h2>
                            <div className="mt-4 flex items-center gap-2">
                                <span className="text-xs font-semibold text-slate-600 uppercase tracking-tighter">Net Profit:</span>
                                <span className="text-sm sm:text-base font-black text-slate-900">{fmt((Number(inputs.sellPrice) || 0) - (results?.landedCost || 0))}</span>
                            </div>
                        </div>
                    </div>

                    {/* Breakdown Chart-like UI */}
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-900 mb-8 flex items-center gap-2">
                            Cost Component Breakdown
                        </h3>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-500 uppercase flex items-center gap-2">
                                        <Package className="w-3.5 h-3.5" />
                                        Ex-Works Product Value
                                    </span>
                                    <span className="text-slate-900">{fmt(Number(inputs.productCost) || 0)}</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div className="bg-sky-500 h-full" style={{ width: `${(Number(inputs.productCost) / (results?.landedCost || 1)) * 100}%` }}></div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-500 uppercase flex items-center gap-2">
                                        <Truck className="w-3.5 h-3.5" />
                                        Logistics & Insurance
                                    </span>
                                    <span className="text-slate-900">{fmt((Number(inputs.freight) || 0) + (Number(inputs.insurance) || 0))}</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div className="bg-slate-900 h-full" style={{ width: `${((Number(inputs.freight) + Number(inputs.insurance)) / (results?.landedCost || 1)) * 100}%` }}></div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-bold">
                                    <span className="text-slate-500 uppercase flex items-center gap-2">
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                        Duties & Clearing
                                    </span>
                                    <span className="text-slate-900">{fmt(results?.dutyAmount)}</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div className="bg-amber-400 h-full" style={{ width: `${(results?.dutyAmount / results?.landedCost) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-10 p-4 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                            <span className="font-bold text-slate-700 mr-1">Note:</span>
                            This calculation uses the <span className="font-bold text-sky-600">{inputs.incoterm}</span> standard.
                            CIF calculations include insurance and freight in the taxable base for duties. EXW base value excludes all transport handling.
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
}
