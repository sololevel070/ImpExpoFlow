import { createClient } from '@insforge/sdk';
import dotenv from 'dotenv';
dotenv.config();

const client = createClient({
    baseUrl: process.env.VITE_INSFORGE_URL,
    anonKey: process.env.VITE_INSFORGE_ANON_KEY
});

async function run() {
    const { data: { session } } = await client.auth.getSession();
    console.log('Session user ID:', session?.user?.id);

    const { data, error } = await client.database.from('leads').insert([{
        name: 'Test Lead',
        email: 'test@example.com',
        company: 'Test Co',
        country: 'US',
        status: 'Inquiry',
        notes: 'Test',
        user_id: 'test-id' // Using a dummy ID to see if RLS or foreign key fails
    }]);

    if (error) {
        console.error('Insert error:', JSON.stringify(error, null, 2));
    } else {
        console.log('Inserted successfully:', data);
    }
}
run();
