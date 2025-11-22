import fetch from 'node-fetch';

const DIRECTUS_URL = 'http://localhost:8055';
const EMAIL = 'admin@example.com';
const PASSWORD = 'root';

// --- Data to Seed ---
const HOMEPAGE_DATA = {
  hero_title: 'Empowering Our\nNation\'s Future',
  hero_subtitle: 'Access the latest policies, news, and resources from the Cree Nation Government in one centralized, dynamic hub.',
};

const POLICIES_DATA = [
  {
    title: 'Remote Work Policy 2024',
    summary: 'Guidelines for remote work arrangements for all government employees.',
    category: 'HR',
    date_created: '2024-10-15'
  },
  {
    title: 'IT Security Standards',
    summary: 'Updated protocols for data protection and device usage.',
    category: 'IT',
    date_created: '2024-11-01'
  },
  {
    title: 'Community Health Initiative',
    summary: 'New funding and resources available for local health programs.',
    category: 'Health',
    date_created: '2024-11-20'
  }
];

const TEAM_DATA = [
  {
    name: 'Sarah James',
    role: 'Director of Operations',
    bio: 'Leading strategic initiatives for over 10 years.'
  },
  {
    name: 'David Cree',
    role: 'Policy Analyst',
    bio: 'Specializing in environmental and land use policies.'
  },
  {
    name: 'Emily Bear',
    role: 'Communications Lead',
    bio: 'Connecting the government with the community.'
  },
  {
    name: 'Michael Snow',
    role: 'IT Coordinator',
    bio: 'Ensuring digital infrastructure reliability.'
  }
];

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
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // Helper to create collection
    const createCollection = async (name, singleton = false) => {
      console.log(`Creating collection "${name}"...`);
      const res = await fetch(`${DIRECTUS_URL}/collections`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          collection: name,
          schema: {},
          meta: { singleton }
        }),
      });
      if (res.status === 409) console.log(`Collection "${name}" already exists.`);
      else if (!res.ok) {
        const err = await res.json();
        console.error(`Failed to create collection "${name}":`, JSON.stringify(err, null, 2));
      }
    };

    // Helper to create field
    const createField = async (collection, field, type = 'string', meta = {}) => {
      console.log(`Creating field "${field}" in "${collection}"...`);
      const res = await fetch(`${DIRECTUS_URL}/fields/${collection}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          field,
          type,
          schema: {},
          meta: { interface: 'input', ...meta }
        }),
      });
      if (res.status !== 409 && !res.ok) {
        const err = await res.json();
        console.error(`Failed to create field "${field}":`, JSON.stringify(err, null, 2));
      }
    };

    // Helper to set public permission
    const setPublicPermission = async (collection, action = 'read', fields = ['*']) => {
      // Fetch Public Policy ID first
      const policiesRes = await fetch(`${DIRECTUS_URL}/policies`, { headers });
      const policiesData = await policiesRes.json();
      const publicPolicy = policiesData.data.find(p => p.name === '$t:public_label' || p.icon === 'public');

      if (!publicPolicy) throw new Error('Public policy not found');

      console.log(`Setting public ${action} on "${collection}"...`);
      const res = await fetch(`${DIRECTUS_URL}/permissions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          policy: publicPolicy.id,
          collection,
          action,
          fields
        }),
      });
      if (res.status === 409) console.log(`Permission for "${collection}" already exists.`);
      else if (!res.ok) {
        const err = await res.json();
        console.error(`Failed to set permission for "${collection}":`, JSON.stringify(err, null, 2));
      }
    };

    // --- 2. Create Schema ---

    // Homepage (Singleton)
    await createCollection('homepage', true);
    await createField('homepage', 'hero_title', 'string');
    await createField('homepage', 'hero_subtitle', 'text', { interface: 'textarea' });

    // Policies
    await createCollection('policies');
    await createField('policies', 'title', 'string');
    await createField('policies', 'summary', 'text', { interface: 'textarea' });
    await createField('policies', 'category', 'string');
    // Explicitly create date_created
    await createField('policies', 'date_created', 'timestamp', { special: ['date-created'], interface: 'datetime', readonly: true });

    // Team
    await createCollection('team');
    await createField('team', 'name', 'string');
    await createField('team', 'role', 'string');
    await createField('team', 'bio', 'text', { interface: 'textarea' });

    // Messages
    await createCollection('messages');
    await createField('messages', 'name', 'string');
    await createField('messages', 'email', 'string');
    await createField('messages', 'message', 'text', { interface: 'textarea' });


    // --- 3. Seed Data ---

    // Seed Homepage
    console.log('Seeding Homepage...');
    const homeRes = await fetch(`${DIRECTUS_URL}/items/homepage`, { headers });
    const homeSeedRes = await fetch(`${DIRECTUS_URL}/items/homepage`, {
      method: 'POST',
      headers,
      body: JSON.stringify(HOMEPAGE_DATA)
    });
    if (!homeSeedRes.ok && homeSeedRes.status !== 403) {
      await fetch(`${DIRECTUS_URL}/items/homepage`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(HOMEPAGE_DATA)
      });
    }

    // Seed Policies
    console.log('Seeding Policies...');
    for (const policy of POLICIES_DATA) {
      await fetch(`${DIRECTUS_URL}/items/policies`, {
        method: 'POST',
        headers,
        body: JSON.stringify(policy)
      });
    }

    // Seed Team
    console.log('Seeding Team...');
    for (const member of TEAM_DATA) {
      await fetch(`${DIRECTUS_URL}/items/team`, {
        method: 'POST',
        headers,
        body: JSON.stringify(member)
      });
    }

    // --- 4. Permissions ---
    await setPublicPermission('homepage', 'read');
    await setPublicPermission('policies', 'read');
    await setPublicPermission('team', 'read');
    await setPublicPermission('messages', 'create');
    await setPublicPermission('directus_files', 'read');

    console.log('Seeding complete!');

  } catch (error) {
    console.error('Error:', error);
  }
}

seed();
