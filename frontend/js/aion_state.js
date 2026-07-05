/**
 * AION Super-GUI AI - Global State Management
 * Holds state and shared DOM elements.
 */

window.AION = {
    state: {
        theme: 'light',
        layoutMode: 'workspace',
        activeView: 'workspace',
        activeTab: 'summary',
        chatHistory: window.AION_MOCK_DATA ? [...window.AION_MOCK_DATA.chatHistory] : [],
        selectedFile: 'diffusion_engine.py',
        aiStatus: 'online',
    },
    dom: {},
    teamSocket: null,
    clientId: "Kolaborator-" + Math.floor(Math.random() * 1000)
};
