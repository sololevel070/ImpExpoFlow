import { useState, useEffect } from 'react';
import { X, FileText, Plus, Trash2, Download, Save, ChevronDown, ChevronRight } from 'lucide-react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../lib/AuthProvider';
import { generateQuotePDF, type QuoteFormData, type QuoteLineItem } from '../lib/generateQuotePDF';
import CustomDropdown from './CustomDropdown';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editQuote?: any;
}

const labelClass = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-0.5";
const inputClass = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all";
const sectionClass = "border border-slate-200 rounded-xl";
const sectionHeaderClass = "flex items-center justify-between px-4 py-2.5 bg-slate-50/80 cursor-pointer hover:bg-slate-100 transition-colors select-none";
const sectionTitleClass = "text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2";

const emptyLineItem: QuoteLineItem = { category: '', description: '', hsCode: '', weight: '', quantity: '', rate: 0, totalAmt: 0 };

function getDefaultFormData(): QuoteFormData {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return {
        quote_number: `QT-${Math.floor(Math.random() * 9000) + 1000}`,
        lead_id: '', status: 'Draft', valid_until: d.toISOString().split('T')[0], total_amount: 0,
        exporterName: '', exporterAddress: '',
        invoiceDate: new Date().toISOString().split('T')[0], invoiceNumber: '', iecNumber: '',
        billOfLading: '', shippingBillNumber: '', portOfLoading: '',
        importerName: '', importerAddress: '',
        portOfDischarge: '', finalDestination: '', modeOfShipment: 'Sea',
        paymentTerm: '', deliveryTerm: 'FOB', fclLcl: 'FCL',
        consigneeName: '', consigneeAddress: '',
        currencyOfSale: 'USD', totalPackages: '', totalGrossWeight: '',
        notifyPartyName: '', notifyPartyAddress: '',
        lineItems: [{ ...emptyLineItem }],
        insurancePolicyNo: '', certificateOfOriginNo: '',
        transhipment: 'Allowed', partialShipment: 'Allowed', deliveryOnOriginPort: '',
        packagingCost: 0, freightCost: 0, otherTransportCosts: 0,
        handlingClearance: 0, insuranceCost: 0, assists: 0, dutiesAndTaxes: 0,
        bankName: '', beneficiary: '', bankSwiftCode: '', bankAccountNo: '',
        companyName: '',
    };
}

// ─── Stable components defined at MODULE level ───
// These never change identity across re-renders, preventing focus loss.

function FormField({ label, field, type = 'text', placeholder = '', value, onChange }: {
    label: string; field: string; type?: string; placeholder?: string;
    value: any; onChange: (field: string, value: any) => void;
}) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <input
                type={type}
                placeholder={placeholder}
                value={value ?? ''}
                onChange={e => {
                    const val = e.target.value;
                    if (type === 'number') {
                        if (val === "" || !isNaN(Number(val))) {
                            onChange(field, val);
                        }
                    } else {
                        onChange(field, val);
                    }
                }}
                className={inputClass}
            />
        </div>
    );
}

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

// ─── Main Component ───

