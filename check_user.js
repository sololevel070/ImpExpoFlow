import { createClient } from '@insforge/sdk';

const url = "https://8qvsrh46.ap-southeast.insforge.app";
const key = "ik_c9dabd3a3d9d5ca28cdf95211f71113c"; // ANON KEY

const client = createClient({ baseUrl: url, anonKey: key });

async function checkUser() {
    const { data: user, error } = await client.database
        .from('users')
        .select('*')
        .eq('email', 'koradiasagar007@gmail.com')
        .maybeSingle();

    console.log("User:", user);
    console.log("Error:", error);
}

checkUser();
