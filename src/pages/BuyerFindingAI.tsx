import { motion } from 'framer-motion';
import { Sparkles, Bot, ArrowRight } from 'lucide-react';

export default function BuyerFindingAI() {
    return (
        <div className="p-4 md:p-8 min-h-[calc(100vh-120px)] flex items-center justify-center">
            <div className="max-w-2xl w-full text-center space-y-8">
                {/* Visual Elements */}
                <div className="relative inline-block">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="w-24 h-24 bg-sky-500/10 rounded-3xl flex items-center justify-center border border-sky-500/20"
                    >
                        <Bot className="w-12 h-12 text-sky-500" />
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="absolute -top-2 -right-2 bg-amber-500 text-white p-2 rounded-xl shadow-lg"
                    >
                        <Sparkles className="w-4 h-4" />
                    </motion.div>
                </div>

                {/* Content */}
                <div className="space-y-4">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight"
                    >
                        Buyer Finding AI
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-lg text-slate-500 max-w-md mx-auto"
                    >
                        We're building an advanced AI engine to help you discover and connect with high-intent global buyers automatically.
                    </motion.p>
                </div>

                {/* Status Badge */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-full text-sm font-medium"
                >
                    <div className="w-2 h-2 bg-sky-500 rounded-full animate-pulse" />
                    Coming Soon
                </motion.div>

                {/* Feature Preview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12">
                    {[
                        {
                            title: "Smart Matching",
                            desc: "AI-driven identification of buyers matching your product profile."
                        },
                        {
                            title: "Automated Outreach",
                            desc: "Personalized communication flows to engage potential leads."
                        }
                    ].map((feature, i) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.8 + (i * 0.1) }}
                            className="p-6 bg-white border border-slate-200 rounded-2xl text-left hover:border-sky-500/30 transition-colors group"
                        >
                            <h3 className="font-bold text-slate-900 group-hover:text-sky-600 transition-colors flex items-center justify-between">
                                {feature.title}
                                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">{feature.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
