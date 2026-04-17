import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { CreditCard, DollarSign, Clock, CheckCircle2, Edit2, Trash2, Plus } from 'lucide-react';
import { useCurrency } from '../lib/currencyStore';
import InvoiceModal from '../components/InvoiceModal';
import ConfirmDialog from '../components/ConfirmDialog';

const StatusBadge = ({ inv }: { inv: any }) => (
    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' :
        (new Date(inv.due_date) < new Date() && inv.status !== 'Paid') ? 'bg-rose-50 text-rose-600' :
            'bg-amber-50 text-amber-600'
        }`}>
        {(new Date(inv.due_date) < new Date() && inv.status !== 'Paid') ? 'Overdue' : inv.status}
    </span>
);

const ActionButtons = ({ inv, onPaid, onEdit, onDelete, isMobile = false }: { inv: any, onPaid: (i: any) => void, onEdit: (i: any) => void, onDelete: (i: any) => void, isMobile?: boolean }) => (
    <div className={`flex gap-1 ${isMobile ? 'w-full' : ''}`}>
        {inv.status !== 'Paid' && (
            <button
                onClick={() => onPaid(inv)}
                className={`p-2 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
                title="Mark as Paid"
            >
                <CheckCircle2 className="w-4 h-4" />
            </button>
        )}
        <button
            onClick={() => onEdit(inv)}
            className={`p-2 hover:bg-sky-50 hover:text-sky-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
            title="Edit"
        >
            <Edit2 className="w-4 h-4" />
        </button>
        <button
            onClick={() => onDelete(inv)}
            className={`p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
            title="Delete"
        >
            <Trash2 className="w-4 h-4" />
        </button>
    </div>
);

export default function Invoices() {
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingInvoice, setEditingInvoice] = useState<any>(null);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);
    const { symbol, rate } = useCurrency();

    useEffect(() => { fetchInvoices(); }, []);

    async function fetchInvoices() {
        setLoading(true);
        const { data } = await insforge.database
            .from('invoices')
            .select('*, leads(name, company)')
            .order('created_at', { ascending: false });
        if (data) setInvoices(data);
        setLoading(false);
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const { error } = await insforge.database.from('invoices').delete().eq('id', deleteTarget.id);
            if (error) throw error;
            fetchInvoices();
        } catch (err: any) { alert(err.message); }
        finally { setDeleting(false); setDeleteTarget(null); }
    }

    async function markAsPaid(inv: any) {
        try {
            const { error } = await insforge.database
                .from('invoices')
                .update({ status: 'Paid' })
                .eq('id', inv.id);
            if (error) throw error;
            fetchInvoices();
        } catch (err: any) { alert(err.message); }
    }

    function openEdit(inv: any) { setEditingInvoice(inv); setIsModalOpen(true); }
    function openCreate() { setEditingInvoice(null); setIsModalOpen(true); }

    const totalReceivables = invoices.reduce((acc, inv) => acc + (inv.status !== 'Paid' ? inv.total_amount : 0), 0);
    const unpaidOverdue = invoices.reduce((acc, inv) => {
        const isOverdue = new Date(inv.due_date) < new Date() && inv.status !== 'Paid';
        return acc + (isOverdue ? inv.total_amount : 0);
    }, 0);
    const settledAmount = invoices.reduce((acc, inv) => acc + (inv.status === 'Paid' ? inv.total_amount : 0), 0);

    const stats = [
        { label: 'Total Receivables', value: totalReceivables, icon: DollarSign, color: 'text-sky-600', bg: 'bg-sky-50' },
        { label: 'Unpaid / Overdue', value: unpaidOverdue, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Payments Settled', value: settledAmount, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];

    return (
        <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
            <div className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2 md:gap-3">
                        <CreditCard className="w-6 h-6 md:w-8 md:h-8 text-sky-500" />
                        Export Invoicing
                    </h1>
                    <p className="text-slate-500 mt-1 text-[10px] md:text-sm font-medium leading-tight">Track international payments, deferred credits, and bank settlements.</p>
                </div>
                <button
                    onClick={openCreate}
                    className="w-full sm:w-auto bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 text-xs md:text-sm">
                    <Plus className="w-3.5 h-3.5" />
                    New Invoice
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                            <h3 className="text-xl font-black text-slate-900">
                                {symbol}{(stat.value * rate).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </h3>
                        </div>
                    </div>
                ))}
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-400">Syncing ledger...</div>
            ) : invoices.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-20 shadow-sm flex flex-col items-center justify-center text-center py-28">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                        <CreditCard className="w-8 h-8 text-slate-300" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Zero Outstanding Balance</h2>
                    <p className="text-slate-500 mt-2 max-w-sm">Great work! All global client balances are settled.</p>
                    <button onClick={openCreate} className="text-sky-500 font-bold mt-4 hover:underline">Issue your first invoice</button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    {/* Desktop View */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100">
                                    <th className="px-6 py-4 text-left">Invoice ID</th>
                                    <th className="px-6 py-4">Payer / Destination</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Settlement Amount</th>
                                    <th className="px-6 py-4">Due Date</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/30 transition-colors group">
                                        <td className="px-6 py-5 font-mono font-bold text-slate-900 text-xs text-left">
                                            #{inv.invoice_number}
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="font-bold text-slate-900">{inv.leads?.name || 'Walk-in'}</p>
                                            <p className="text-[10px] text-slate-400 font-medium uppercase">{inv.leads?.company || 'Personal'}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <StatusBadge inv={inv} />
                                        </td>
                                        <td className="px-6 py-5 font-black text-slate-900">
                                            {symbol}{(inv.total_amount * rate).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className={`px-6 py-5 text-xs font-bold ${new Date(inv.due_date) < new Date() && inv.status !== 'Paid' ? 'text-rose-500' : 'text-slate-500'}`}>
                                            {new Date(inv.due_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ActionButtons inv={inv} onPaid={markAsPaid} onEdit={openEdit} onDelete={setDeleteTarget} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile View */}
                    <div className="md:hidden divide-y divide-slate-100">
                        {invoices.map((inv) => (
                            <div key={inv.id} className="p-4 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="text-[10px] font-black text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded uppercase mb-1 inline-block">#{inv.invoice_number}</span>
                                        <h4 className="font-bold text-slate-900">{inv.leads?.name || 'Walk-in'}</h4>
                                        <p className="text-xs text-slate-500">{inv.leads?.company || 'Personal'}</p>
                                    </div>
                                    <StatusBadge inv={inv} />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total</p>
                                        <p className="font-black text-slate-900 text-lg">{symbol}{(inv.total_amount * rate).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Due Date</p>
                                        <p className={`text-xs font-bold ${new Date(inv.due_date) < new Date() && inv.status !== 'Paid' ? 'text-rose-500' : 'text-slate-600'}`}>
                                            {new Date(inv.due_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
                                    <ActionButtons inv={inv} onPaid={markAsPaid} onEdit={openEdit} onDelete={setDeleteTarget} isMobile />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <InvoiceModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingInvoice(null); }}
                onSuccess={fetchInvoices}
                editInvoice={editingInvoice}
            />
            <ConfirmDialog
                isOpen={!!deleteTarget}
                title="Delete Invoice"
                message={`Are you sure you want to delete invoice #${deleteTarget?.invoice_number}?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
                loading={deleting}
            />
        </div>
    );
}
