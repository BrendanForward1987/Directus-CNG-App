// js/components/policies.js
import { DirectusService } from '../services/directus.js';
import { Formatters } from '../utils/formatters.js';

export async function initPolicies() {
    const policies = await DirectusService.fetchItems('policies', '?sort=-date_created');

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

        const date = Formatters.formatDate(policy.date_created);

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
