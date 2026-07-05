/**
 * AION Super-GUI AI - Entry Point (app.js)
 * Initializes modular subsystems on DOM Load.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize State and DOM bindings
    if (window.AIONCore) {
        window.AIONCore.init();
    }
    
    // 2. Initialize Chat interface
    if (window.AIONChat) {
        window.AIONChat.init();
    }
    
    // Set initial layout
    if (window.innerWidth < 768) {
        if(window.AIONCore) window.AIONCore.showNotification('Menyesuaikan tampilan untuk layar sempit.', 'info');
    }
    
    console.log("🚀 AION Modules Initialized Successfully.");
});
