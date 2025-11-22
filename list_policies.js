import fetch from 'node-fetch';

const DIRECTUS_URL = 'http://localhost:8055';
const EMAIL = 'admin@example.com';
const PASSWORD = 'root';

async function listPolicies() {
    try {
        const loginRes = await fetch(`${DIRECTUS_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
        });
        const loginData = await loginRes.json();
        const token = loginData.data.access_token;

        const policiesRes = await fetch(`${DIRECTUS_URL}/policies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const policies = await policiesRes.json();
        console.log(JSON.stringify(policies, null, 2));

    } catch (error) {
        console.error(error);
    }
}

listPolicies();
