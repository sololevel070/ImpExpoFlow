import { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import {
    Rss,
    Globe,
    Filter,
    Zap,
    AlertTriangle,
    CheckCircle2,
    TrendingUp,
    ExternalLink,
    RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['All', 'Policy', 'Restriction', 'Logistics', 'Market', 'General'];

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

export default function Updates() {
    const [news, setNews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [syncing, setSyncing] = useState(false);
    const [syncMessage, setSyncMessage] = useState<string | null>(null);

    const fetchNews = async () => {
        setLoading(true);
        try {
            let query = insforge.database
                .from('trade_news')
                .select('*')
                .order('published_at', { ascending: false });

            if (filter !== 'All') {
                query = query.eq('category', filter);
            }

            const { data, error } = await query;

            let newsItems = data || [];

            if (error) {
                console.error('Error fetching news:', error);
                const localRes = await fetch('/trade_news.json');
                if (localRes.ok) {
                    const localData = await localRes.json();
                    newsItems = filter === 'All' ? localData : localData.filter((i: any) => i.category === filter);
                }
            }

            // Clean the text dynamically
            const cleanedNews = newsItems.map((item: any) => ({
                ...item,
                title: cleanText(item.title),
                description: cleanText(item.description),
                why_it_matters: cleanText(item.why_it_matters)
            }));

            setNews(cleanedNews);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        setSyncing(true);
        setSyncMessage(null);
        try {
            const { data } = await insforge.functions.invoke('news-sync');
            const count = data?.saved || 0;
            setSyncMessage(count > 0 ? `Successfully updated ${count} items` : 'Feed is up to date');
            await fetchNews();
        } catch (err) {
            console.error('Sync failed:', err);
            setSyncMessage('Sync failed');
        } finally {
            setSyncing(false);
            setTimeout(() => setSyncMessage(null), 3000);
        }
    };

    useEffect(() => {
        fetchNews();
    }, [filter]);

    const getImpactIcon = (type: string) => {
        switch (type) {
            case 'Positive': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
            case 'Negative': return <AlertTriangle className="w-4 h-4 text-rose-500" />;
            case 'Operational': return <Zap className="w-4 h-4 text-sky-500" />;
            default: return <TrendingUp className="w-4 h-4 text-slate-400" />;
        }
    };

    const getCategoryStyles = (cat: string) => {
        switch (cat) {
            case 'Policy': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Restriction': return 'bg-rose-100 text-rose-700 border-rose-200';
            case 'Logistics': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'Market': return 'bg-sky-100 text-sky-700 border-sky-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="p-4 md:p-8 bg-white min-h-screen">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-sky-500 rounded-2xl shadow-lg shadow-sky-200">
                                <Rss className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
                                Trade <span className="text-sky-500">Intelligence</span>
                            </h1>
                        </div>
                        <p className="text-slate-500 font-medium ml-12">Global monitoring of trade policies, Logistics, and market shifts.</p>
                    </div>

                    <div className="flex flex-col items-end gap-2 relative">
                        <button
                            onClick={handleSync}
                            disabled={syncing}
                            className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50 group shadow-lg"
                        >
                            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`} />
                            {syncing ? 'Syncing...' : 'Sync Now'}
                        </button>

                        <AnimatePresence>
                            {syncMessage && (
                                <motion.p
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className={`absolute top-full right-0 mt-2 text-[10px] font-black uppercase tracking-tighter whitespace-nowrap ${syncMessage === 'Feed is up to date' ? 'text-sky-600' : 'text-emerald-600'}`}
                                >
                                    {syncMessage}
                                </motion.p>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 overflow-x-auto pb-4 custom-scrollbar">
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                        <Filter className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Filters:</span>
                    </div>
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border whitespace-nowrap
                                ${filter === cat
                                    ? 'bg-sky-500 text-white border-sky-600 shadow-md shadow-sky-100'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:bg-sky-50'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* News Feed */}
                {loading && !news.length ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[1, 2, 4, 6].map(i => (
                            <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-[2.5rem]"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <AnimatePresence mode="popLayout">
                            {news.map((item) => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    key={item.id || item.url}
                                    className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-sky-100 transition-all overflow-hidden flex flex-col pt-6"
                                >
                                    <div className="px-8 space-y-4 flex-1">
                                        <div className="flex justify-between items-start">
                                            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${getCategoryStyles(item.category)}`}>
                                                {item.category}
                                            </div>
                                            <div className="flex flex-col items-end gap-1 text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <Globe className="w-3 h-3" />
                                                    <span className="text-[10px] font-bold uppercase">{item.source_name}</span>
                                                </div>
                                                <span className="text-[9px] font-medium opacity-60">
                                                    {new Date(item.published_at).toLocaleDateString(undefined, {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        </div>

                                        <h3 className="text-xl font-black text-slate-900 leading-tight group-hover:text-sky-600 transition-colors">
                                            {item.title}
                                        </h3>

                                        <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">
                                            {item.description}
                                        </p>

                                        {item.why_it_matters && (
                                            <div className="p-4 bg-sky-50 rounded-2xl border border-sky-100/50 space-y-1">
                                                <p className="text-[9px] font-black text-sky-600 uppercase tracking-widest">Intelligence Insight</p>
                                                <p className="text-xs text-slate-600 font-medium leading-relaxed italic">
                                                    "{item.why_it_matters}"
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-8 px-8 py-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-xl border border-slate-100">
                                                {getImpactIcon(item.impact_type)}
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Impact Level</p>
                                                <p className="text-[10px] font-black text-slate-900 uppercase">{item.impact_type}</p>
                                            </div>
                                        </div>

                                        <a
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-3 bg-white text-slate-400 hover:text-sky-500 hover:border-sky-200 border border-slate-100 rounded-2xl transition-all hover:scale-110 active:scale-95 shadow-sm"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}
