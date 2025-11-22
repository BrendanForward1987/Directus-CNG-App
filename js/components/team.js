// js/components/team.js
import { DirectusService } from '../services/directus.js';

export async function initTeam() {
    const teamMembers = await DirectusService.fetchItems('team');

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
            avatarUrl = DirectusService.getFileUrl(member.avatar);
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
