import { createClient } from 'npm:@insforge/sdk';

export default async function (req: Request): Promise<Response> {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
        const { email, otp } = await req.json();

        if (!email || !otp) throw new Error('Email and OTP are required');

        const url = Deno.env.get('INSFORGE_URL') || Deno.env.get('SUPABASE_URL') || Deno.env.get('OSS_HOST') || Deno.env.get('INSFORGE_INTERNAL_URL');
        const key = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('API_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!url || !key) {
            console.error('Config missing:', { hasUrl: !!url, hasKey: !!key });
            throw new Error('Missing configuration');
        }

        const client = createClient({ baseUrl: url, anonKey: key });

        // 1. Check user exists and OTP
        const { data: user, error: fetchError } = await client.database
            .from('users')
            .select('id, otp, otp_expiry')
            .eq('email', email)
            .maybeSingle();

        if (fetchError || !user) throw new Error('User not found');
        if (user.otp !== otp) throw new Error('Invalid OTP');

        const expiry = new Date(user.otp_expiry);
        if (expiry < new Date()) throw new Error('OTP expired');

        // 2. Mark as verified
        const { error: updateError } = await client.database
            .from('users')
            .update({
                is_verified: true,
                otp: null,
                otp_expiry: null
            })
            .eq('id', user.id);

        if (updateError) throw updateError;

        return new Response(JSON.stringify({ success: true, message: 'Account verified' }), {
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
