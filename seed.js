import fetch from 'node-fetch';

const DIRECTUS_URL = 'http://localhost:8055';
const EMAIL = 'admin@example.com';
const PASSWORD = 'root';

async function seed() {
  try {
    // 1. Login
    console.log('Logging in...');
    const loginRes = await fetch(`${DIRECTUS_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    const loginData = await loginRes.json();
    if (!loginData.data) throw new Error('Login failed');
    const token = loginData.data.access_token;

    // 2. Create Collection
    console.log('Creating collection "greetings"...');
    const collectionRes = await fetch(`${DIRECTUS_URL}/collections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        collection: 'greetings',
        schema: {},
        meta: { singleton: false }
      }),
    });

    if (collectionRes.status === 409) {
      console.log('Collection already exists, skipping creation.');
    } else if (!collectionRes.ok) {
      const err = await collectionRes.json();
      console.error('Failed to create collection:', JSON.stringify(err, null, 2));
    }

    // 3. Create Field "message"
    console.log('Creating field "message"...');
    const fieldRes = await fetch(`${DIRECTUS_URL}/fields/greetings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        field: 'message',
        type: 'string',
        schema: { is_nullable: false },
        meta: { interface: 'input', required: true }
      }),
    });

    if (fieldRes.status !== 409 && !fieldRes.ok) {
      const err = await fieldRes.json();
      console.error('Failed to create field:', JSON.stringify(err, null, 2));
    }

    // 4. Create Item
    console.log('Creating greeting item...');
    const itemRes = await fetch(`${DIRECTUS_URL}/items/greetings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        message: 'Hello Directus!'
      }),
    });

    if (!itemRes.ok) {
      const err = await itemRes.json();
      console.error('Failed to create item:', JSON.stringify(err, null, 2));
    } else {
      console.log('Item created!');
    }

    // 5. Make Public (Permissions)
    console.log('Setting public permissions...');

    // Fetch Public Policy
    const policiesRes = await fetch(`${DIRECTUS_URL}/policies`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const policiesData = await policiesRes.json();
    const publicPolicy = policiesData.data.find(p => p.name === '$t:public_label' || p.icon === 'public');

    if (!publicPolicy) {
      throw new Error('Could not find Public policy');
    }

    const permRes = await fetch(`${DIRECTUS_URL}/permissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        policy: publicPolicy.id,
        collection: 'greetings',
        action: 'read',
        fields: ['*']
      }),
    });

    if (permRes.status === 409) {
      console.log('Permission already exists.');
    } else if (!permRes.ok) {
      const err = await permRes.json();
      console.error('Failed to set permissions:', JSON.stringify(err, null, 2));
    } else {
      console.log('Public read access granted.');
    }

    console.log('Seeding complete!');

  } catch (error) {
    console.error('Error:', error);
  }
}

seed();
