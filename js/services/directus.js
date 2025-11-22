// js/services/directus.js

// We assume DIRECTUS_CONFIG is loaded globally from directus_config.js for now,
// or we could move that config here. Let's keep using the global config for simplicity
// unless we want to refactor that too. Ideally, config should be imported.
// But since directus_config.js is a script tag, it's global.
// Let's try to make this a proper module that doesn't rely on globals if possible,
// but for now, let's stick to the plan of using the existing config structure but wrapped in a service.

const CONFIG = window.DIRECTUS_CONFIG || { url: 'http://localhost:8055' };

export const DirectusService = {
    async fetchItems(collection, query = '') {
        try {
            const url = `${CONFIG.url}/items/${collection}${query}`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            return data.data;
        } catch (error) {
            console.error(`Failed to fetch ${collection} from Directus.`, error);
            return null;
        }
    },

    async createItem(collection, data) {
        try {
            const response = await fetch(`${CONFIG.url}/items/${collection}`, {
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
    },

    getFileUrl(fileId) {
        if (!fileId) return null;
        return `${CONFIG.url}/assets/${fileId}`;
    }
};
