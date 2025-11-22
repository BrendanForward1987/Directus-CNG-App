import fetch from 'node-fetch';

const DIRECTUS_URL = 'http://localhost:8055';
const EMAIL = 'admin@example.com';
const PASSWORD = 'root';

async function checkFields() {
    try {
        // Login
        const loginRes = await fetch(`${DIRECTUS_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
        });
        const loginData = await loginRes.json();
        const token = loginData.data.access_token;

        const res = await fetch(`${DIRECTUS_URL}/fields/policies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (!data.data) {
            console.error('Failed to fetch fields:', data);
            return;
        }

        const fields = data.data.map(f => f.field);
        console.log('Fields in policies:', fields);

        if (!fields.includes('date_created')) {
            console.error('❌ date_created field is MISSING!');
        } else {
            console.log('✅ date_created field exists.');
        }

        // Also check the items to see if they have date_created
        const itemsRes = await fetch(`${DIRECTUS_URL}/items/policies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const itemsData = await itemsRes.json();
        console.log('First item:', JSON.stringify(itemsData.data[0], null, 2));

    } catch (error) {
        console.error('Error:', error);
    }
}

checkFields();
