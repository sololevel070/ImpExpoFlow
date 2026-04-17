import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Users, Calculator, MoreHorizontal
} from 'lucide-react';

interface BottomNavProps {
    onMoreClick: () => void;
}

export default memo(function BottomNav({ onMoreClick }: BottomNavProps) {
    const navItems = [
        { label: 'Home', path: '/', icon: LayoutDashboard },
        { label: 'CRM', path: '/leads', icon: Users },
        { label: 'Trade', path: '/calculator', icon: Calculator },
    ];

    const activeCls = "text-sky-500 bg-sky-50/50 rounded-xl";
    const inactiveCls = "text-slate-400";

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-200/60 pb-safe-area px-2 z-40">
            <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center gap-1.5 px-4 py-2 transition-all active:scale-95 ${isActive ? activeCls : inactiveCls}`
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
                            {item.label}
                        </span>
                    </NavLink>
                ))}

                <button
                    onClick={onMoreClick}
                    className="flex flex-col items-center justify-center gap-1.5 px-4 py-2 text-slate-400 active:scale-95 transition-all"
                >
                    <MoreHorizontal className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase tracking-wider leading-none">More</span>
                </button>
            </div>
        </nav>
    );
});