export default function QuoteModal({ isOpen, onClose, onSuccess, editQuote }: ModalProps) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [leads, setLeads] = useState<any[]>([]);
    const [formData, setFormData] = useState<QuoteFormData>(getDefaultFormData());

    useEffect(() => {
        if (isOpen) {
            fetchLeads();
            if (editQuote) {
                const extended = editQuote.quote_data || {};
                setFormData({
                    ...getDefaultFormData(),
                    quote_number: editQuote.quote_number || '',
                    lead_id: editQuote.lead_id || '',
                    status: editQuote.status || 'Draft',
                    valid_until: editQuote.valid_until || '',
                    total_amount: editQuote.total_amount || 0,
                    ...extended,
                });
            } else {
                setFormData(getDefaultFormData());
            }
        }
    }, [isOpen, editQuote]);

    async function fetchLeads() {
        const { data } = await insforge.database.from('leads').select('id, company, name');
        if (data) setLeads(data);
    }

    if (!isOpen) return null;
    const isEditing = !!editQuote;

    const set = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));

    const updateLineItem = (index: number, field: keyof QuoteLineItem, value: any) => {
        setFormData(prev => {
            const items = [...prev.lineItems];
            items[index] = { ...items[index], [field]: value };
            if (field === 'rate' || field === 'quantity') {
                const qty = parseFloat(String(items[index].quantity)) || 0;
                const rate = parseFloat(String(items[index].rate)) || 0;
                items[index].totalAmt = qty * rate;
            }
            return { ...prev, lineItems: items };
        });
    };

    const addLineItem = () => setFormData(prev => ({ ...prev, lineItems: [...prev.lineItems, { ...emptyLineItem }] }));
    const removeLineItem = (i: number) => setFormData(prev => ({ ...prev, lineItems: prev.lineItems.filter((_, idx) => idx !== i) }));

    const calcTotal = () => {
        const itemsTotal = formData.lineItems.reduce((s, i) => s + (i.totalAmt || 0), 0);
        return itemsTotal + (Number(formData.packagingCost) || 0) + (Number(formData.freightCost) || 0)
            + (Number(formData.otherTransportCosts) || 0) + (Number(formData.handlingClearance) || 0)
            + (Number(formData.insuranceCost) || 0) + (Number(formData.assists) || 0) + (Number(formData.dutiesAndTaxes) || 0);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const total = calcTotal();
            const { quote_number, lead_id, status, valid_until, total_amount, ...rest } = formData;
            const payload = {
                quote_number, lead_id: lead_id || null, status, valid_until,
                total_amount: total,
                quote_data: rest,
            };
            if (isEditing) {
                const { error } = await insforge.database.from('quotes').update(payload).eq('id', editQuote.id);
                if (error) throw error;
            } else {
                const { error } = await insforge.database.from('quotes').insert([{ ...payload, user_id: user?.id }]);
                if (error) throw error;
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = () => {
        const data = { ...formData, total_amount: calcTotal() };
        const pdf = generateQuotePDF(data);
        pdf.save(`Commercial_Invoice_${formData.quote_number}.pdf`);
    };

    // Shorthand: plain function call, NOT a JSX component — no remount on re-render
    const f = (label: string, field: string, type = 'text', placeholder = '') =>
        <FormField label={label} field={field} type={type} placeholder={placeholder} value={(formData as any)[field]} onChange={set} />;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col animate-in fade-in zoom-in duration-200 mx-4">
                {/* Header */}
                <div className="flex-none p-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-sky-50/30 rounded-t-2xl">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-sky-500" />
                            {isEditing ? 'Edit Commercial Quote' : 'New Commercial Quote'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">Fill in the details to generate a professional commercial invoice PDF.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar text-left">

                    {/* Quote Reference */}
                    <Section title="Quote Reference" defaultOpen={true}>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            {f('Quote Number', 'quote_number', 'text', 'QT-XXXX')}
                            <div>
                                <CustomDropdown
                                    label="Client (Lead)"
                                    value={formData.lead_id}
                                    onChange={(val) => set('lead_id', val)}
                                    options={[
                                        { label: 'Select client...', value: '' },
                                        ...leads.map(lead => ({
                                            label: lead.company,
                                            value: lead.id,
                                            description: lead.name
                                        }))
                                    ]}
                                    dropdownWidth="w-full"
                                />
                            </div>
                            {f('Valid Until', 'valid_until', 'date')}
                            {isEditing && (
                                <div>
                                    <CustomDropdown
                                        label="Status"
                                        value={formData.status}
                                        onChange={(val) => set('status', val)}
                                        options={[
                                            { label: 'Draft', value: 'Draft' },
                                            { label: 'Sent', value: 'Sent' },
                                            { label: 'Accepted', value: 'Accepted' },
                                            { label: 'Rejected', value: 'Rejected' },
                                        ]}
                                        dropdownWidth="w-full"
                                    />
                                </div>
                            )}
                        </div>
                    </Section>

                    {/* Exporter & Invoice Details */}
                    <Section title="Exporter & Invoice Details">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                {f('Exporter / Consignor Name', 'exporterName', 'text', 'Company Name')}
                                <div>
                                    <label className={labelClass}>Exporter Address</label>
                                    <textarea rows={2} value={formData.exporterAddress} onChange={e => set('exporterAddress', e.target.value)} className={inputClass + " resize-none"} placeholder="Full address..." />
                                </div>
                                {f('Company Name (for stamp)', 'companyName', 'text', 'ATLANTICO INTERNATIONAL')}
                            </div>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    {f('Invoice Date', 'invoiceDate', 'date')}
                                    {f('Invoice Number', 'invoiceNumber', 'text', 'INV-XXXX')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {f('IEC Number', 'iecNumber', 'text', 'XXXXX')}
                                    {f('Bill of Lading', 'billOfLading')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {f('Shipping Bill Number', 'shippingBillNumber')}
                                    {f('Port of Loading', 'portOfLoading', 'text', 'e.g. Nhava Sheva')}
                                </div>
                            </div>
                        </div>
                    </Section>

                    {/* Importer & Shipping */}
                    <Section title="Importer & Shipping Details">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                {f('Importer Name (Who makes payment)', 'importerName')}
                                <div>
                                    <label className={labelClass}>Importer Address</label>
                                    <textarea rows={2} value={formData.importerAddress} onChange={e => set('importerAddress', e.target.value)} className={inputClass + " resize-none"} placeholder="Full address..." />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    {f('Port of Discharge', 'portOfDischarge')}
                                    {f('Final Destination', 'finalDestination')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <CustomDropdown
                                            label="Mode of Shipment"
                                            value={formData.modeOfShipment}
                                            onChange={(val) => set('modeOfShipment', val)}
                                            options={[
                                                { label: 'Sea', value: 'Sea' },
                                                { label: 'Air', value: 'Air' },
                                                { label: 'Road', value: 'Road' },
                                                { label: 'Rail', value: 'Rail' },
                                                { label: 'Multimodal', value: 'Multimodal' },
                                            ]}
                                            dropdownWidth="w-full"
                                        />
                                    </div>
                                    {f('Payment Term', 'paymentTerm', 'text', 'e.g. TT Advance')}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <CustomDropdown
                                            label="Delivery Term (Incoterm)"
                                            value={formData.deliveryTerm}
                                            onChange={(val) => set('deliveryTerm', val)}
                                            options={['EXW', 'FOB', 'FCA', 'CFR', 'CIF', 'CIP', 'DAP', 'DPU', 'DDP'].map(t => ({ label: t, value: t }))}
                                            dropdownWidth="w-full"
                                        />
                                    </div>
                                    <div>
                                        <CustomDropdown
                                            label="FCL / LCL"
                                            value={formData.fclLcl}
                                            onChange={(val) => set('fclLcl', val)}
                                            options={[
                                                { label: 'FCL', value: 'FCL' },
                                                { label: 'LCL', value: 'LCL' },
                                            ]}
                                            dropdownWidth="w-full"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Section>

                    {/* Consignee & Notify */}
                    <Section title="Consignee & Notify Party" defaultOpen={false}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                {f('Consignee Name (Material Receiver)', 'consigneeName')}
                                <div>
                                    <label className={labelClass}>Consignee Address</label>
                                    <textarea rows={2} value={formData.consigneeAddress} onChange={e => set('consigneeAddress', e.target.value)} className={inputClass + " resize-none"} />
                                </div>
                            </div>
                            <div className="space-y-3">
                                {f('Notify Party Name', 'notifyPartyName')}
                                <div>
                                    <label className={labelClass}>Notify Party Address</label>
                                    <textarea rows={2} value={formData.notifyPartyAddress} onChange={e => set('notifyPartyAddress', e.target.value)} className={inputClass + " resize-none"} />
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                            {f('Currency of Sale', 'currencyOfSale', 'text', 'USD')}
                            {f('Total Number of Packages', 'totalPackages')}
                            {f('Total Gross Weight (KG)', 'totalGrossWeight')}
                        </div>
                    </Section>

                    {/* Line Items */}
                    <Section title="Product Line Items" defaultOpen={true}>
                        <div className="space-y-3">
                            {formData.lineItems.map((item, i) => (
                                <div key={i} className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 space-y-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">Item #{i + 1}</span>
                                        {formData.lineItems.length > 1 && (
                                            <button type="button" onClick={() => removeLineItem(i)} className="p-1 hover:bg-rose-50 rounded text-rose-400 hover:text-rose-600 transition-colors">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                        <div>
                                            <label className={labelClass}>Category</label>
                                            <input value={item.category} onChange={e => updateLineItem(i, 'category', e.target.value)} className={inputClass} placeholder="Product category" />
                                        </div>
                                        <div className="col-span-2 md:col-span-1">
                                            <label className={labelClass}>Description (DGFT)</label>
                                            <input value={item.description} onChange={e => updateLineItem(i, 'description', e.target.value)} className={inputClass} placeholder="Commodity description" />
                                        </div>
                                        <div>
                                            <label className={labelClass}>HS Code</label>
                                            <input value={item.hsCode} onChange={e => updateLineItem(i, 'hsCode', e.target.value)} className={inputClass} placeholder="XXXXXXXX" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                        <div>
                                            <label className={labelClass}>Weight</label>
                                            <input value={item.weight} onChange={e => updateLineItem(i, 'weight', e.target.value)} className={inputClass} placeholder="e.g. 500 KG" />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Qty + Unit</label>
                                            <input value={item.quantity} onChange={e => updateLineItem(i, 'quantity', e.target.value)} className={inputClass} placeholder="e.g. 100 PCS" />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Rate (USD/Unit)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={item.rate ?? ''}
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    if (val === "" || !isNaN(Number(val))) {
                                                        updateLineItem(i, 'rate', val);
                                                    }
                                                }}
                                                className={inputClass}
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Total (USD)</label>
                                            <input readOnly value={item.totalAmt.toFixed(2)} className={inputClass + " bg-slate-100 font-bold text-sky-700 cursor-default"} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button type="button" onClick={addLineItem} className="w-full py-2 border-2 border-dashed border-slate-200 rounded-xl text-xs font-bold text-slate-400 hover:border-sky-400 hover:text-sky-500 transition-all flex items-center justify-center gap-1.5">
                                <Plus className="w-3.5 h-3.5" /> Add Another Item
                            </button>
                        </div>
                    </Section>

                    {/* Additional Costs */}
                    <Section title="Additional Costs & Charges" defaultOpen={false}>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {f('Packaging Cost', 'packagingCost', 'number')}
                            {f('Freight Cost', 'freightCost', 'number')}
                            {f('Other Transport Costs', 'otherTransportCosts', 'number')}
                            {f('Handling / Clearance', 'handlingClearance', 'number')}
                            {f('Insurance Cost', 'insuranceCost', 'number')}
                            {f('Assists', 'assists', 'number')}
                            {f('Duties and Taxes', 'dutiesAndTaxes', 'number')}
                        </div>
                    </Section>

                    {/* Shipping Notes */}
                    <Section title="Shipping & Documentation" defaultOpen={false}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <CustomDropdown
                                    label="Transhipment"
                                    value={formData.transhipment}
                                    onChange={(val) => set('transhipment', val)}
                                    options={[
                                        { label: 'Allowed', value: 'Allowed' },
                                        { label: 'Not Allowed', value: 'Not Allowed' },
                                    ]}
                                    dropdownWidth="w-full"
                                />
                            </div>
                            <div>
                                <CustomDropdown
                                    label="Partial Shipment"
                                    value={formData.partialShipment}
                                    onChange={(val) => set('partialShipment', val)}
                                    options={[
                                        { label: 'Allowed', value: 'Allowed' },
                                        { label: 'Not Allowed', value: 'Not Allowed' },
                                    ]}
                                    dropdownWidth="w-full"
                                />
                            </div>
                            {f('Delivery on Origin Port', 'deliveryOnOriginPort')}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                            {f('Insurance Policy No.', 'insurancePolicyNo')}
                            {f('Certificate of Origin No.', 'certificateOfOriginNo')}
                        </div>
                    </Section>

                    {/* Bank Details */}
                    <Section title="Bank Details" defaultOpen={false}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {f('Bank Name', 'bankName', 'text', 'Bank name')}
                            {f('Beneficiary', 'beneficiary')}
                            {f('Bank Swift Code', 'bankSwiftCode', 'text', 'XXXXXXXXX')}
                            {f('Bank Account No.', 'bankAccountNo')}
                        </div>
                    </Section>

                    {/* Grand Total Preview */}
                    <div className="bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-200 rounded-xl p-4 flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-bold text-sky-600 uppercase tracking-widest">Grand Total Invoice Value</span>
                            <p className="text-2xl font-black text-slate-900 mt-0.5">
                                ${calcTotal().toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                            <p>Items: ${formData.lineItems.reduce((s, i) => s + i.totalAmt, 0).toFixed(2)}</p>
                            <p>Charges: ${((Number(formData.packagingCost) || 0) + (Number(formData.freightCost) || 0) + (Number(formData.otherTransportCosts) || 0) + (Number(formData.handlingClearance) || 0) + (Number(formData.insuranceCost) || 0) + (Number(formData.assists) || 0) + (Number(formData.dutiesAndTaxes) || 0)).toFixed(2)}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex-none p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-2 sm:gap-3 rounded-b-2xl">
                    <button type="button" onClick={onClose}
                        className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all">
                        Cancel
                    </button>
                    <div className="flex-1" />
                    <button type="button" onClick={handleDownloadPDF}
                        className="px-5 py-2.5 bg-slate-800 text-white rounded-xl font-bold text-sm hover:bg-slate-900 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-800/10">
                        <Download className="w-4 h-4" />
                        Download PDF
                    </button>
                    <button type="button" disabled={loading} onClick={handleSave}
                        className="px-5 py-2.5 bg-sky-500 text-white rounded-xl font-bold text-sm hover:bg-sky-600 transition-all shadow-lg shadow-sky-500/10 disabled:opacity-50 flex items-center justify-center gap-2">
                        <Save className="w-4 h-4" />
                        {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Quote'}
                    </button>
                </div>
            </div>
        </div>
    );
}
