/**
 * AION Super-GUI AI - Core Controller
 * Manages Layouts, Themes, Views, and WebSockets.
 */

window.AIONCore = {
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.updateThemeUI();
        this.updateLayoutModeUI();
        this.switchView(AION.state.activeView);
        this.renderWorkspaceData();
        this.renderReferences();
        this.renderReasoningMap();
        
        if (window.AIONCanvas) {
            window.AIONCanvas.drawMiniGraph('mini-graph');
        }
    },

    cacheDOM() {
        AION.dom.body = document.body;
        AION.dom.container = document.querySelector('.aion-container');
        AION.dom.themeToggleBtn = document.getElementById('theme-toggle');
        AION.dom.modeBtns = document.querySelectorAll('.mode-btn');
        AION.dom.navItems = document.querySelectorAll('.nav-item');
        AION.dom.tabBtns = document.querySelectorAll('.tab-btn');
        AION.dom.canvasContainer = document.getElementById('canvas-content-container');
        AION.dom.statusText = document.getElementById('status-text');
        AION.dom.statusDot = document.getElementById('status-dot');
        AION.dom.btnHeaderLink = document.getElementById('btn-header-link');
        AION.dom.btnHeaderSettings = document.getElementById('btn-header-settings');
        AION.dom.historyItems = document.querySelectorAll('.history-item');
        AION.dom.searchBar = document.querySelector('.search-input');
        AION.dom.avatarSection = document.querySelector('.avatar-section');
    },

    bindEvents() {
        AION.dom.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
        
        AION.dom.modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setLayoutMode(e.target.getAttribute('data-mode'));
            });
        });

        AION.dom.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                this.switchView(e.currentTarget.getAttribute('data-view'));
            });
        });

        AION.dom.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.getAttribute('data-tab'));
            });
        });

        if (AION.dom.btnHeaderLink) {
            AION.dom.btnHeaderLink.addEventListener('click', () => {
                this.showNotification('🔗 Membuka panel integrasi API Eksternal...', 'info');
            });
        }

        if (AION.dom.btnHeaderSettings) {
            AION.dom.btnHeaderSettings.addEventListener('click', () => {
                this.showNotification('⚙️ Membuka konfigurasi sistem AION...', 'info');
            });
        }

        AION.dom.historyItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const topic = e.currentTarget.innerText.trim();
                this.showNotification(`🔄 Memuat konteks memori: ${topic}...`, 'info');
            });
        });

        if (AION.dom.searchBar) {
            AION.dom.searchBar.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const query = e.target.value.trim();
                    if (query) {
                        this.showNotification(`🔍 Mencari kueri: ${query}...`, 'info');
                        if (window.AIONChat) {
                            window.AIONChat.addAIMessage(`**[Pencarian Global]** Saya sedang memindai seluruh *workspace* dan memori untuk kueri: "${query}"...`);
                        }
                        e.target.value = '';
                    }
                }
            });
        }

        if (AION.dom.avatarSection) {
            AION.dom.avatarSection.style.cursor = 'pointer';
            AION.dom.avatarSection.addEventListener('click', () => {
                this.showNotification('🤖 Profil AION Engine Active v4.2. Model utama: Qwen + DeepSeek.', 'info');
            });
        }

        document.addEventListener('aion-node-selected', (e) => {
            const node = e.detail;
            this.showNotification(`Menghubungkan ke node: ${node.label}`);
            if (window.AIONChat) {
                window.AIONChat.addAIMessage(`Membuka konteks data dari modul **${node.label}** (Grup: ${node.group.toUpperCase()}). Hubungan relasional saat ini aktif.`);
            }
        });

        // Chat Panel Resizer Logic
        const resizer = document.getElementById('chat-resizer');
        const chatPanel = document.getElementById('chat-panel');
        if (resizer && chatPanel) {
            let startY, startHeight;

            resizer.addEventListener('mousedown', (e) => {
                AION.state.isResizingChat = true;
                resizer.classList.add('dragging');
                startY = e.clientY;
                startHeight = chatPanel.getBoundingClientRect().height;
                document.body.style.userSelect = 'none'; // Cegah seleksi teks saat didrag
            });

            document.addEventListener('mousemove', (e) => {
                if (!AION.state.isResizingChat) return;
                const deltaY = startY - e.clientY; // Geser ke atas = tinggi bertambah
                const newHeight = Math.max(150, Math.min(window.innerHeight * 0.8, startHeight + deltaY));
                chatPanel.style.height = `${newHeight}px`;
                chatPanel.style.flex = 'none';
            });

            document.addEventListener('mouseup', () => {
                if (AION.state.isResizingChat) {
                    AION.state.isResizingChat = false;
                    resizer.classList.remove('dragging');
                    document.body.style.userSelect = '';
                }
            });
        }
    },

    toggleTheme() {
        AION.state.theme = AION.state.theme === 'light' ? 'dark' : 'light';
        this.updateThemeUI();
    },

    updateThemeUI() {
        if (AION.state.theme === 'dark') {
            AION.dom.body.classList.add('dark-mode');
            AION.dom.themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
            AION.dom.themeToggleBtn.title = 'Ubah ke Mode Terang';
        } else {
            AION.dom.body.classList.remove('dark-mode');
            AION.dom.themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
            AION.dom.themeToggleBtn.title = 'Ubah ke Mode Gelap';
        }
    },

    setLayoutMode(mode) {
        AION.state.layoutMode = mode;
        this.updateLayoutModeUI();
    },

    updateLayoutModeUI() {
        const cont = AION.dom.container;
        cont.classList.remove('focus-layout', 'creative-layout', 'workspace-layout', 'collaborative-layout');
        cont.classList.add(`${AION.state.layoutMode}-layout`);

        AION.dom.modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-mode') === AION.state.layoutMode);
        });

        if (AION.state.layoutMode === 'creative') {
            if (AION.state.activeView !== 'creative') this.switchView('creative');
        } else if (AION.state.layoutMode === 'collaborative') {
            if (AION.state.activeView !== 'team') this.switchView('team');
            if (!AION.teamSocket || AION.teamSocket.readyState !== WebSocket.OPEN) {
                this.initTeamWebSocket();
            }
        } else if (AION.state.layoutMode === 'workspace') {
            if (AION.state.activeView !== 'workspace') this.switchView('workspace');
        }
        
        this.showNotification(`Layout diubah ke: ${AION.state.layoutMode.toUpperCase()} Mode`);
    },

    initTeamWebSocket() {
        try {
            AION.teamSocket = new WebSocket(`ws://localhost:8000/ws/team/${AION.clientId}`);
            AION.teamSocket.onopen = () => {
                console.log("[WebSocket] Terhubung ke AION Team Hub");
                this.showNotification('<i class="fa-solid fa-link"></i> Terhubung ke Team Hub secara Real-time', "success");
            };
            AION.teamSocket.onmessage = (event) => {
                const msg = event.data;
                console.log("[TeamHub Message]:", msg);
                if (msg.includes("telah bergabung") || msg.includes("telah meninggalkan")) {
                    this.showNotification(msg);
                }
            };
            AION.teamSocket.onclose = () => {
                console.log("[WebSocket] Terputus dari AION Team Hub");
            };
        } catch (e) {
            console.warn("Gagal terhubung ke WebSocket backend:", e);
        }
    },

    switchView(viewName) {
        AION.state.activeView = viewName;

        AION.dom.navItems.forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-view') === viewName);
        });

        const target = AION.dom.canvasContainer;
        if(target) target.innerHTML = '';

        if (viewName === 'workspace') this.switchTab('summary');
        else if (viewName === 'creative') this.switchTab('canvas');
        else if (viewName === 'codelab') this.switchTab('detail');
        else if (viewName === 'graph') this.switchTab('canvas');
        else if (viewName === 'forge') {
            document.querySelector('.canvas-tabs').style.display = 'none';
            const chatPanel = document.querySelector('.interactive-canvas-area .glass-panel');
            if (chatPanel) chatPanel.style.display = 'none';
        }

        if (viewName !== 'forge') {
            document.querySelector('.canvas-tabs').style.display = 'flex';
            const chatPanel = document.querySelector('.interactive-canvas-area .glass-panel');
            if (chatPanel) chatPanel.style.display = 'flex';
        }

        this.renderViewContent(viewName, target);
    },

    switchTab(tabName) {
        AION.state.activeTab = tabName;
        AION.dom.tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
        });

        if (AION.state.activeView === 'workspace') {
            const target = AION.dom.canvasContainer;
            if (tabName === 'summary') this.renderViewContent('workspace', target);
            else if (tabName === 'canvas') this.renderViewContent('graph', target);
            else if (tabName === 'detail') this.renderViewContent('codelab', target);
            else if (tabName === 'data') this.renderSpreadsheetTab(target);
            else if (tabName === 'reasoning') this.renderReasoningTab(target);
        }
    },

    renderViewContent(view, target) {
        if (!target) return;
        
        if (view === 'workspace') {
            target.innerHTML = `
                <div class="canvas-pane active" style="padding: 20px; overflow-y: auto; gap: 16px;">
                    <h2 style="margin-bottom: 10px; font-weight: 600;">Workspace Proyek</h2>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px;">
                        ${window.AION_MOCK_DATA.workspace.projects.map(p => `
                            <div class="glass-panel" style="padding: 16px; border-radius: 12px; display: flex; flex-direction: column; gap: 10px;">
                                <div style="display: flex; justify-content: space-between; font-weight: 500;">
                                    <span>${p.name}</span>
                                    <span style="color: var(--accent-primary);">${p.progress}%</span>
                                </div>
                                <div style="height: 6px; background: rgba(0,0,0,0.05); border-radius: 3px; overflow: hidden;">
                                    <div style="width: ${p.progress}%; height: 100%; background: linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-creative) 100%);"></div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (view === 'creative') {
            target.innerHTML = `
                <div class="canvas-pane active visual-pane" style="height: 100%;">
                    <div class="canvas-overlay-ctrl">
                        <button id="clear-sketch" style="background: none; border: none; cursor: pointer; color: var(--text-primary); font-weight: bold;"><i class="fa-solid fa-trash"></i> Bersihkan</button>
                        <span>Interactive Sketchpad (Leonardo Style)</span>
                    </div>
                    <canvas id="sketchpad" style="width: 100%; height: 100%; border-radius: 12px; background: var(--bg-panel-solid); box-shadow: inset 0 0 10px rgba(0,0,0,0.05); cursor: crosshair;"></canvas>
                </div>
            `;
            setTimeout(() => {
                if(window.AIONCanvas) {
                    window.AIONCanvas.initSketchPad('sketchpad');
                    document.getElementById('clear-sketch').addEventListener('click', () => {
                        window.AIONCanvas.clearSketch();
                    });
                }
            }, 50);
        } else if (view === 'codelab') {
            const currentFile = window.AION_MOCK_DATA.codeFiles.find(f => f.name === AION.state.selectedFile) || window.AION_MOCK_DATA.codeFiles[0];
            const lines = currentFile.content.split('\n');
            const lineNumsHtml = lines.map((_, i) => i + 1).join('<br>');
            
            target.innerHTML = `
                <div class="canvas-pane active" style="height: 100%;">
                    <div class="code-editor-mockup">
                        <div class="editor-header">
                            <div style="display: flex; gap: 8px;">
                                ${window.AION_MOCK_DATA.codeFiles.map(f => `
                                    <button class="tab-btn file-selector-btn ${f.name === currentFile.name ? 'active' : ''}" data-filename="${f.name}">
                                        ${f.name.endsWith('.py') ? '<i class="fa-brands fa-python"></i>' : '<i class="fa-solid fa-bolt"></i>'} ${f.name}
                                    </button>
                                `).join('')}
                            </div>
                            <button id="run-code-btn" style="background: var(--accent-secondary); color: white; border: none; padding: 6px 12px; border-radius: 8px; font-family: var(--font-primary); font-size: 0.8rem; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 6px;">
                                <i class="fa-solid fa-play"></i> Run Code
                            </button>
                        </div>
                        <div class="editor-body">
                            <div class="line-numbers">${lineNumsHtml}</div>
                            <textarea class="editor-textarea" spellcheck="false">${currentFile.content}</textarea>
                        </div>
                    </div>
                </div>
            `;

            document.querySelectorAll('.file-selector-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    AION.state.selectedFile = e.currentTarget.getAttribute('data-filename');
                    this.switchView('codelab');
                });
            });

            document.getElementById('run-code-btn').addEventListener('click', () => {
                this.showNotification(`Mengeksekusi file: ${AION.state.selectedFile}...`);
                if(window.AIONChat) window.AIONChat.setAIStatus('generating');
                setTimeout(() => {
                    if(window.AIONChat) window.AIONChat.setAIStatus('online');
                    this.showNotification(`File ${AION.state.selectedFile} sukses dijalankan!`, 'success');
                    if(window.AIONChat) window.AIONChat.addAIMessage(`[Eksekusi Code Lab] Saya telah menjalankan skrip **${AION.state.selectedFile}**. Output proses:\n\`\`\`text\n[AION] Proses dimulai...\n[AION] Semua fungsionalitas berjalan normal (Exit Code 0).\n\`\`\``);
                }, 1500);
            });
        } else if (view === 'graph') {
            target.innerHTML = `
                <div class="canvas-pane active" style="height: 100%;">
                    <div class="graph-canvas-container" id="main-graph-view"></div>
                </div>
            `;
            setTimeout(() => {
                if(window.AIONCanvas) window.AIONCanvas.initKnowledgeGraph('main-graph-view', window.AION_MOCK_DATA.knowledgeGraph);
            }, 50);
        } else if (view === 'team') {
            target.innerHTML = `
                <div class="canvas-pane active" style="padding: 20px; overflow-y: auto;">
                    <h2 style="margin-bottom: 12px; font-weight: 600;">Kolaborator Aktif</h2>
                    <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px;">
                        ${window.AION_MOCK_DATA.team.map(member => `
                            <div class="glass-panel" style="padding: 14px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center;">
                                <div style="display: flex; align-items: center; gap: 12px;">
                                    <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--border-glow); display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                                        ${member.avatar}
                                    </div>
                                    <div>
                                        <div style="font-weight: 600; font-size: 0.95rem;">${member.name}</div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted);">${member.role}</div>
                                    </div>
                                </div>
                                <span style="font-size: 0.75rem; background: ${member.status === 'online' ? '#10b981' : member.status === 'thinking' ? 'var(--accent-primary)' : '#f59e0b'}; color: white; padding: 4px 8px; border-radius: 12px; text-transform: capitalize;">
                                    ${member.status}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (view === 'forge') {
            if(window.AIONForge) {
                target.style.height = '100%';
                window.AIONForge.renderBaseUI(target);
                setTimeout(() => window.AIONForge.init(), 60);
            }
        }
    },

    renderSpreadsheetTab(target) {
        target.innerHTML = `
            <div class="canvas-pane active data-pane">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Nama Dataset</th>
                            <th>Jumlah Entitas</th>
                            <th>Status Pembersihan</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr><td>1</td><td>garuda_v1.jsonl</td><td>42,500 baris</td><td style="color:var(--accent-secondary)">Selesai</td></tr>
                    </tbody>
                </table>
            </div>
        `;
    },

    renderReasoningTab(target) {
        target.innerHTML = `
            <div class="canvas-pane active reasoning-pane">
                <h3 style="margin-bottom: 16px; font-weight: 600;">Langkah Penalaran Adaptif</h3>
                ${window.AION_MOCK_DATA.insights.reasoningMap.map(map => `
                    <div class="reasoning-step">
                        <div class="reasoning-step-title">${map.step}</div>
                        <div class="reasoning-step-desc">${map.desc}</div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderWorkspaceData() {},
    
    renderReferences() {
        const refContainer = document.getElementById('references-container');
        if (!refContainer) return;
        refContainer.innerHTML = window.AION_MOCK_DATA.insights.references.map(ref => `
            <div class="reference-item">
                <span class="ref-num">${ref.id}</span>
                <div class="ref-details">
                    <span class="ref-title">${ref.title}</span>
                    <a class="ref-link" href="${ref.url}" target="_blank">Buka Sumber ↗️</a>
                </div>
            </div>
        `).join('');
    },

    renderReasoningMap() {
        const reasoningContainer = document.getElementById('reasoning-map-container');
        if (!reasoningContainer) return;
        reasoningContainer.innerHTML = window.AION_MOCK_DATA.insights.reasoningMap.map(item => `
            <div style="border-left: 2px solid var(--accent-primary-glow); padding-left: 10px; margin-bottom: 8px; font-size: 0.8rem;">
                <div style="font-weight: 600; color: var(--accent-primary);">${item.step}</div>
                <div style="color: var(--text-secondary);">${item.desc.substring(0, 45)}...</div>
            </div>
        `).join('');
    },

    showNotification(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed; bottom: 80px; right: 20px;
            background: var(--bg-panel-solid); color: var(--text-primary);
            border: 1px solid var(--border-glow); padding: 10px 16px;
            border-radius: 8px; box-shadow: var(--shadow-md);
            font-size: 0.85rem; font-weight: 500; z-index: 9999;
            pointer-events: none; opacity: 0; transform: translateY(10px);
            transition: all 0.3s ease;
        `;
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(() => { toast.style.opacity = '1'; toast.style.transform = 'translateY(0)'; }, 10);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }
};
