const DIRECTUS_URL = 'http://localhost:8055';

async function waitForDirectus() {
    console.log('Waiting for Directus to be ready...');
    let retries = 60; // Wait up to 2 minutes
    while (retries > 0) {
        try {
            const res = await fetch(`${DIRECTUS_URL}/server/ping`);
            if (res.ok && (await res.text()) === 'pong') {
                console.log('Directus is ready!');
                return;
            }
        } catch (e) {
            // ignore
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
        process.stdout.write('.');
        retries--;
    }
    console.error('Directus failed to start in time.');
    process.exit(1);
}

waitForDirectus();
