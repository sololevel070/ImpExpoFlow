import { Search, Filter, Plus, Mail, Phone, Edit2, Trash2, Briefcase, FileSignature, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import LeadModal from '../components/LeadModal';
import ConfirmDialog from '../components/ConfirmDialog';

const StatusBadge = ({ status }: { status: string }) => (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${status === 'Inquiry' ? 'bg-slate-100 text-slate-600' :
        status === 'Quote' ? 'bg-amber-50 text-amber-600' :
            status === 'Negotiation' ? 'bg-purple-50 text-purple-600' :
                status === 'Order' ? 'bg-emerald-50 text-emerald-600' :
                    'bg-slate-100 text-slate-500'
        }`}>
        {status}
    </span>
);

const ActionButtons = ({ lead, onEdit, onDelete, isMobile = false }: { lead: any, onEdit: (l: any) => void, onDelete: (l: any) => void, isMobile?: boolean }) => (
    <div className={`flex gap-1 ${isMobile ? 'w-full' : ''}`}>
        <button
            onClick={() => onEdit(lead)}
            className={`p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-xl transition-all ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/50' : ''}`}
        >
            <Edit2 className="w-4 h-4" />
        </button>
        <button className={`p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-xl transition-all ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/50' : ''}`}>
            <Phone className="w-4 h-4" />
        </button>
        <button
            onClick={() => onDelete(lead)}
            className={`p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all ${isMobile ? 'flex-1 border border-slate-100 flex justify-center bg-slate-50/50' : ''}`}
        >
            <Trash2 className="w-4 h-4" />
        </button>
    </div>
);

export default function Leads() {
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLead, setEditingLead] = useState<any>(null);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchLeads();
    }, []);

    async function fetchLeads() {
        setLoading(true);
        const { data } = await insforge.database
            .from('leads')
            .select('*')
            .order('created_at', { ascending: false });

        if (data) setLeads(data);
        setLoading(false);
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const { error } = await insforge.database
                .from('leads')
                .delete()
                .eq('id', deleteTarget.id);
            if (error) throw error;
            fetchLeads();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setDeleting(false);
            setDeleteTarget(null);
        }
    }

    function openEdit(lead: any) {
        setEditingLead(lead);
        setIsModalOpen(true);
    }

    function openCreate() {
        setEditingLead(null);
        setIsModalOpen(true);
    }

    const filteredLeads = leads.filter(lead => {
        const matchesSearch =
            lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.email?.toLowerCase().includes(searchTerm.toLowerCase());

        if (filterStatus === 'All') return matchesSearch;
        return matchesSearch && lead.status === filterStatus;
    });

    return (
        <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2 md:gap-3">
                        <Briefcase className="w-6 h-6 md:w-8 md:h-8 text-sky-500" />
                        Lead Pipeline
                    </h1>
                    <p className="text-slate-500 mt-1 text-[10px] md:text-sm font-medium leading-tight">Manage inquiries, quotes, and new client onboarding.</p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        className="flex-1 sm:flex-none bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-3 md:px-4 py-2 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 text-xs md:text-sm">
                        <Filter className="w-3.5 h-3.5" />
                        Filter
                    </button>
                    <button
                        onClick={openCreate}
                        className="flex-1 sm:flex-none bg-sky-500 hover:bg-sky-600 text-white px-3 md:px-4 py-2 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 text-xs md:text-sm">
                        <Plus className="w-3.5 h-3.5" />
                        Add Lead
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row items-center gap-4 bg-slate-50/50">
                    <div className="relative flex-1 w-full md:max-w-md">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name, company, or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow"
                        />
                    </div>

                    <div className="flex gap-1 overflow-x-auto w-full md:w-auto md:ml-auto text-sm font-medium text-slate-600 custom-scrollbar">
                        {['All', 'Inquiry', 'Quote', 'Negotiation', 'Order'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-3 py-1.5 rounded-md transition-all whitespace-nowrap ${filterStatus === status ? 'bg-white border border-slate-200 shadow-sm text-sky-600' : 'hover:bg-slate-100'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-sm font-medium border-b border-slate-100">
                                <th className="px-6 py-4 font-medium uppercase tracking-wider text-xs">Contact Name</th>
                                <th className="px-6 py-4 font-medium uppercase tracking-wider text-xs">Company</th>
                                <th className="px-6 py-4 font-medium uppercase tracking-wider text-xs">Contact No</th>
                                <th className="px-6 py-4 font-medium uppercase tracking-wider text-xs">Status</th>
                                <th className="px-6 py-4 font-medium uppercase tracking-wider text-xs">Next Action</th>
                                <th className="px-6 py-4 text-right font-medium uppercase tracking-wider text-xs">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {loading ? (
                                <tr><td colSpan={5} className="p-12 text-center text-slate-400">Loading leads...</td></tr>
                            ) : filteredLeads.length === 0 ? (
                                <tr><td colSpan={5} className="p-20 text-center">
                                    <div className="flex flex-col items-center">
                                        <Briefcase className="w-12 h-12 text-slate-200 mb-4" />
                                        <p className="text-slate-500 font-medium">No leads found in this pipeline.</p>
                                        <button
                                            onClick={openCreate}
                                            className="text-sky-500 font-bold mt-2 hover:underline"
                                        >
                                            Add your first lead
                                        </button>
                                    </div>
                                </td></tr>
                            ) : filteredLeads.map((lead) => (
                                <tr key={lead.id} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-xs">
                                                {lead.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900">{lead.name}</p>
                                                <p className="text-slate-500 text-xs mt-0.5">{lead.email || 'No email'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-slate-700">
                                            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                            {lead.company}
                                        </div>
                                        {lead.country && (
                                            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                                <MapPin className="w-3 h-3" />
                                                {lead.country}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 font-medium">
                                        {lead.contact_no || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <StatusBadge status={lead.status} />
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <FileSignature className="w-3.5 h-3.5 text-sky-500" />
                                            <span className="font-medium text-sky-600">{lead.next_followup_date ? new Date(lead.next_followup_date).toLocaleDateString() : 'Set action'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end">
                                            <ActionButtons lead={lead} onEdit={openEdit} onDelete={setDeleteTarget} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card Layout */}
                <div className="md:hidden divide-y divide-slate-100">
                    {loading ? (
                        <div className="p-8 text-center text-slate-400">Loading leads...</div>
                    ) : filteredLeads.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No leads found.</div>
                    ) : filteredLeads.map((lead) => (
                        <div key={lead.id} className="p-4 space-y-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-sm">
                                        {lead.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{lead.name}</p>
                                        <p className="text-slate-500 text-xs">{lead.company}</p>
                                    </div>
                                </div>
                                <StatusBadge status={lead.status} />
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Mail className="w-3.5 h-3.5" />
                                    <span className="truncate">{lead.email || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Phone className="w-3.5 h-3.5" />
                                    <span className="truncate">{lead.contact_no || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-600">
                                    <FileSignature className="w-3.5 h-3.5 text-sky-500" />
                                    <span className="font-bold">{lead.next_followup_date ? new Date(lead.next_followup_date).toLocaleDateString() : 'Action needed'}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2">
                                <ActionButtons lead={lead} onEdit={openEdit} onDelete={setDeleteTarget} isMobile />
                            </div>
                        </div>
                    ))}
                </div>

                {!loading && leads.length > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500 bg-slate-50">
                        <div>Showing {filteredLeads.length} of {leads.length} entries</div>
                        <div className="flex gap-1">
                            <button className="px-3 py-1 border border-slate-200 bg-white rounded-md hover:bg-slate-50 disabled:opacity-50">Prev</button>
                            <button className="px-3 py-1 border border-slate-200 bg-white rounded-md hover:bg-slate-50">Next</button>
                        </div>
                    </div>
                )}
            </div>

            <LeadModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingLead(null); }}
                onSuccess={fetchLeads}
                editLead={editingLead}
            />

            <ConfirmDialog
                isOpen={!!deleteTarget}
                title="Delete Lead"
                message={`Are you sure you want to delete "${deleteTarget?.name}"? This will also remove all associated emails, workflows, and documents.`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
                loading={deleting}
            />
        </div>
    );
}
