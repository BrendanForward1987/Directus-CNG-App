// app.js

// --- Directus API Functions ---

async function fetchFromDirectus(collection, query = '') {
    try {
        const url = `${DIRECTUS_CONFIG.url}/items/${collection}${query}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error(`Failed to fetch ${collection} from Directus.`, error);
        return null;
    }
}

async function submitToDirectus(collection, data) {
    try {
        const response = await fetch(`${DIRECTUS_CONFIG.url}/items/${collection}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error(`Failed to submit to ${collection}.`, error);
        throw error;
    }
}

// --- Rendering Functions ---

function renderHero(homepageData) {
    if (!homepageData) return;

    const titleEl = document.getElementById('hero-title');
    const subtitleEl = document.getElementById('hero-subtitle');
    // const imageContainer = document.getElementById('hero-image-container');

    if (titleEl && homepageData.hero_title) {
        // Handle newlines in title if any, or just set text
        // The original had a <br> and span, we might want to preserve formatting or just set text.
        // For now, let's just set the text, maybe splitting by newline if needed.
        // Or simpler: just replace the text content.
        // But the original had "Empowering Our <br> <span class="gradient-text">Nation's Future</span>"
        // The seed data is "Empowering Our\nNation's Future".
        // Let's try to keep the gradient if possible, or just simple text for V1.
        titleEl.innerText = homepageData.hero_title;
    }

    if (subtitleEl && homepageData.hero_subtitle) {
        subtitleEl.innerText = homepageData.hero_subtitle;
    }

    // if (homepageData.hero_image) {
    //     const imageUrl = `${DIRECTUS_CONFIG.url}/assets/${homepageData.hero_image}`;
    //     imageContainer.innerHTML = `<img src="${imageUrl}" alt="Hero Image" class="hero-image">`;
    //     imageContainer.classList.remove('hero-image-placeholder');
    // }
}

function renderPolicies(policies) {
    const container = document.getElementById('policies-grid');
    if (!container) return;
    container.innerHTML = ''; // Clear skeletons

    if (!policies || policies.length === 0) {
        container.innerHTML = '<p>No policies found.</p>';
        return;
    }

    policies.forEach(policy => {
        const card = document.createElement('div');
        card.className = 'card';

        // Format date
        const date = new Date(policy.date_created).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        card.innerHTML = `
            <h3>${policy.title}</h3>
            <p>${policy.summary}</p>
            <div class="card-meta">
                <span>${policy.category || 'General'}</span>
                <span>${date}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

function renderTeam(teamMembers) {
    const container = document.getElementById('team-grid');
    if (!container) return;
    container.innerHTML = ''; // Clear skeletons

    if (!teamMembers || teamMembers.length === 0) {
        container.innerHTML = '<p>No team members found.</p>';
        return;
    }

    teamMembers.forEach(member => {
        const card = document.createElement('div');
        card.className = 'card team-card';

        // Handle Avatar
        let avatarUrl = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(member.name) + '&background=random';
        if (member.avatar) {
            // If it's a Directus file ID
            avatarUrl = `${DIRECTUS_CONFIG.url}/assets/${member.avatar}`;
        }

        card.innerHTML = `
            <img src="${avatarUrl}" alt="${member.name}" class="avatar">
            <h3>${member.name}</h3>
            <span class="role">${member.role}</span>
            <p>${member.bio}</p>
        `;
        container.appendChild(card);
    });
}

// --- Initialization ---

async function init() {
    console.log('Initializing Dashboard...');

    // 1. Load Homepage Data
    const homepage = await fetchFromDirectus('homepage');
    renderHero(homepage);

    // 2. Load Policies
    const policies = await fetchFromDirectus('policies', '?sort=-date_created');
    renderPolicies(policies);

    // 3. Load Team
    const team = await fetchFromDirectus('team');
    renderTeam(team);

    // 4. Handle Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('button');
            const originalText = submitBtn.textContent;

            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            try {
                await submitToDirectus('messages', formData);
                alert('Message sent successfully!');
                contactForm.reset();
            } catch (error) {
                alert('Could not send message. Please try again later.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

// Run
document.addEventListener('DOMContentLoaded', init);
