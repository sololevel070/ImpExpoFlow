import {
    Users,
    ArrowUpRight,
    Calculator,
    Zap,
    ArrowRight,
    Rss,
    Clock,
    UserCheck,
    ArrowRightLeft,
    Plus,
    TrendingUp,
    FileText
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { useAuth } from '../lib/AuthProvider';
import CurrencySwitcher from '../components/CurrencySwitcher';
import { useNavigate } from 'react-router-dom';
import WorkflowModal from '../components/WorkflowModal';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    Tooltip,
    Cell,
    LineChart,
    Line
} from 'recharts';

const cleanText = (text: string) => {
    if (!text) return text;
    return text
        .replace(/\u0393\u00c7\u00d6/g, "'")
        .replace(/\u0393\u00c7\u00aa/g, "...")
        .replace(/\u0393\u00c7\u00bf/g, '"')
        .replace(/\u0393\u00c7\u00f4/g, '-')
        .replace(/\u0393\u00c7\u00a3/g, '£')
        .replace(/\u0393\u00f2/g, ' ')
        .replace(/\u0393\u00c7\u00fa/g, "'")
        .replace(/\u0393\u00c7\u00ff/g, '"');
};

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [leadsCount, setLeadsCount] = useState(0);
    const [workflowsCount, setWorkflowsCount] = useState(0);
    const [news, setNews] = useState<any[]>([]);
    const [recentShipments, setRecentShipments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFlowModalOpen, setIsFlowModalOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Counts
            const { count: lCount } = await insforge.database
                .from('leads')
                .select('*', { count: 'exact', head: true });
            setLeadsCount(lCount || 0);

            const { count: wCount } = await insforge.database
                .from('workflows')
                .select('*', { count: 'exact', head: true });
            setWorkflowsCount(wCount || 0);

            // Fetch Recent workflows
            const { data: workflows } = await insforge.database
                .from('workflows')
                .select(`id, title, stage, deadline, notes, leads(company, country)`)
                .order('created_at', { ascending: false })
                .limit(5);

            if (workflows) {
                setRecentShipments(workflows.map((w: any) => ({
                    id: w.id,
                    client: w.leads?.company || 'Unknown Client',
                    stage: w.stage,
                    deadline: w.deadline,
                    country: w.leads?.country || 'Global'
                })));
            }

            // Fetch Trade News
            const newsRes = await insforge.database
                .from('trade_news')
                .select('*')
                .order('published_at', { ascending: false })
                .limit(4);

            let newsData = newsRes.data || [];

            // Fallback: If 401/CORS or empty, try Local Cache
            if (newsData.length === 0 || newsRes.error) {
                try {
                    const localRes = await fetch('/trade_news.json');
                    if (localRes.ok) {
                        const localData = await localRes.json();
                        newsData = localData.slice(0, 4);
                    }
                } catch (e) {
                    console.error('Local dashboard news fetch failed:', e);
                }
            }

            // Clean the text dynamically
            const cleanedNews = newsData.map((item: any) => ({
                ...item,
                title: cleanText(item.title)
            }));

            setNews(cleanedNews);

            // Auto-sync if still no news found
            if (newsData.length === 0 && !newsRes.error) {
                insforge.functions.invoke('news-sync').then(() => fetchData());
            }

        } catch (err) {
            console.error("Dashboard Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const marketData = [
        { name: 'Jan', value: 400 },
        { name: 'Feb', value: 300 },
        { name: 'Mar', value: 600 },
        { name: 'Apr', value: 800 },
        { name: 'May', value: 500 },
    ];

    const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

    if (loading && !news.length) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen">
                <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 bg-slate-50 min-h-screen space-y-8">
            {/* Top Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase font-heading">
                        Intelligence <span className="text-indigo-600">Hub</span>
                    </h1>
                    <p className="text-slate-500 font-medium">Welcome back, {user?.email?.split('@')[0]}</p>
                </div>
                <div className="flex items-center gap-3">
                    <CurrencySwitcher />
                    <button
                        onClick={() => setIsFlowModalOpen(true)}
                        className="btn-primary px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        New Transaction
                    </button>
                </div>
            </div>

            {/* Quick Access Tools - Modern Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'New Quote', icon: FileText, color: 'indigo', path: '/quotes', action: 'Draft' },
                    { label: 'Add Lead', icon: Users, color: 'sky', path: '/leads', action: 'Create' },
                    { label: 'Logistics', icon: ArrowRightLeft, color: 'emerald', path: '/workflows', action: 'View' },
                    { label: 'Calculator', icon: Calculator, color: 'amber', path: '/calculator', action: 'Analyze' }
                ].map((tool) => (
                    <button
                        key={tool.label}
                        onClick={() => navigate(tool.path)}
                        className="group card-premium p-6 rounded-[2.5rem] text-left"
                    >
                        <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center ${tool.color === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
                            tool.color === 'sky' ? 'bg-sky-50 text-sky-600' :
                                tool.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                                    'bg-amber-50 text-amber-600'
                            }`}>
                            <tool.icon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{tool.label}</p>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase">{tool.action}</span>
                            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                        </div>
                    </button>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Analytics Column */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Charts Section */}
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-indigo-600" />
                                Market Analytics
                            </h3>
                            <div className="flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                <div className="w-2 h-2 rounded-full bg-sky-400"></div>
                            </div>
                        </div>
                        <div className="h-64 min-h-[256px]">
                            <ResponsiveContainer width="100%" height="100%" debounce={100}>
                                <BarChart data={marketData}>
                                    <XAxis dataKey="name" hide />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                                    />
                                    <Bar dataKey="value" radius={[10, 10, 10, 10]}>
                                        {marketData.map((_entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Stats Cards with Micro-Charts */}
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Leads</p>
                                <h4 className="text-4xl font-black text-slate-900 tracking-tighter">{leadsCount}</h4>
                                <p className="text-emerald-500 text-[10px] font-bold mt-2 flex items-center gap-1">
                                    <Zap className="w-3 h-3" /> +12% this week
                                </p>
                            </div>
                            <div className="w-24 h-16 min-h-[64px]">
                                <ResponsiveContainer width="100%" height="100%" debounce={100}>
                                    <LineChart data={marketData}>
                                        <Line type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Workflows</p>
                                <h4 className="text-4xl font-black text-slate-900 tracking-tighter">{workflowsCount}</h4>
                                <p className="text-sky-500 text-[10px] font-bold mt-2 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> 5 Pending
                                </p>
                            </div>
                            <div className="w-24 h-16 min-h-[64px]">
                                <ResponsiveContainer width="100%" height="100%" debounce={100}>
                                    <LineChart data={marketData}>
                                        <Line type="monotone" dataKey="value" stroke="#0ea5e9" strokeWidth={3} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Shipments Table */}
                    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <h3 className="text-[11px] font-black text-slate-900 tracking-widest uppercase">Ongoing Logistics</h3>
                            <button onClick={() => navigate('/workflows')} className="text-[10px] font-black text-indigo-600 uppercase hover:underline">View All</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-8 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Client</th>
                                        <th className="px-8 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Stage</th>
                                        <th className="px-8 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Deadline</th>
                                        <th className="px-8 py-4"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 font-medium text-sm">
                                    {recentShipments.map((shipment) => (
                                        <tr key={shipment.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-5">
                                                <p className="font-black text-slate-900 truncate max-w-[150px] uppercase text-xs">{shipment.client}</p>
                                                <p className="text-[10px] text-slate-400 font-bold">{shipment.country}</p>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[9px] font-black uppercase tracking-tighter">
                                                    {shipment.stage}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 text-slate-500 font-bold text-xs">{shipment.deadline}</td>
                                            <td className="px-8 py-5 text-right">
                                                <button
                                                    onClick={() => navigate('/workflows')}
                                                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                                                >
                                                    <ArrowRight className="w-4 h-4 text-slate-400" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Trade Feed */}
                <div className="space-y-8">
                    <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                            <Rss className="w-24 h-24" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                                    <Rss className="w-4 h-4 text-sky-400" />
                                    Trade Feed
                                </h3>
                                <span className="bg-sky-500 px-2 py-0.5 rounded text-[8px] font-black uppercase">Live</span>
                            </div>

                            <div className="space-y-6">
                                {news.map((item, i) => (
                                    <div key={i} className="space-y-2 group/item cursor-pointer">
                                        <div className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                                            <p className="text-[10px] font-black text-sky-400 uppercase tracking-tighter">Notification</p>
                                        </div>
                                        <p className="text-sm font-bold leading-tight group-hover/item:text-sky-300 transition-colors">
                                            {item.title}
                                        </p>
                                        <p className="text-[10px] text-slate-500 font-medium">
                                            {new Date(item.published_at).toLocaleDateString(undefined, {
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => navigate('/updates')}
                                className="px-6 py-2 bg-sky-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-sky-600 transition-all flex items-center gap-2 group shadow-lg shadow-sky-100"
                            >
                                Enter Intelligence Feed
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>

                    {/* Quick Profile/Security Card */}
                    <div className="bg-indigo-600 p-8 rounded-[3rem] text-white shadow-xl shadow-indigo-200">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                <UserCheck className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Identity Verified</p>
                                <h4 className="text-lg font-black tracking-tight">{user?.email?.split('@')[0]}</h4>
                            </div>
                        </div>
                        <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/5 space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-black uppercase">
                                <span className="opacity-60">Security Level</span>
                                <span className="text-emerald-300">Maximum</span>
                            </div>
                            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                                <div className="w-full h-full bg-emerald-400"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <WorkflowModal
                isOpen={isFlowModalOpen}
                onClose={() => setIsFlowModalOpen(false)}
                onSuccess={fetchData}
            />
        </div>
    );
}
