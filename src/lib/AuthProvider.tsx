import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { insforge } from './insforge';

type AuthContextType = {
    user: any | null;
    loading: boolean;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    signOut: async () => { },
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Check native session
        const checkSession = async () => {
            try {
                // Ensure custom token is attached to SDK headers if it exists
                const token = localStorage.getItem('custom_auth_token');
                if (token) {
                    insforge.getHttpClient().setAuthToken(token);
                }

                const { data } = await insforge.auth.getCurrentUser();
                if (data?.user) {
                    setUser(data.user);
                    setLoading(false);
                    return;
                }

                // 2. Check custom session (Edge Functions)
                const customUser = localStorage.getItem('custom_auth_user');

                if (customUser) {
                    setUser(JSON.parse(customUser));
                }
            } catch (err) {
                console.error('Session check error:', err);
            } finally {
                setLoading(false);
            }
        };

        checkSession();

        // Native auth change listener
        if (typeof (insforge.auth as any).onAuthStateChange === 'function') {
            const { data } = (insforge.auth as any).onAuthStateChange((_event: any, session: any) => {
                if (session?.user) setUser(session.user);
            });
            return () => {
                if (data?.subscription) data.subscription.unsubscribe();
            };
        }
    }, []);

    const signOut = async () => {
        try {
            await insforge.auth.signOut();
        } catch (err) {
            console.error('SignOut error:', err);
        } finally {
            localStorage.removeItem('custom_auth_token');
            localStorage.removeItem('custom_auth_user');
            setUser(null);
            window.location.href = '/';
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
