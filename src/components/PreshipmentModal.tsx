import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { X, FileText, Trash2, Download, Save, Upload, ChevronDown, ChevronRight } from 'lucide-react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../lib/AuthProvider';
import { useCurrency } from '../lib/currencyStore';
import CustomDropdown from './CustomDropdown';
import { generatePreshipmentPDF } from '../lib/generatePreshipmentPDF';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editInvoice?: any;
}

interface LineItem {
    description: string;
    hsnCode: string;
    qty: number | string;
    uom: string;
    rate: number | string;
    igstPercent: number | string;
}

interface PreshipmentForm {
    lead_id: string;
    gstin: string;
    exporterName: string;
    exporterCompany: string;
    exporterAddress: string;
    exporterContact: string;
    conversionRate: number | string;
    invoiceNo: string;
    invoiceDate: string;
    poNumber: string;
    iecNo: string;
    rcmcNumber: string;
    importerName: string;
    importerCompany: string;
    importerAddress: string;
    importerCountry: string;
    importerContact: string;
    notifyParty: string;
    countryOfOrigin: string;
    countryOfDestination: string;
    preCarriageBy: string;
    placeOfReceipt: string;
    vesselFlight: string;
    portOfLoading: string;
    portOfDischarge: string;
    finalDestination: string;
    paymentTerms: string;
    shippingCondition: string;
    dateOfShipment: string;
    marksAndNos: string;
    grossWeight: string;
    netWeight: string;
    rodtep: boolean;
    dutyDrawback: boolean;
    tmaScheme: boolean;
    epcgLicence: string;
    lutApplicable: boolean;
}

const defaultItem: LineItem = { description: '', hsnCode: '', qty: 0, uom: 'Cubic Foot', rate: 0, igstPercent: 18 };



const labelCls = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-0.5";
const inputCls = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all";
const sectionClass = "border border-slate-200 rounded-xl";
const sectionHeaderClass = "flex items-center justify-between px-4 py-2.5 bg-slate-50/80 cursor-pointer hover:bg-slate-100 transition-colors select-none";
const sectionTitleClass = "text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2";

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className={sectionClass}>
            <div className={sectionHeaderClass} onClick={() => setOpen(!open)}>
                <span className={sectionTitleClass}>{title}</span>
                {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
            </div>
            {open && <div className="p-4 space-y-3 bg-white">{children}</div>}
        </div>
    );
}

