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
        const body = await req.json();
        const { email, password, name } = body;

        // 1. Validate
        if (!email || !password) throw new Error('Email and password are required');
        if (password.length < 6) throw new Error('Password too short (min 6 chars)');

        const url = Deno.env.get('INSFORGE_URL') || Deno.env.get('SUPABASE_URL') || Deno.env.get('OSS_HOST') || Deno.env.get('INSFORGE_INTERNAL_URL');
        const key = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('API_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!url || !key) {
            console.error('Config missing:', { hasUrl: !!url, hasKey: !!key });
            throw new Error('Missing configuration');
        }

        const client = createClient({ baseUrl: url, anonKey: key });

        // 2. Check if user exists
        const { data: existingUser } = await client.database
            .from('users')
            .select('email')
            .eq('email', email)
            .maybeSingle();

        if (existingUser) throw new Error('Email already registered');

        // 3. Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // 4. Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min

        // 5. Create user in native auth and custom table
        const { error: authError } = await client.auth.signUp({ email, password });
        if (authError) throw new Error(`Auth error: ${authError.message}`);

        await client.database.from('users').insert({
            email,
            password: passwordHash,
            name,
            otp,
            otp_expiry: otpExpiry.toISOString(),
            is_verified: false
        });

        // 6. Send email via direct Resend API call
        const resendKey = Deno.env.get('RESEND_API_KEY');
        if (resendKey) {
            try {
                const resendResponse = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${resendKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        from: 'ImExpoFlow <auth@clearnestcalculator.site>',
                        to: email,
                        subject: 'Verify your ImExpoFlow account',
                        html: `
                            <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
                                <h2 style="color: #4f6bff;">Welcome to ImExpoFlow!</h2>
                                <p>Your verification code is:</p>
                                <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; color: #0f172a;">${otp}</div>
                                <p>This code expires in 10 minutes.</p>
                                <p style="font-size: 12px; color: #64748b; margin-top: 40px;">If you didn't request this, you can safely ignore this email.</p>
                            </div>
                        `
                    })
                });

                if (!resendResponse.ok) {
                    const errorText = await resendResponse.text();
                    console.error('Resend API error:', errorText);
                } else {
                    console.log('Verification email sent via Resend API');
                }
            } catch (err) {
                console.error('Failed to call Resend API:', err);
            }
        } else {
            console.error('RESEND_API_KEY not found in environment');
        }

        return new Response(JSON.stringify({ success: true, message: 'OTP sent to email' }), {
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
