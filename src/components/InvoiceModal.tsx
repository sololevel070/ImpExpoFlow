import { useState, useEffect } from 'react';
import { X, CreditCard } from 'lucide-react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../lib/AuthProvider';
import CustomDropdown from './CustomDropdown';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editInvoice?: any;
}

export default function InvoiceModal({ isOpen, onClose, onSuccess, editInvoice }: ModalProps) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [leads, setLeads] = useState<any[]>([]);
    const [formData, setFormData] = useState<{
        lead_id: string;
        invoice_number: string;
        total_amount: number | string;
        due_date: string;
        status: string;
    }>({
        lead_id: '',
        invoice_number: '',
        total_amount: 0,
        due_date: '',
        status: 'Unpaid'
    });

    useEffect(() => {
        if (isOpen) {
            fetchLeads();
            if (editInvoice) {
                setFormData({
                    lead_id: editInvoice.lead_id || '',
                    invoice_number: editInvoice.invoice_number || '',
                    total_amount: editInvoice.total_amount || 0,
                    due_date: editInvoice.due_date || '',
                    status: editInvoice.status || 'Unpaid'
                });
            } else {
                const date = new Date();
                date.setDate(date.getDate() + 15);
                setFormData({
                    lead_id: '',
                    invoice_number: `INV-${Math.floor(Math.random() * 9000) + 1000}`,
                    total_amount: 0,
                    due_date: date.toISOString().split('T')[0],
                    status: 'Unpaid'
                });
            }
        }
    }, [isOpen, editInvoice]);

    async function fetchLeads() {
        const { data } = await insforge.database.from('leads').select('id, company, name');
        if (data) setLeads(data);
    }

    if (!isOpen) return null;

    const isEditing = !!editInvoice;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const dataToSave = {
                ...formData,
                total_amount: Number(formData.total_amount) || 0
            };

            if (isEditing) {
                const { error } = await insforge.database
                    .from('invoices')
                    .update(dataToSave)
                    .eq('id', editInvoice.id);
                if (error) throw error;
            } else {
                const { error } = await insforge.database
                    .from('invoices')
                    .insert([{ ...dataToSave, user_id: user?.id }]);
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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">{isEditing ? 'Edit Invoice' : 'Issue Invoice'}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{isEditing ? 'Update invoice details.' : 'Record a payment request for trade services.'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Invoice ID</label>
                            <input
                                required
                                value={formData.invoice_number}
                                onChange={e => setFormData({ ...formData, invoice_number: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                            />
                        </div>
                        <div>
                            <CustomDropdown
                                label="Payer (Lead/Client)"
                                value={formData.lead_id}
                                onChange={(val: string) => setFormData({ ...formData, lead_id: val })}
                                options={[
                                    { label: 'Select payer...', value: '' },
                                    ...leads.map(lead => ({ label: lead.company, value: lead.id, description: lead.name }))
                                ]}
                                dropdownWidth="w-full"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Total (USD)</label>
                                <input
                                    type="number"
                                    required
                                    value={formData.total_amount ?? ""}
                                    onChange={e => {
                                        const val = e.target.value;
                                        if (val === "" || !isNaN(Number(val))) {
                                            setFormData({ ...formData, total_amount: val });
                                        }
                                    }}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Due Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.due_date}
                                    onChange={e => setFormData({ ...formData, due_date: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                />
                            </div>
                        </div>
                        {isEditing && (
                            <div>
                                <CustomDropdown
                                    label="Status"
                                    value={formData.status}
                                    onChange={(val: string) => setFormData({ ...formData, status: val })}
                                    options={[
                                        { label: 'Unpaid', value: 'Unpaid' },
                                        { label: 'Paid', value: 'Paid' },
                                        { label: 'Partial', value: 'Partial' },
                                    ]}
                                    dropdownWidth="w-full"
                                />
                            </div>
                        )}
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all">
                            Cancel
                        </button>
                        <button disabled={loading} type="submit" className="flex-1 px-4 py-2.5 bg-sky-500 text-white rounded-xl font-bold text-sm hover:bg-sky-600 transition-all shadow-lg shadow-sky-500/10 disabled:opacity-50 flex items-center justify-center gap-2">
                            <CreditCard className="w-4 h-4" />
                            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Issue Invoice'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