export default function PreshipmentModal({ isOpen, onClose, onSuccess, editInvoice }: ModalProps) {
    const { user } = useAuth();
    const { currency } = useCurrency();
    const [loading, setLoading] = useState(false);
    const [leads, setLeads] = useState<any[]>([]);
    const [logo, setLogo] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [form, setForm] = useState<PreshipmentForm>({
        lead_id: '',
        gstin: '',
        exporterName: '',
        exporterCompany: '',
        exporterAddress: '',
        exporterContact: '',
        conversionRate: 87.83,
        invoiceNo: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        poNumber: '',
        iecNo: '',
        rcmcNumber: '',
        importerName: '',
        importerCompany: '',
        importerAddress: '',
        importerCountry: '',
        importerContact: '',
        notifyParty: 'SAME AS IMPORTER',
        countryOfOrigin: 'INDIA',
        countryOfDestination: '',
        preCarriageBy: 'By Road',
        placeOfReceipt: '',
        vesselFlight: 'NA',
        portOfLoading: '',
        portOfDischarge: '',
        finalDestination: '',
        paymentTerms: '',
        shippingCondition: '',
        dateOfShipment: '',
        marksAndNos: '',
        grossWeight: '',
        netWeight: '',
        rodtep: true,
        dutyDrawback: false,
        tmaScheme: false,
        epcgLicence: '',
        lutApplicable: true,
    });

    const [items, setItems] = useState<LineItem[]>([{ ...defaultItem }]);

    useEffect(() => {
        if (isOpen) {
            fetchLeads();
            if (editInvoice) {
                const data = editInvoice.invoice_data || {};
                setForm({
                    ...form,
                    lead_id: editInvoice.lead_id || '',
                    invoiceNo: editInvoice.invoice_no || '',
                    invoiceDate: editInvoice.invoice_date || new Date().toISOString().split('T')[0],
                    ...data
                });
                if (data.items) setItems(data.items);
                if (data.logo) setLogo(data.logo);
            } else {
                setForm({
                    ...form,
                    invoiceNo: `EXP-${Math.floor(Math.random() * 9000) + 1000}`,
                });
                setItems([{ ...defaultItem }]);
                setLogo(null);
            }
        }
    }, [isOpen, editInvoice]);

    async function fetchLeads() {
        const { data } = await insforge.database.from('leads').select('id, company, name');
        if (data) setLeads(data);
    }

    const updateForm = (field: keyof PreshipmentForm, value: any) => setForm(prev => ({ ...prev, [field]: value }));
    const updateItem = (i: number, field: keyof LineItem, value: any) => {
        const next = [...items];
        next[i] = { ...next[i], [field]: value };
        setItems(next);
    };
    const addItem = () => setItems([...items, { ...defaultItem }]);
    const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

    const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvt) => {
                setLogo(loadEvt.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const computedItems = items.map(item => {
        const base = (Number(item.qty) || 0) * (Number(item.rate) || 0);
        const igst = base * ((Number(item.igstPercent) || 0) / 100);
        return {
            ...item,
            amountBeforeTax: base,
            igstAmount: igst,
            amountAfterTax: base + igst
        };
    });

    const subtotal = computedItems.reduce((acc, i) => acc + i.amountBeforeTax, 0);
    const totalIgst = computedItems.reduce((acc, i) => acc + i.igstAmount, 0);
    const grandTotal = subtotal + totalIgst;

    const generatePDF = () => {
        generatePreshipmentPDF({
            invoice_no: form.invoiceNo,
            invoice_date: form.invoiceDate,
            invoice_data: { ...form, items, logo }
        });
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const payload = {
                lead_id: form.lead_id || null,
                invoice_no: form.invoiceNo,
                invoice_date: form.invoiceDate,
                total_amount: grandTotal,
                invoice_data: { ...form, items, logo }
            };

            if (editInvoice) {
                const { error } = await insforge.database.from('preshipment_invoices').update(payload).eq('id', editInvoice.id);
                if (error) throw error;
            } else {
                const { error } = await insforge.database.from('preshipment_invoices').insert([{ ...payload, user_id: user?.id }]);
                if (error) throw error;
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            alert(err?.message || err?.error_description || 'An unknown error occurred during save.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const f = (label: string, field: keyof PreshipmentForm, type = 'text', placeholder = '') => (
        <div>
            <label className={labelCls}>{label}</label>
            <input
                type={type}
                className={inputCls}
                value={(form as any)[field] ?? ''}
                onChange={e => {
                    const val = e.target.value;
                    if (type === 'number') {
                        if (val === "" || !isNaN(Number(val))) {
                            updateForm(field, val);
                        }
                    } else {
                        updateForm(field, val);
                    }
                }}
                placeholder={placeholder}
            />
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col animate-in fade-in zoom-in duration-200 mx-4">
                <div className="flex-none p-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-sky-50/30 rounded-t-2xl">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-sky-500" />
                            {editInvoice ? 'Edit Preshipment Invoice' : 'New Preshipment Invoice'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">Generate compliant export documentation cum packing list.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors"><X className="w-5 h-5 text-slate-500" /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar text-left">
                    <Section title="Basic & Exporter Information">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="md:col-span-1">
                                <label className={labelCls}>Company Logo</label>
                                <div onClick={() => fileInputRef.current?.click()} className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-sky-300 hover:bg-sky-50 transition-all overflow-hidden relative group">
                                    {logo ? <img src={logo} className="w-full h-full object-contain p-2" /> : <Upload className="w-6 h-6 text-slate-400" />}
                                    <input type="file" ref={fileInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
                                </div>
                            </div>
                            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                                {f('GSTIN', 'gstin', 'text', 'ABCD1234567890')}
                                {f('Exporter Name', 'exporterName')}
                                {f('Company Name', 'exporterCompany')}
                                {f('Contact Info', 'exporterContact')}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className={labelCls}>Exporter Address</label>
                                <textarea rows={2} className={inputCls + " resize-none"} value={form.exporterAddress} onChange={e => updateForm('exporterAddress', e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                {f('Conv. Rate (₹/1 USD)', 'conversionRate', 'number')}
                                <div>
                                    <CustomDropdown
                                        label="Connect Lead"
                                        value={form.lead_id}
                                        onChange={(val) => updateForm('lead_id', val)}
                                        options={[
                                            { label: 'Select client...', value: '' },
                                            ...leads.map(l => ({ label: l.company, value: l.id, description: l.name }))
                                        ]}
                                        dropdownWidth="w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </Section>

                    <Section title="Invoice & Documents">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {f('Invoice No.', 'invoiceNo')}
                            {f('Invoice Date', 'invoiceDate', 'date')}
                            {f('PO Number', 'poNumber')}
                            {f('IEC No.', 'iecNo')}
                            {f('RCMC Number', 'rcmcNumber')}
                            {f('Date of Shipment', 'dateOfShipment', 'date')}
                        </div>
                    </Section>

                    <Section title="Importer & Shipping">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                {f('Importer Name', 'importerName')}
                                {f('Importer Company', 'importerCompany')}
                                <div>
                                    <label className={labelCls}>Importer Address</label>
                                    <textarea rows={2} className={inputCls + " resize-none"} value={form.importerAddress} onChange={e => updateForm('importerAddress', e.target.value)} />
                                </div>
                                {f('Importer Country', 'importerCountry')}
                            </div>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    {f('Notify Party', 'notifyParty')}
                                    {f('Country of Destination', 'countryOfDestination')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {f('Place of Receipt', 'placeOfReceipt')}
                                    {f('Port of Loading', 'portOfLoading')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {f('Port of Discharge', 'portOfDischarge')}
                                    {f('Final Destination', 'finalDestination')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <CustomDropdown
                                            label="Pre-Carriage By"
                                            value={form.preCarriageBy}
                                            onChange={(val) => updateForm('preCarriageBy', val)}
                                            options={[
                                                { label: 'By Road', value: 'By Road' },
                                                { label: 'By Rail', value: 'By Rail' },
                                                { label: 'By Air', value: 'By Air' },
                                                { label: 'By Sea', value: 'By Sea' },
                                            ]}
                                            dropdownWidth="w-full"
                                        />
                                    </div>
                                    {f('Vessel/Flight No.', 'vesselFlight')}
                                </div>
                            </div>
                        </div>
                    </Section>

                    <Section title="Line Items">
                        <div className="space-y-3">
                            {computedItems.map((item, i) => (
                                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-[10px] font-bold text-slate-400">ITEM #{i + 1}</span>
                                        {items.length > 1 && <button onClick={() => removeItem(i)} className="text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                                        <input className={inputCls} value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} placeholder="Description" />
                                        <input className={inputCls} value={item.hsnCode} onChange={e => updateItem(i, 'hsnCode', e.target.value)} placeholder="HSN Code" />
                                        <div>
                                            <CustomDropdown
                                                value={item.uom}
                                                onChange={(val) => updateItem(i, 'uom', val)}
                                                options={[
                                                    { label: 'Cubic Foot', value: 'Cubic Foot' },
                                                    { label: 'Sq Ft', value: 'Sq Ft' },
                                                    { label: 'Pcs', value: 'Pcs' },
                                                    { label: 'Kg', value: 'Kg' },
                                                    { label: 'MT', value: 'MT' },
                                                    { label: 'CBM', value: 'CBM' },
                                                ]}
                                                dropdownWidth="w-full"
                                                buttonClass="py-2"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        <input
                                            type="number"
                                            className={inputCls}
                                            value={item.qty ?? ''}
                                            onChange={e => {
                                                const val = e.target.value;
                                                if (val === "" || !isNaN(Number(val))) {
                                                    updateItem(i, 'qty', val);
                                                }
                                            }}
                                            placeholder="Qty"
                                        />
                                        <input
                                            type="number"
                                            className={inputCls}
                                            value={item.rate ?? ''}
                                            onChange={e => {
                                                const val = e.target.value;
                                                if (val === "" || !isNaN(Number(val))) {
                                                    updateItem(i, 'rate', val);
                                                }
                                            }}
                                            placeholder={`Rate (${currency})`}
                                        />
                                        <input
                                            type="number"
                                            className={inputCls}
                                            value={item.igstPercent ?? ''}
                                            onChange={e => {
                                                const val = e.target.value;
                                                if (val === "" || !isNaN(Number(val))) {
                                                    updateItem(i, 'igstPercent', val);
                                                }
                                            }}
                                            placeholder="IGST %"
                                        />
                                        <div className="bg-white px-3 py-2 border rounded-lg text-sm font-bold text-sky-700 flex items-center">₹{item.amountAfterTax.toFixed(2)}</div>
                                    </div>
                                </div>
                            ))}
                            <button onClick={addItem} className="w-full py-2 border-2 border-dashed rounded-xl text-xs font-bold text-slate-400 hover:text-sky-500 transition-all">+ Add Item</button>
                        </div>
                    </Section>

                    <Section title="Packing & Declarations" defaultOpen={false}>
                        <div className="grid grid-cols-2 gap-3">
                            {f('Marks & Nos', 'marksAndNos')}
                            {f('Total Gross Wt', 'grossWeight')}
                            {f('Net Weight', 'netWeight')}
                            {f('EPCG Licence', 'epcgLicence')}
                        </div>
                        <div className="flex flex-wrap gap-4 pt-2">
                            {(['rodtep', 'dutyDrawback', 'tmaScheme', 'lutApplicable'] as const).map(key => (
                                <label key={key} className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={(form as any)[key]} onChange={e => updateForm(key, e.target.checked)} className="w-4 h-4 text-sky-500" />
                                    <span className="text-xs font-medium uppercase text-slate-600">{key.replace(/([A-Z])/g, ' $1')}</span>
                                </label>
                            ))}
                        </div>
                    </Section>
                </div>

                <div className="flex-none p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-2 sm:gap-3 rounded-b-2xl">
                    <button onClick={onClose} className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all">Cancel</button>
                    <div className="flex-1" />
                    <button onClick={generatePDF} className="px-5 py-2.5 bg-slate-800 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-slate-800/10"><Download className="w-4 h-4" /> PDF</button>
                    <button disabled={loading} onClick={handleSave} className="px-5 py-2.5 bg-sky-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/10 disabled:opacity-50">
                        <Save className="w-4 h-4" /> {loading ? 'Saving...' : editInvoice ? 'Save Changes' : 'Save Invoice'}
                    </button>
                </div>
            </div>
        </div>
    );
}
