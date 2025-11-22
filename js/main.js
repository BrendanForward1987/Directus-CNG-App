// js/main.js
import { initHero } from './components/hero.js';
import { initPolicies } from './components/policies.js';
import { initTeam } from './components/team.js';
import { initContact } from './components/contact.js';

async function init() {
    console.log('Initializing Dashboard (Modular)...');

    // Initialize all components
    // We can run them in parallel for better performance
    await Promise.all([
        initHero(),
        initPolicies(),
        initTeam()
    ]);

    // Contact form doesn't need async data fetching to init
    initContact();
}

document.addEventListener('DOMContentLoaded', init);
