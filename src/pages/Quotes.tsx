import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { FileText, Plus, Send, Edit2, Trash2, Search, Printer, Download } from 'lucide-react';
import { useCurrency } from '../lib/currencyStore';
import QuoteModal from '../components/QuoteModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { generateQuotePDF, type QuoteFormData } from '../lib/generateQuotePDF';

const StatusBadge = ({ status }: { status: string }) => (
    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${status === 'Sent' ? 'bg-sky-50 text-sky-600' :
        status === 'Accepted' ? 'bg-emerald-50 text-emerald-600' :
            'bg-slate-100 text-slate-500'
        }`}>
        {status}
    </span>
);

function handleQuickDownload(quote: any) {
    const extended = quote.quote_data || {};
    const formData: QuoteFormData = {
        quote_number: quote.quote_number || '',
        lead_id: quote.lead_id || '',
        status: quote.status || 'Draft',
        valid_until: quote.valid_until || '',
        total_amount: quote.total_amount || 0,
        exporterName: '', exporterAddress: '',
        invoiceDate: '', invoiceNumber: '', iecNumber: '',
        billOfLading: '', shippingBillNumber: '', portOfLoading: '',
        importerName: '', importerAddress: '',
        portOfDischarge: '', finalDestination: '', modeOfShipment: 'Sea',
        paymentTerm: '', deliveryTerm: 'FOB', fclLcl: 'FCL',
        consigneeName: '', consigneeAddress: '',
        currencyOfSale: 'USD', totalPackages: '', totalGrossWeight: '',
        notifyPartyName: '', notifyPartyAddress: '',
        lineItems: [{ category: '', description: '', hsCode: '', weight: '', quantity: '', rate: 0, totalAmt: 0 }],
        insurancePolicyNo: '', certificateOfOriginNo: '',
        transhipment: 'Allowed', partialShipment: 'Allowed', deliveryOnOriginPort: '',
        packagingCost: 0, freightCost: 0, otherTransportCosts: 0,
        handlingClearance: 0, insuranceCost: 0, assists: 0, dutiesAndTaxes: 0,
        bankName: '', beneficiary: '', bankSwiftCode: '', bankAccountNo: '',
        companyName: '',
        ...extended,
    };
    const pdf = generateQuotePDF(formData);
    pdf.save(`Commercial_Invoice_${quote.quote_number}.pdf`);
}

const ActionButtons = ({ quote, onEdit, onDelete, isMobile = false }: { quote: any, onEdit: (q: any) => void, onDelete: (q: any) => void, isMobile?: boolean }) => (
    <div className={`flex gap-1 ${isMobile ? 'w-full' : ''}`}>
        <button
            onClick={() => onEdit(quote)}
            className={`p-2 hover:bg-sky-50 hover:text-sky-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
            title="Edit"
        >
            <Edit2 className="w-4 h-4" />
        </button>
        <button
            onClick={() => handleQuickDownload(quote)}
            className={`p-2 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
            title="Download PDF"
        >
            <Download className="w-4 h-4" />
        </button>
        <button
            onClick={() => alert('Sending quote to lead email...')}
            className={`p-2 hover:bg-sky-50 hover:text-sky-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
            title="Send"
        >
            <Send className="w-4 h-4" />
        </button>
        <button
            onClick={() => onDelete(quote)}
            className={`p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all text-slate-400 ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/10' : ''}`}
            title="Delete"
        >
            <Trash2 className="w-4 h-4" />
        </button>
    </div>
);

export default function QuoteGenerator() {
    const [quotes, setQuotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingQuote, setEditingQuote] = useState<any>(null);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);
    const { symbol, rate } = useCurrency();

    useEffect(() => { fetchQuotes(); }, []);

    async function fetchQuotes() {
        setLoading(true);
        const { data } = await insforge.database
            .from('quotes')
            .select('*, leads(name, company)')
            .order('created_at', { ascending: false });
        if (data) setQuotes(data);
        setLoading(false);
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const { error } = await insforge.database.from('quotes').delete().eq('id', deleteTarget.id);
            if (error) throw error;
            fetchQuotes();
        } catch (err: any) { alert(err.message); }
        finally { setDeleting(false); setDeleteTarget(null); }
    }

    function openEdit(quote: any) { setEditingQuote(quote); setIsModalOpen(true); }
    function openCreate() { setEditingQuote(null); setIsModalOpen(true); }

    const filteredQuotes = quotes.filter(q =>
        q.quote_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.leads?.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.leads?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
            <div className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2 md:gap-3">
                        <FileText className="w-6 h-6 md:w-8 md:h-8 text-sky-500" />
                        Commercial Quotes
                    </h1>
                    <p className="text-slate-500 mt-1 text-[10px] md:text-sm font-medium leading-tight">Generate and manage proforma invoices and official trade offers.</p>
                </div>
                <button
                    onClick={openCreate}
                    className="w-full sm:w-auto bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-95 text-xs md:text-sm">
                    <Plus className="w-3.5 h-3.5" />
                    Create Quote
                </button>
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-400">Fetching quote records...</div>
            ) : filteredQuotes.length === 0 && !searchTerm ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-20 shadow-sm text-center py-24">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Printer className="w-8 h-8 text-slate-300" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">No Quotes Generated</h2>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto">Quickly convert your cost calculations into professional PDF quotes for your leads.</p>
                    <button onClick={openCreate} className="mt-8 bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-slate-800 transition-all">
                        Start First Quote
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center gap-3">
                        <div className="relative flex-grow max-w-xs">
                            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                placeholder="Search quotes by number or client..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-sky-500"
                            />
                        </div>
                    </div>

                    {/* Desktop View */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100">
                                    <th className="px-6 py-4">Quote #</th>
                                    <th className="px-6 py-4">Client / Company</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Total Value</th>
                                    <th className="px-6 py-4">Valid Until</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {filteredQuotes.map((quote) => (
                                    <tr key={quote.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-5 font-mono font-bold text-sky-900 text-xs text-left">
                                            #{quote.quote_number}
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="font-bold text-slate-900">{quote.leads?.name || 'Walk-in'}</p>
                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">{quote.leads?.company || 'Personal Account'}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <StatusBadge status={quote.status} />
                                        </td>
                                        <td className="px-6 py-5 font-bold text-slate-900">
                                            {symbol}{(quote.total_amount * rate).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-5 text-slate-500 text-xs">
                                            {new Date(quote.valid_until).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex justify-end gap-1">
                                                <ActionButtons quote={quote} onEdit={openEdit} onDelete={setDeleteTarget} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile View */}
                    <div className="md:hidden divide-y divide-slate-100">
                        {filteredQuotes.map((quote) => (
                            <div key={quote.id} className="p-4 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="text-[10px] font-black text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded uppercase mb-1 inline-block">#{quote.quote_number}</span>
                                        <h4 className="font-bold text-slate-900">{quote.leads?.name || 'Walk-in'}</h4>
                                        <p className="text-xs text-slate-500">{quote.leads?.company || 'Personal Account'}</p>
                                    </div>
                                    <StatusBadge status={quote.status} />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Value</p>
                                        <p className="font-black text-slate-900">{symbol}{(quote.total_amount * rate).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Valid Until</p>
                                        <p className="text-xs font-bold text-slate-600">{new Date(quote.valid_until).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
                                    <ActionButtons quote={quote} onEdit={openEdit} onDelete={setDeleteTarget} isMobile />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <QuoteModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingQuote(null); }}
                onSuccess={fetchQuotes}
                editQuote={editingQuote}
            />
            <ConfirmDialog
                isOpen={!!deleteTarget}
                title="Delete Quote"
                message={`Are you sure you want to delete quote #${deleteTarget?.quote_number}?`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
                loading={deleting}
            />
        </div>
    );
}
