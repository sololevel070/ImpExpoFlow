import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthProvider';
import { insforge } from '../lib/insforge';
import Logo from '../components/Logo';
import { Mail, KeyRound, ArrowRight, ShieldCheck, RefreshCw, User } from 'lucide-react';

export default function Auth() {
    const { user, loading: authLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [needsVerification, setNeedsVerification] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [resendTimer, setResendTimer] = useState(0);

    useEffect(() => {
        let interval: any;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    if (authLoading) return null;
    if (user) return <Navigate to="/dashboard" replace />;

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (isSignUp) {
                if (password !== confirmPassword) {
                    setError('Passwords do not match.');
                    setLoading(false);
                    return;
                }
                const { data, error } = await insforge.functions.invoke('auth-signup', {
                    body: { email, password, name }
                });

                if (error) throw error;
                if (data.error) throw new Error(data.error);

                setNeedsVerification(true);
                setResendTimer(60); // 1 minute cooldown
            } else {
                const { data, error } = await insforge.functions.invoke('auth-login', {
                    body: { email, password }
                });

                if (error) throw error;
                if (data.error === 'EMAIL_NOT_VERIFIED') {
                    setNeedsVerification(true);
                    setResendTimer(60);
                    return;
                }
                if (data.error) throw new Error(data.error);

                // Success
                if (data.token) {
                    // Set token for standard SDK calls if possible
                    insforge.getHttpClient().setAuthToken(data.token);
                    // For persistence, we might need manual storage since we're bypassing native SDK persistence
                    localStorage.setItem('custom_auth_token', data.token);
                    localStorage.setItem('custom_auth_user', JSON.stringify(data.user));
                    window.location.reload(); // Quick way to trigger AuthProvider session change
                }
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const { data, error } = await insforge.functions.invoke('auth-verify-otp', {
                body: { email, otp }
            });
            if (error) throw error;
            if (data.error) throw new Error(data.error);

            // Verified! Now redirect to login or login automatically
            setNeedsVerification(false);
            setIsSignUp(false);
            setError(null);
            // Optionally auto-login here by calling auth-login
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (resendTimer > 0) return;
        setLoading(true);
        try {
            const { error } = await insforge.functions.invoke('auth-resend-otp', {
                body: { email }
            });
            if (error) throw error;
            setResendTimer(60);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (needsVerification) {
        return (
            <div className="h-[100dvh] w-full bg-slate-50 overflow-y-auto custom-scrollbar">
                <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                    <div className="sm:mx-auto sm:w-full sm:max-w-md">
                        <div className="flex justify-center">
                            <Logo variant="light" className="h-12" />
                        </div>
                        <h2 className="mt-6 text-center text-3xl font-black text-slate-900 uppercase tracking-tighter">
                            Verify <span className="text-[#4f6bff]">Identity</span>
                        </h2>
                        <p className="mt-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest px-8 leading-relaxed">
                            We've sent a 6-digit verification code to <br />
                            <span className="text-slate-600 font-black">{email}</span>
                        </p>
                    </div>

                    <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                        <div className="bg-white py-8 px-4 shadow-2xl sm:rounded-3xl sm:px-10 border border-slate-100 mx-4 sm:mx-0">
                            <form className="space-y-6" onSubmit={handleVerifyOtp}>
                                {error && (
                                    <div className="p-4 rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold border border-rose-100 flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4 shrink-0" />
                                        {error}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Verification Code</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <KeyRound className="h-4 w-4 text-slate-300" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            maxLength={6}
                                            autoFocus
                                            placeholder="000000"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                            className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xl font-mono tracking-[0.5em] focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all placeholder:text-slate-200 text-center"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || otp.length < 6}
                                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-30"
                                >
                                    {loading ? 'Verifying...' : 'Verify & Continue'}
                                    <ArrowRight className="w-4 h-4" />
                                </button>

                                <div className="flex flex-col items-center gap-4 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleResendOtp}
                                        disabled={resendTimer > 0 || loading}
                                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-sky-600 hover:text-sky-500 disabled:text-slate-300 transition-colors"
                                    >
                                        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                                        {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : 'Resend Verification Code'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setNeedsVerification(false)}
                                        className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
                                    >
                                        Change Email / Back to Login
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[100dvh] w-full bg-slate-50 overflow-y-auto custom-scrollbar">
            <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="flex justify-center transition-transform hover:scale-105 duration-300">
                        <Logo variant="light" className="h-12" />
                    </div>
                    <h2 className="mt-6 text-center text-3xl font-black text-slate-900 uppercase tracking-tighter">
                        Enterprise <span className="text-[#4f6bff]">Access</span>
                    </h2>
                    <p className="mt-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Your complete trade logistics and CRM platform
                    </p>
                </div>

                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white py-8 px-4 shadow-2xl sm:rounded-3xl sm:px-10 border border-slate-100 mx-4 sm:mx-0">
                        <form className="space-y-6" onSubmit={handleAuth}>
                            {error && (
                                <div className="p-4 rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold border border-rose-100 flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 shrink-0" />
                                    {error}
                                </div>
                            )}

                            {isSignUp && (
                                <div className="animate-in slide-in-from-top-2 duration-300">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <User className="h-4 w-4 text-slate-300" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all placeholder:text-slate-300"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email address</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Mail className="h-4 w-4 text-slate-300" />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all placeholder:text-slate-300"
                                        placeholder="name@company.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <KeyRound className="h-4 w-4 text-slate-300" />
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all placeholder:text-slate-300"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            {isSignUp && (
                                <div className="animate-in slide-in-from-top-2 duration-300">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Confirm Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <KeyRound className="h-4 w-4 text-slate-200" />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all placeholder:text-slate-300"
                                            placeholder="Repeat your password"
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-30 group"
                                >
                                    {loading ? 'Processing...' : (isSignUp ? 'Initialize Account' : 'Sign In')}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>

                            <div className="mt-8">
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-slate-100"></div>
                                    </div>
                                    <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest">
                                        <span className="px-2 bg-white text-slate-300">Or continue with</span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            setLoading(true);
                                            try {
                                                const { error } = await insforge.auth.signInWithOAuth({
                                                    provider: 'google',
                                                    redirectTo: window.location.origin
                                                });
                                                if (error) throw error;
                                            } catch (err: any) {
                                                setError(err.message);
                                            } finally {
                                                setLoading(false);
                                            }
                                        }}
                                        className="w-full inline-flex justify-center py-4 px-4 border border-slate-200 rounded-2xl shadow-sm bg-white text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all"
                                    >
                                        <svg className="w-4 h-4 mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                        </svg>
                                        Google ID
                                    </button>
                                </div>
                            </div>

                            <div className="text-center pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsSignUp(!isSignUp)}
                                    className="text-[10px] font-black text-sky-600 hover:text-sky-500 uppercase tracking-widest transition-colors"
                                >
                                    {isSignUp ? "Already have an account? Sign in" : "Need account access? Sign up"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
