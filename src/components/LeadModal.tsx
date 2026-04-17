import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../lib/AuthProvider';
import CustomDropdown from './CustomDropdown';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editLead?: any;
}

export default function LeadModal({ isOpen, onClose, onSuccess, editLead }: ModalProps) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        country: '',
        status: 'Inquiry',
        notes: '',
        contact_no: ''
    });

    useEffect(() => {
        if (isOpen && editLead) {
            setFormData({
                name: editLead.name || '',
                email: editLead.email || '',
                company: editLead.company || '',
                country: editLead.country || '',
                status: editLead.status || 'Inquiry',
                notes: editLead.notes || '',
                contact_no: editLead.contact_no || ''
            });
        } else if (isOpen) {
            setFormData({ name: '', email: '', company: '', country: '', status: 'Inquiry', notes: '', contact_no: '' });
        }
    }, [isOpen, editLead]);

    if (!isOpen) return null;

    const isEditing = !!editLead;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditing) {
                const { error } = await insforge.database
                    .from('leads')
                    .update(formData)
                    .eq('id', editLead.id);
                if (error) throw error;
            } else {
                const { error } = await insforge.database
                    .from('leads')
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
                        <h2 className="text-xl font-bold text-slate-900">{isEditing ? 'Edit Lead' : 'Add New Lead'}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{isEditing ? 'Update lead information.' : 'Initialize trade engagement protocol.'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Contact Name</label>
                            <input
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Company</label>
                            <input
                                required
                                value={formData.company}
                                onChange={e => setFormData({ ...formData, company: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                placeholder="Global Trade Inc."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                    placeholder="john@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Country</label>
                                <input
                                    value={formData.country}
                                    onChange={e => setFormData({ ...formData, country: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                    placeholder="Germany"
                                />
                            </div>
                        </div>
                        <div>
                            <CustomDropdown
                                label="Current Status"
                                value={formData.status}
                                onChange={(val: string) => setFormData({ ...formData, status: val })}
                                options={[
                                    { label: 'Inquiry', value: 'Inquiry' },
                                    { label: 'Quote', value: 'Quote' },
                                    { label: 'Negotiation', value: 'Negotiation' },
                                    { label: 'Order', value: 'Order' },
                                ]}
                                dropdownWidth="w-full"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Contact Number</label>
                            <input
                                value={formData.contact_no}
                                onChange={e => setFormData({ ...formData, contact_no: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all"
                                placeholder="+1 234 567 890"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Context / Notes</label>
                            <textarea
                                value={formData.notes}
                                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none transition-all h-24 resize-none"
                                placeholder="Details about their specific requirements..."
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
                            className="flex-1 px-4 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Lead'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
