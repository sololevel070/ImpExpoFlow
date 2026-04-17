import { createClient } from 'npm:@insforge/sdk';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export default async function (req: Request): Promise<Response> {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const url = Deno.env.get('INSFORGE_URL') || Deno.env.get('SUPABASE_URL') || Deno.env.get('OSS_HOST');
        const key = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('API_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        if (!url || !key) throw new Error('Missing configuration');

        const client = createClient(url, key);

        // Mocking an RSS/API response for trade news
        const mockNewsSources = [
            {
                title: "EU to Impose New Tariffs on Electric Vehicle Imports",
                description: "The European Commission has announced a plan to implement provisional duties on Chinese-made electric vehicles, citing unfair subsidies.",
                source_name: "Reuters",
                url: "https://www.reuters.com/business/autos/eu-to-impose-provisional-duties-on-chinese-evs-2024-06-12/",
                category: "Policy",
                impact_type: "Negative",
                why_it_matters: "This could signal a wider trade conflict and impact global EV supply chains, increasing costs for importers."
            },
            {
                title: "India and UK Near Completion of Landmark Free Trade Agreement",
                description: "Negotiators from both countries report significant progress in the latest round of talks, focusing on services and investment protection.",
                source_name: "Financial Times",
                url: "https://www.ft.com/content/india-uk-trade-talks-progress",
                category: "Market",
                impact_type: "Positive",
                why_it_matters: "Opening up one of the world's fastest-growing markets provides major opportunities for British exporters."
            },
            {
                title: "Major Congestion Reported at Singapore Transshipment Hub",
                description: "Increased vessel arrivals and equipment shortages are causing significant delays at the world's busiest container transshipment port.",
                source_name: "Lloyd's List",
                url: "https://lloydslist.maritimeintelligence.informa.com/LL1149454/Singapore-port-congestion-hits-record-highs",
                category: "Logistics",
                impact_type: "Operational",
                why_it_matters: "Logistics delays in Singapore can ripple across global routes, requiring shippers to adjust lead times and inventory strategy."
            },
            {
                title: "New Sustainability Reporting Rules for Importers in the US",
                description: "The SEC is finalizing rules that would require greater transparency from importers on their supply chain carbon footprint.",
                source_name: "WSJ",
                url: "https://www.wsj.com/articles/sec-climate-disclosure-rules-importers",
                category: "Policy",
                impact_type: "Operational",
                why_it_matters: "Increased compliance overhead for importers; requires tighter integration with global suppliers."
            }
        ];

        const results = [];
        for (const item of mockNewsSources) {
            const { data, error } = await client
                .from('trade_news')
                .upsert({
                    ...item,
                    published_at: new Date().toISOString()
                }, { onConflict: 'url' })
                .select()

            if (error) {
                console.error(`Error upserting ${item.title}:`, error)
            } else {
                results.push(data)
            }
        }

        return new Response(
            JSON.stringify({ message: "Sync complete", count: results.length }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error: any) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
}
