import { createClient } from 'npm:@insforge/sdk';

export default async function (req: Request): Promise<Response> {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
        const { email } = await req.json();

        if (!email) throw new Error('Email is required');

        const url = Deno.env.get('INSFORGE_URL') || Deno.env.get('SUPABASE_URL') || Deno.env.get('OSS_HOST') || Deno.env.get('INSFORGE_INTERNAL_URL');
        const key = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('API_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!url || !key) {
            console.error('Config missing:', { hasUrl: !!url, hasKey: !!key });
            throw new Error('Missing configuration');
        }

        const client = createClient({ baseUrl: url, anonKey: key });

        // Generate new OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        const { error: updateError } = await client.database
            .from('users')
            .update({ otp, otp_expiry: otpExpiry.toISOString() })
            .eq('email', email);

        if (updateError) throw updateError;

        // Send email via direct Resend API call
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
                        subject: 'Your new verification code',
                        html: `
                            <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
                                <h2 style="color: #4f6bff;">New Verification Code</h2>
                                <p>Your new verification code is:</p>
                                <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; color: #0f172a;">${otp}</div>
                                <p>This code expires in 10 minutes.</p>
                            </div>
                        `
                    })
                });

                if (!resendResponse.ok) {
                    const errorText = await resendResponse.text();
                    console.error('Resend API error:', errorText);
                } else {
                    console.log('Resend verification email sent via Resend API');
                }
            } catch (err) {
                console.error('Failed to call Resend API:', err);
            }
        } else {
            console.error('RESEND_API_KEY not found in environment');
        }

        return new Response(JSON.stringify({ success: true, message: 'OTP resent' }), {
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
