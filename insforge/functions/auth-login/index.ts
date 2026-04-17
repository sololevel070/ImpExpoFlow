import { createClient } from 'npm:@insforge/sdk';
import * as bcrypt from 'npm:bcryptjs';

export default async function (req: Request): Promise<Response> {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
        const { email, password } = await req.json();

        const url = Deno.env.get('INSFORGE_URL') || Deno.env.get('SUPABASE_URL') || Deno.env.get('OSS_HOST') || Deno.env.get('INSFORGE_INTERNAL_URL');
        const key = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('API_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!url || !key) {
            console.error('Config missing:', { hasUrl: !!url, hasKey: !!key });
            throw new Error('Missing configuration');
        }

        const client = createClient({ baseUrl: url, anonKey: key });

        // 1. Fetch user
        const { data: user, error: fetchError } = await client.database
            .from('users')
            .select('*')
            .eq('email', email)
            .maybeSingle();

        if (fetchError || !user) {
            return new Response(JSON.stringify({ error: 'User not found' }), {
                status: 404,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        // 2. Check password
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return new Response(JSON.stringify({ error: 'Incorrect password' }), {
                status: 401,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        // 3. Check verification
        if (!user.is_verified) {
            // Generate new OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

            await client.database
                .from('users')
                .update({ otp, otp_expiry: otpExpiry.toISOString() })
                .eq('id', user.id);

            // Send email
            await client.emails.send({
                to: email,
                subject: 'Verify your ImExpoFlow account',
                html: `
                    <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
                        <h2 style="color: #4f6bff;">Verification Required</h2>
                        <p>Your new verification code is:</p>
                        <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; color: #0f172a;">${otp}</div>
                        <p>This code expires in 10 minutes.</p>
                    </div>
                `
            });

            return new Response(JSON.stringify({ error: 'EMAIL_NOT_VERIFIED' }), {
                status: 403,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        // 4. In a real production system, you would sign a JWT here.
        // For this implementation, we return the user data and a session identifier.
        const token = btoa(JSON.stringify({ id: user.id, email: user.email, ts: Date.now() }));

        return new Response(JSON.stringify({ success: true, token, user }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}
