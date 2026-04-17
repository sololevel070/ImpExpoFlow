import { useState, useEffect } from 'react';
import { X, Play } from 'lucide-react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../lib/AuthProvider';
import CustomDropdown from './CustomDropdown';
import { useNavigate } from 'react-router-dom';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editWorkflow?: any;
}

export default function WorkflowModal({ isOpen, onClose, onSuccess, editWorkflow }: ModalProps) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [leads, setLeads] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        title: '',
        lead_id: '',
        stage: 'Preparation',
        deadline: '',
        notes: ''
    });

    useEffect(() => {
        if (isOpen) {
            fetchLeads();
            if (editWorkflow) {
                setFormData({
                    title: editWorkflow.title || '',
                    lead_id: editWorkflow.lead_id || '',
                    stage: editWorkflow.stage || 'Preparation',
                    deadline: editWorkflow.deadline || '',
                    notes: editWorkflow.notes || ''
                });
            } else {
                setFormData({ title: '', lead_id: '', stage: 'Preparation', deadline: '', notes: '' });
            }
        }
    }, [isOpen, editWorkflow]);

    async function fetchLeads() {
        const { data } = await insforge.database.from('leads').select('id, company');
        if (data) setLeads(data);
    }

    if (!isOpen) return null;

    const isEditing = !!editWorkflow;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditing) {
                const { error } = await insforge.database
                    .from('workflows')
                    .update(formData)
                    .eq('id', editWorkflow.id);
                if (error) throw error;
            } else {
                const { error } = await insforge.database
                    .from('workflows')
                    .insert([{ ...formData, user_id: user?.id }]);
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
                        <h2 className="text-xl font-bold text-slate-900">{isEditing ? 'Edit Workflow' : 'Start Workflow'}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{isEditing ? 'Update workflow details.' : 'Initialize logistics execution sequence.'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Workflow Title / Reference</label>
                            <input
                                required
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                placeholder="Order #8829 Logistics"
                            />
                        </div>
                        <div>
                            <CustomDropdown
                                label="Client / Lead"
                                value={formData.lead_id}
                                onChange={(val: string) => {
                                    if (val === 'ADD_NEW_CLIENT') {
                                        onClose();
                                        navigate('/leads');
                                        return;
                                    }
                                    setFormData({ ...formData, lead_id: val });
                                }}
                                options={[
                                    { label: 'Select client...', value: '' },
                                    { label: '+ Add Client', value: 'ADD_NEW_CLIENT', description: 'Quick jump to leads CRM' },
                                    ...leads.map(lead => ({ label: lead.company, value: lead.id }))
                                ]}
                                dropdownWidth="w-full"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <CustomDropdown
                                    label="Stage"
                                    value={formData.stage}
                                    onChange={(val: string) => setFormData({ ...formData, stage: val })}
                                    options={[
                                        { label: 'Preparation', value: 'Preparation' },
                                        { label: 'Customs', value: 'Customs' },
                                        { label: 'Transit', value: 'Transit' },
                                        { label: 'Delivered', value: 'Delivered' },
                                    ]}
                                    dropdownWidth="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Deadline / ETA</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.deadline}
                                    onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Execution Notes</label>
                            <textarea
                                value={formData.notes}
                                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all h-24 resize-none"
                                placeholder="Tracking numbers, carrier info, or specific requirements..."
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={loading}
                            type="submit"
                            className="flex-1 px-4 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            <Play className="w-4 h-4 fill-current" />
                            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Launch Flow'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
