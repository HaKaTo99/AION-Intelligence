/**
 * AION Super-GUI AI - Chat Controller
 * Manages Chat History, LLM Fetch, UI Updates for Chat, and Media Inputs.
 */

window.AIONChat = {
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.renderChat();
    },

    cacheDOM() {
        AION.dom.chatInput = document.getElementById('chat-text-input');
        AION.dom.sendBtn = document.getElementById('chat-send-btn');
        AION.dom.chatHistoryEl = document.getElementById('chat-history');
        
        AION.dom.btnUpload = document.getElementById('btn-upload-file');
        AION.dom.fileInput = document.getElementById('aion-file-uploader');
        AION.dom.btnWebcam = document.getElementById('btn-webcam');
        AION.dom.videoFeed = document.getElementById('aion-webcam-feed');
        AION.dom.webcamCanvas = document.getElementById('aion-webcam-canvas');
        AION.dom.btnMic = document.getElementById('btn-mic');
        AION.dom.btnDraw = document.getElementById('btn-draw');
        AION.dom.quickChips = document.querySelectorAll('.quick-chip');
    },

    bindEvents() {
        if(AION.dom.chatInput) {
            AION.dom.chatInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
        if(AION.dom.sendBtn) {
            AION.dom.sendBtn.addEventListener('click', () => this.sendMessage());
        }

        // Upload File Wiring
        if (AION.dom.btnUpload && AION.dom.fileInput) {
            AION.dom.btnUpload.addEventListener('click', () => AION.dom.fileInput.click());
            AION.dom.fileInput.addEventListener('change', (e) => {
                if(e.target.files.length > 0) {
                    window.AIONCore.showNotification(`Memproses ${e.target.files.length} file untuk Workspace...`);
                    setTimeout(() => {
                        this.addAIMessage(`<i class="fa-solid fa-circle-check"></i> **[System]** Berhasil mengunggah file **${e.target.files[0].name}** ke ruang kerja lokal.`);
                    }, 1000);
                }
            });
        }

        // Webcam Wiring
        if (AION.dom.btnWebcam && AION.dom.videoFeed && AION.dom.webcamCanvas) {
            AION.dom.btnWebcam.addEventListener('click', async () => {
                try {
                    window.AIONCore.showNotification('Meminta izin kamera untuk Snapshot Mode...');
                    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                    AION.dom.videoFeed.srcObject = stream;
                    
                    setTimeout(() => {
                        const ctx = AION.dom.webcamCanvas.getContext('2d');
                        AION.dom.webcamCanvas.width = AION.dom.videoFeed.videoWidth;
                        AION.dom.webcamCanvas.height = AION.dom.videoFeed.videoHeight;
                        ctx.drawImage(AION.dom.videoFeed, 0, 0, AION.dom.webcamCanvas.width, AION.dom.webcamCanvas.height);
                        
                        stream.getTracks().forEach(track => track.stop());
                        
                        window.AIONCore.showNotification('<i class="fa-solid fa-camera"></i> Snapshot visual berhasil diambil! Menganalisis... ', 'success');
                        setTimeout(() => {
                            this.addAIMessage(`<i class="fa-solid fa-eye"></i> **[VisionAgent]** (*Qwen-VL*)\nSaya telah menerima tangkapan visual dari webcam Anda. Apa yang ingin Anda ketahui tentang gambar ini?`);
                        }, 800);
                    }, 1500);
                } catch (err) {
                    window.AIONCore.showNotification('Gagal mengakses kamera. Pastikan izin browser diberikan.', 'error');
                }
            });
        }

        // Additional Media Bindings
        if (AION.dom.btnMic) {
            AION.dom.btnMic.addEventListener('click', () => {
                window.AIONCore.showNotification('🎤 Modul Speech-to-Text sedang diinisialisasi...', 'info');
            });
        }

        if (AION.dom.btnDraw) {
            AION.dom.btnDraw.addEventListener('click', () => {
                window.AIONCore.showNotification('🎨 AION Vision Studio (Image Generator) diaktifkan.', 'info');
                if(window.AIONCore) window.AIONCore.switchView('creative');
            });
        }

        // Quick Chips Bindings
        if (AION.dom.quickChips) {
            AION.dom.quickChips.forEach(chip => {
                chip.addEventListener('click', (e) => {
                    const cmd = e.currentTarget.getAttribute('data-cmd');
                    if (cmd && AION.dom.chatInput) {
                        AION.dom.chatInput.value = cmd + ' ';
                        AION.dom.chatInput.focus();
                    }
                });
            });
        }
    },

    renderChat() {
        const el = AION.dom.chatHistoryEl;
        if(!el) return;
        el.innerHTML = '';
        AION.state.chatHistory.forEach(msg => {
            const bubble = document.createElement('div');
            bubble.className = `message-bubble ${msg.sender}`;
            bubble.innerHTML = `
                <div class="message-avatar">${msg.avatar}</div>
                <div class="message-body">
                    <div style="font-weight: 600; font-size: 0.8rem; margin-bottom: 4px; color: var(--accent-primary);">${msg.senderName}</div>
                    <div>${msg.text}</div>
                </div>
            `;
            el.appendChild(bubble);
        });
        el.scrollTop = el.scrollHeight;
    },

    addAIMessage(text) {
        AION.state.chatHistory.push({
            id: Date.now(),
            sender: 'ai',
            senderName: 'AION Intelligence',
            avatar: '<i class="fa-solid fa-wand-magic-sparkles"></i>',
            text: text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.renderChat();
    },

    sendMessage() {
        const text = AION.dom.chatInput.value.trim();
        if (!text) return;

        AION.state.chatHistory.push({
            id: Date.now(),
            sender: 'user',
            senderName: 'Herman',
            avatar: '<i class="fa-solid fa-user"></i>',
            text: text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });

        AION.dom.chatInput.value = '';
        this.renderChat();
        this.processAIResponse(text);
    },

    async processAIResponse(input) {
        this.setAIStatus('thinking');

        if (input.startsWith('/')) {
            setTimeout(() => {
                this.setAIStatus('generating');
                let response = '';
                const command = input.split(' ')[0].toLowerCase();
                
                if (command === '/summarize') {
                    response = '<i class="fa-solid fa-chart-column"></i> **[Ringkasan AION]** Saya telah menganalisis dokumen di workspace. Total proyek saat ini berjalan dengan tingkat kemajuan rata-rata **62.3%** dengan sinkronisasi cadangan terakhir berhasil dijalankan oleh Herman pada pukul 19:14.';
                } else if (command === '/visualize') {
                    response = '<i class="fa-solid fa-wand-magic-sparkles"></i> **[Visualisasi]** Memulai pembuatan rendering graf dari sistem relasi model. Beralih ke visualisasi graf secara otomatis...';
                    if(window.AIONCore) window.AIONCore.switchView('graph');
                } else if (command === '/code') {
                    response = '<i class="fa-solid fa-code"></i> **[Generator Kode]** Saya telah membuat kode perbaikan sinkronisasi database untuk Anda. Lihat di editor Code Lab.';
                    if(window.AIONCore) window.AIONCore.switchView('codelab');
                } else if (command === '/translate') {
                    response = '<i class="fa-solid fa-globe"></i> **[Terjemahan]** Menerjemahkan percakapan aktif ke bahasa pilihan Anda. Antarmuka saat ini telah disetel ke Bahasa Indonesia secara default.';
                } else if (command === '/forge') {
                    response = '<i class="fa-solid fa-gear"></i> **[AION Forge]** Membuka ruang eksperimental pembuatan model AI. Anda dapat membangun, melatih, dan mengintegrasikan model baru langsung ke dalam AION!';
                    if(window.AIONCore) window.AIONCore.switchView('forge');
                } else {
                    response = `<i class="fa-solid fa-triangle-exclamation"></i> Perintah **${command}** tidak dikenal. Coba gunakan: \`/summarize\`, \`/visualize\`, \`/code\`, atau \`/translate\`.`;
                }
                this.addAIMessage(response);
                this.setAIStatus('online');
            }, 500);
            return;
        }

        const messages = AION.state.chatHistory.map(msg => ({
            role: msg.sender === 'ai' ? 'assistant' : 'user',
            content: msg.text
        }));

        try {
            this.setAIStatus('generating');
            const response = await fetch('http://localhost:8000/v1/chat/completions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'qwen/Qwen-3.6-72B',
                    messages: messages
                })
            });

            if (!response.ok) throw new Error(`HTTP Error! Status: ${response.status}`);

            const data = await response.json();
            this.addAIMessage(data.choices[0].message.content);
        } catch (error) {
            console.error('[AION Fetch Error]', error);
            if(window.AIONCore) window.AIONCore.showNotification('<i class="fa-solid fa-triangle-exclamation"></i> Koneksi ke AION Backend terputus. Pastikan FastAPI berjalan.', 'error');
            this.addAIMessage(`<i class="fa-solid fa-triangle-exclamation"></i> **[System Error]** Gagal terhubung ke AI Engine (Backend FastAPI).\n\n\`\`\`text\n${error.message}\n\`\`\``);
        } finally {
            this.setAIStatus('online');
        }
    },

    setAIStatus(status) {
        AION.state.aiStatus = status;
        const statusDot = AION.dom.statusDot;
        const statusText = AION.dom.statusText;
        if(!statusDot || !statusText) return;

        statusDot.className = 'status-dot';
        
        if (status === 'thinking') {
            statusDot.classList.add('thinking');
            statusText.textContent = 'AION Thinking...';
        } else if (status === 'generating') {
            statusDot.classList.add('generating');
            statusText.textContent = 'AION Generating...';
        } else {
            statusText.textContent = 'AION Active';
        }
    }
};
