import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { Printer, Search, Plus, Trash2, Edit2, Download, FileText, Calendar } from 'lucide-react';
import { useCurrency } from '../lib/currencyStore';
import PreshipmentModal from '../components/PreshipmentModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { generatePreshipmentPDF } from '../lib/generatePreshipmentPDF';

export default function PreshipmentInvoice() {
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingInvoice, setEditingInvoice] = useState<any>(null);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);
    const { symbol } = useCurrency();

    useEffect(() => { fetchInvoices(); }, []);

    async function fetchInvoices() {
        setLoading(true);
        const { data } = await insforge.database
            .from('preshipment_invoices')
            .select('*, leads(name, company)')
            .order('created_at', { ascending: false });
        if (data) setInvoices(data);
        setLoading(false);
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const { error } = await insforge.database.from('preshipment_invoices').delete().eq('id', deleteTarget.id);
            if (error) throw error;
            fetchInvoices();
        } catch (err: any) { alert(err.message); }
        finally { setDeleting(false); setDeleteTarget(null); }
    }

    const filteredInvoices = invoices.filter(inv =>
        inv.invoice_no?.toLowerCase().includes(search.toLowerCase()) ||
        inv.leads?.company?.toLowerCase().includes(search.toLowerCase()) ||
        inv.invoice_data?.importerCompany?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
            {/* Header */}
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        <Printer className="w-8 h-8 text-sky-500" />
                        Preshipment Invoices
                    </h1>
                    <p className="text-slate-500 mt-1 font-medium text-sm">Manage pre-shipment documentation and export packing lists.</p>
                </div>
                <button
                    onClick={() => { setEditingInvoice(null); setIsModalOpen(true); }}
                    className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-sky-500/20 active:scale-95 text-sm"
                >
                    <Plus className="w-5 h-5" />
                    New Document
                </button>
            </div>

            {/* Stats / Toolbar */}
            <div className="mb-6 flex flex-col sm:row items-center gap-4">
                <div className="relative w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by invoice number or company..."
                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-sky-500 outline-none transition-all shadow-sm shadow-slate-200/50 text-sm"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-400">Loading documents...</div>
            ) : filteredInvoices.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-20 text-center shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-10 h-10 text-slate-300" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">No Invoices Found</h2>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto text-sm">Start generating professional export documents for your international shipments.</p>
                    <button
                        onClick={() => { setEditingInvoice(null); setIsModalOpen(true); }}
                        className="text-sky-500 font-bold mt-4 hover:underline"
                    >
                        Create your first pre-shipment invoice
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">
                                    <th className="px-6 py-4">Invoice Detail</th>
                                    <th className="px-6 py-4">Importer / consignee</th>
                                    <th className="px-6 py-4">Total Value</th>
                                    <th className="px-6 py-4 text-right pr-10">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredInvoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-sky-600">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm whitespace-nowrap">{inv.invoice_no}</p>
                                                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                                                        <Calendar className="w-3 h-3" />
                                                        {new Date(inv.invoice_date).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-sm">
                                            <p className="font-bold text-slate-800 line-clamp-1">{inv.invoice_data?.importerCompany || inv.leads?.company || 'N/A'}</p>
                                            <p className="text-xs text-slate-400 capitalize">{inv.invoice_data?.importerCountry || 'Unknown'}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="font-black text-slate-900">
                                                {symbol}{inv.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">EX-FACTORY VALUE</p>
                                        </td>
                                        <td className="px-6 py-5 text-right whitespace-nowrap">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() => generatePreshipmentPDF(inv)}
                                                    className="p-2 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition-all text-slate-400"
                                                    title="Download PDF"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => { setEditingInvoice(inv); setIsModalOpen(true); }}
                                                    className="p-2 hover:bg-sky-50 hover:text-sky-600 rounded-xl transition-all text-slate-400"
                                                    title="Edit document"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(inv)}
                                                    className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all text-slate-400"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <PreshipmentModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingInvoice(null); }}
                onSuccess={fetchInvoices}
                editInvoice={editingInvoice}
            />

            <ConfirmDialog
                isOpen={!!deleteTarget}
                title="Delete Document"
                message={`Are you sure you want to permanently delete invoice ${deleteTarget?.invoice_no}? This action cannot be undone.`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
                loading={deleting}
            />
        </div>
    );
}
