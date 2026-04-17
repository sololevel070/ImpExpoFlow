import { memo, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from './components/BottomNav';
import Logo from './components/Logo';
import {
    LayoutDashboard, Users, ArrowRightLeft, Bot, Rss,
    LogOut, X, Calculator, FileText, CreditCard, Printer
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Workflows from './pages/Workflows';
import CalculatorPage from './pages/Calculator';
import Quotes from './pages/Quotes';
import Invoices from './pages/Invoices';
import PreshipmentInvoice from './pages/PreshipmentInvoice';
import { useAuth } from './lib/AuthProvider';
import Auth from './pages/Auth';
import BuyerFindingAI from './pages/BuyerFindingAI';
import Updates from './pages/Updates';

const Sidebar = memo(function Sidebar({ onClose }: { onClose?: () => void }) {
    const location = useLocation();
    const { signOut } = useAuth();

    const sections = [
        {
            title: 'Operations',
            items: [
                { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
                { label: 'Trade Updates', path: '/updates', icon: Rss },
                { label: 'Leads CRM', path: '/leads', icon: Users },
                { label: 'Workflows', path: '/workflows', icon: ArrowRightLeft },
                { label: 'Buyer Finding AI', path: '/buyer-finding-ai', icon: Bot },
            ]
        },
        {
            title: 'Trade Finance',
            items: [
                { label: 'Cost Engine', path: '/calculator', icon: Calculator },
                { label: 'Quotes', path: '/quotes', icon: FileText },
                { label: 'Invoices', path: '/invoices', icon: CreditCard },
                { label: 'Preshipment Inv.', path: '/preshipment', icon: Printer },
            ]
        }
    ];

    return (
        <div className="w-64 bg-[#0f172a] h-full flex flex-col z-20 border-r border-slate-800">
            <div className="p-6 flex items-center justify-between border-b border-slate-800">
                <Link to="/dashboard" className="flex items-center gap-3 group">
                    <Logo variant="dark" className="group-hover:scale-105 transition-transform" />
                </Link>
                {onClose && (
                    <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-6 px-3">
                {sections.map((section) => (
                    <div key={section.title}>
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-3">{section.title}</div>
                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname === item.path;
                                return (
                                    <button
                                        key={item.path}
                                        onClick={onClose}
                                        className="w-full text-left"
                                    >
                                        <Link
                                            to={item.path}
                                            onClick={onClose}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium text-sm
                                ${isActive
                                                    ? 'bg-[#4f6bff]/20 text-[#4f6bff] border border-[#4f6bff]/30 shadow-lg shadow-[#4f6bff]/10'
                                                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-transparent'
                                                }`}
                                        >
                                            <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-[#4f6bff]' : 'text-slate-500'}`} />
                                            <span className="flex-1">{item.label}</span>
                                        </Link>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={() => signOut()}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest group"
                >
                    <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Sign Out
                </button>
            </div>
        </div>
    );
});

function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();

    if (loading) return (
        <div className="h-[100dvh] bg-slate-950 flex flex-col items-center justify-center gap-4 overflow-hidden text-white">
            <div className="w-12 h-12 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin"></div>
            <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest animate-pulse">Initializing Secure Protocol...</p>
        </div>
    );

    if (!user) return <Navigate to="/" state={{ from: location }} replace />;

    return (
        <div className="h-[100dvh] w-screen overflow-hidden bg-slate-50 flex flex-col md:flex-row">
            <div className="hidden md:block h-full">
                <Sidebar />
            </div>

            <div className="md:hidden flex-none bg-[#0f172a] flex justify-between items-center p-4 z-30 shadow-lg border-b border-slate-800">
                <Link to="/dashboard" className="flex items-center gap-3">
                    <Logo variant="dark" className="h-6" />
                </Link>
                <div></div>
            </div>

            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm p-4 flex justify-start"
                    >
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="w-64 h-full"
                            onClick={e => e.stopPropagation()}
                        >
                            <Sidebar onClose={() => setMobileMenuOpen(false)} />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="flex-1 relative overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto pb-24 md:pb-6 custom-scrollbar">
                    <AnimatePresence>
                        <motion.div
                            key={location.pathname}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="min-h-full"
                        >
                            {children}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <BottomNav onMoreClick={() => setMobileMenuOpen(true)} />
            </main>
        </div>
    );
}

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Auth />} />
                <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
                <Route path="/updates" element={<ProtectedLayout><Updates /></ProtectedLayout>} />
                <Route path="/leads" element={<ProtectedLayout><Leads /></ProtectedLayout>} />
                <Route path="/workflows" element={<ProtectedLayout><Workflows /></ProtectedLayout>} />
                <Route path="/buyer-finding-ai" element={<ProtectedLayout><BuyerFindingAI /></ProtectedLayout>} />
                <Route path="/calculator" element={<ProtectedLayout><CalculatorPage /></ProtectedLayout>} />
                <Route path="/quotes" element={<ProtectedLayout><Quotes /></ProtectedLayout>} />
                <Route path="/invoices" element={<ProtectedLayout><Invoices /></ProtectedLayout>} />
                <Route path="/preshipment" element={<ProtectedLayout><PreshipmentInvoice /></ProtectedLayout>} />
            </Routes>
        </Router>
    );
}

export default App;
