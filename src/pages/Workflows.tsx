import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { Package, Clock, ShieldCheck, Truck, Plus, Edit2, Trash2, ArrowRight, FileSignature } from 'lucide-react';
import WorkflowModal from '../components/WorkflowModal';
import ConfirmDialog from '../components/ConfirmDialog';

const STAGES = ['Preparation', 'Customs', 'Transit', 'Delivered'];

export default function Workflows() {
    const [workflows, setWorkflows] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWorkflow, setEditingWorkflow] = useState<any>(null);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);
    const [activeStage, setActiveStage] = useState('Preparation');

    useEffect(() => {
        fetchWorkflows();
    }, []);

    async function fetchWorkflows() {
        setLoading(true);
        const { data } = await insforge.database
            .from('workflows')
            .select('*, leads(company, country)')
            .order('created_at', { ascending: false });

        if (data) setWorkflows(data);
        setLoading(false);
    }

    async function handleDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const { error } = await insforge.database
                .from('workflows')
                .delete()
                .eq('id', deleteTarget.id);
            if (error) throw error;
            fetchWorkflows();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setDeleting(false);
            setDeleteTarget(null);
        }
    }

    async function moveToStage(workflow: any, newStage: string) {
        try {
            const { error } = await insforge.database
                .from('workflows')
                .update({ stage: newStage })
                .eq('id', workflow.id);
            if (error) throw error;
            fetchWorkflows();
        } catch (err: any) {
            alert(err.message);
        }
    }

    function openEdit(workflow: any) {
        setEditingWorkflow(workflow);
        setIsModalOpen(true);
    }

    function openCreate() {
        setEditingWorkflow(null);
        setIsModalOpen(true);
    }

    const getStageIcon = (stage: string) => {
        switch (stage) {
            case 'Preparation': return <Package className="w-4 h-4" />;
            case 'Customs': return <ShieldCheck className="w-4 h-4" />;
            case 'Transit': return <Truck className="w-4 h-4" />;
            default: return <Clock className="w-4 h-4" />;
        }
    };

    return (
        <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
            <div className="mb-6 md:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2 md:gap-3">
                        <FileSignature className="w-6 h-6 md:w-8 md:h-8 text-sky-500" />
                        Workflows
                    </h1>
                    <p className="text-slate-500 mt-1 text-[10px] md:text-sm font-medium leading-tight">Track active orders through the supply chain pipeline.</p>
                </div>
                <button
                    onClick={openCreate}
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-slate-950/10 transition-all active:scale-95 text-xs md:text-sm"
                >
                    <Plus className="w-3.5 h-3.5" />
                    New Flow
                </button>
            </div>

            {loading ? (
                <div className="text-center p-20 text-slate-400">Loading flow states...</div>
            ) : (
                <>
                    {/* Mobile Stage Selector */}
                    <div className="flex md:hidden gap-1 mb-6 bg-slate-100 p-1 rounded-xl overflow-x-auto custom-scrollbar shadow-inner">
                        {STAGES.map((stage) => (
                            <button
                                key={stage}
                                onClick={() => setActiveStage(stage)}
                                className={`flex-1 min-w-[100px] py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeStage === stage ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:bg-white/50'}`}
                            >
                                {stage}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {STAGES.map((stage) => {
                            const items = workflows.filter(w => w.stage === stage);
                            const isVisible = activeStage === stage;

                            return (
                                <div key={stage} className={`${!isVisible ? 'hidden md:block' : 'block'} bg-slate-100/50 rounded-2xl p-4 min-h-[500px] border border-slate-200/60`}>
                                    <div className="flex items-center justify-between mb-4 px-1">
                                        <h3 className="font-bold text-slate-700 flex items-center gap-2 text-xs uppercase tracking-widest">
                                            {getStageIcon(stage)}
                                            {stage}
                                        </h3>
                                        <span className="text-[10px] font-bold bg-white border border-slate-200 text-slate-500 px-2.5 py-0.5 rounded-full shadow-sm">{items.length}</span>
                                    </div>

                                    <div className="space-y-3">
                                        {items.length === 0 ? (
                                            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-[10px] text-slate-400 uppercase tracking-widest font-medium bg-white/30">
                                                Empty Stage
                                            </div>
                                        ) : items.map((workflow) => (
                                            <div key={workflow.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200/60 hover:shadow-md transition-all group active:scale-[0.98]">
                                                <div className="flex flex-col">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="text-[9px] font-black text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded uppercase tracking-tighter">#{workflow.id.split('-').shift()?.toUpperCase()}</span>
                                                        <div className="flex gap-1 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => openEdit(workflow)}
                                                                className="p-1.5 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                                                            >
                                                                <Edit2 className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => setDeleteTarget(workflow)}
                                                                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <h4 className="font-bold text-slate-900 text-sm mb-1 leading-tight">{workflow.title}</h4>
                                                    <p className="text-[11px] font-semibold text-slate-400 mb-2">{workflow.leads?.company || 'Internal Project'}</p>
                                                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed bg-slate-50/50 p-2 rounded-lg border border-slate-100">{workflow.notes || 'No execution notes...'}</p>

                                                    {/* Move to next stage */}
                                                    {stage !== 'Delivered' && (
                                                        <button
                                                            onClick={() => moveToStage(workflow, STAGES[STAGES.indexOf(stage) + 1])}
                                                            className="mt-3 pt-3 border-t border-slate-50 flex items-center justify-center gap-2 text-[10px] font-black text-sky-500 hover:text-sky-600 uppercase tracking-widest transition-all bg-sky-50/30 -mx-4 px-4 -mb-4 rounded-b-xl py-3 hover:bg-sky-50"
                                                        >
                                                            Next: {STAGES[STAGES.indexOf(stage) + 1]}
                                                            <ArrowRight className="w-3 h-3" />
                                                        </button>
                                                    )}

                                                    {workflow.deadline && (
                                                        <div className={`${stage !== 'Delivered' ? 'mt-2 mb-4' : 'mt-3 pt-3 border-t border-slate-100'} flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest`}>
                                                            <Clock className="w-3 h-3 text-sky-500" />
                                                            ETA {new Date(workflow.deadline).toLocaleDateString()}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            <WorkflowModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingWorkflow(null); }}
                onSuccess={fetchWorkflows}
                editWorkflow={editingWorkflow}
            />

            <ConfirmDialog
                isOpen={!!deleteTarget}
                title="Delete Workflow"
                message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
                loading={deleting}
            />
        </div>
    );
}
