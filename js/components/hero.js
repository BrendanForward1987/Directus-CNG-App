// js/components/hero.js
import { DirectusService } from '../services/directus.js';

export async function initHero() {
    const homepageData = await DirectusService.fetchItems('homepage');
    if (!homepageData) return;

    const titleEl = document.getElementById('hero-title');
    const subtitleEl = document.getElementById('hero-subtitle');
    // const imageContainer = document.getElementById('hero-image-container');

    if (titleEl && homepageData.hero_title) {
        titleEl.innerText = homepageData.hero_title;
    }

    if (subtitleEl && homepageData.hero_subtitle) {
        subtitleEl.innerText = homepageData.hero_subtitle;
    }

    // if (homepageData.hero_image) {
    //     const imageUrl = DirectusService.getFileUrl(homepageData.hero_image);
    //     imageContainer.innerHTML = `<img src="${imageUrl}" alt="Hero Image" class="hero-image">`;
    //     imageContainer.classList.remove('hero-image-placeholder');
    // }
}
