import fetch from 'node-fetch';

const DIRECTUS_URL = 'http://localhost:8055';

async function verify() {
    console.log('Verifying Directus Data...');
    let success = true;

    try {
        // 1. Verify Homepage
        const homeRes = await fetch(`${DIRECTUS_URL}/items/homepage`);
        const homeData = await homeRes.json();
        if (homeData.data && homeData.data.hero_title === "Empowering Our\nNation's Future") {
            console.log('✅ Homepage data verified.');
        } else {
            console.error('❌ Homepage data mismatch:', homeData);
            success = false;
        }

        // 2. Verify Policies
        const policiesRes = await fetch(`${DIRECTUS_URL}/items/policies`);
        const policiesData = await policiesRes.json();
        if (policiesData.data && policiesData.data.length === 3) {
            console.log('✅ Policies data verified (3 items found).');
        } else {
            console.error('❌ Policies data mismatch:', policiesData);
            success = false;
        }

        // 3. Verify Team
        const teamRes = await fetch(`${DIRECTUS_URL}/items/team`);
        const teamData = await teamRes.json();
        if (teamData.data && teamData.data.length === 4) {
            console.log('✅ Team data verified (4 items found).');
        } else {
            console.error('❌ Team data mismatch:', teamData);
            success = false;
        }

        // 4. Verify Messages (Public Create)
        // We can't verify reading messages without admin token, but we can verify we can POST one.
        const msgRes = await fetch(`${DIRECTUS_URL}/items/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test User',
                email: 'test@example.com',
                message: 'This is a verification message.'
            })
        });

        if (msgRes.ok) {
            console.log('✅ Message submission verified.');
        } else {
            console.error('❌ Message submission failed:', await msgRes.text());
            success = false;
        }

    } catch (error) {
        console.error('❌ Verification error:', error);
        success = false;
    }

    if (success) {
        console.log('🎉 All verifications passed!');
    } else {
        console.error('⚠️ Some verifications failed.');
        process.exit(1);
    }
}

verify();
