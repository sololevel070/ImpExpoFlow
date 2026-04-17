import { createClient } from 'npm:@insforge/sdk';

export default async function (req: Request): Promise<Response> {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
        const { googleToken } = await req.json();

        // In production: verify with Google
        // For now, we assume frontend provides a verified email or we mock it
        // A real implementation would fetch from: https://oauth2.googleapis.com/tokeninfo?id_token=...
        const userEmail = "mocked-google-user@example.com"; // Placeholder
        const userName = "Google User";

        const url = Deno.env.get('INSFORGE_URL') || Deno.env.get('SUPABASE_URL') || Deno.env.get('OSS_HOST') || Deno.env.get('INSFORGE_INTERNAL_URL');
        const key = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('API_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!url || !key) {
            console.error('Config missing:', { hasUrl: !!url, hasKey: !!key });
            throw new Error('Missing configuration');
        }

        const client = createClient({ baseUrl: url, anonKey: key });

        // 1. Check user
        const { data: user } = await client.database
            .from('users')
            .select('*')
            .eq('email', userEmail)
            .maybeSingle();

        let targetUser = user;

        if (!user) {
            // 2. Create user
            const { data: newUser, error: createError } = await client.database
                .from('users')
                .insert({
                    id: crypto.randomUUID(),
                    email: userEmail,
                    name: userName,
                    is_verified: true,
                    provider: 'google'
                })
                .select()
                .single();

            if (createError) throw createError;
            targetUser = newUser;
        }

        const token = btoa(JSON.stringify({ id: targetUser.id, email: targetUser.email, provider: 'google', ts: Date.now() }));

        return new Response(JSON.stringify({ success: true, token, user: targetUser }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}
