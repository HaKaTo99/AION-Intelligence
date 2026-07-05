/**
 * AION Super-GUI AI - Forge Controller
 * Manages AION Forge interactions, model building, and simulations.
 */

window.AIONForge = {
    init() {
        this.setupForgeInteractions();
        this.renderForgeArchDiagram();
        this.renderForgeRightPanel('config');
    },

    renderBaseUI(target) {
        target.innerHTML = `
            <div id="forge-root" class="forge-container">
                <!-- Left Panel: Architecture Builder -->
                <div class="forge-panel forge-left-panel">
                    <div class="forge-header">
                        <div class="forge-title"><i class="fa-solid fa-hammer"></i> AION Forge</div>
                        <div class="forge-subtitle">Model Architecture Canvas</div>
                    </div>
                    <div class="forge-arch-diagram" id="forge-arch-diagram">
                        <!-- SVG elements will be injected here -->
                    </div>
                    <div class="forge-controls">
                        <button class="forge-btn forge-btn-secondary" id="forge-add-node">+ Add Layer</button>
                        <button class="forge-btn forge-btn-secondary" id="forge-simulate-btn">Simulate</button>
                        <button class="forge-btn forge-btn-primary" id="forge-build-btn"><i class="fa-solid fa-bolt"></i> Build Model</button>
                    </div>
                </div>

                <!-- Right Panel: Configurations & Metrics -->
                <div class="forge-panel forge-right-panel">
                    <div class="forge-tabs">
                        <button class="forge-right-tab active" data-ftab="config">Config</button>
                        <button class="forge-right-tab" data-ftab="data">Data Fusion</button>
                        <button class="forge-right-tab" data-ftab="metrics">Metrics</button>
                        <button class="forge-right-tab" data-ftab="deploy">Deploy</button>
                    </div>
                    <div id="forge-right-content" class="forge-right-content"></div>
                </div>

                <!-- Bottom Status Bar -->
                <div class="forge-bottom-bar">
                    <div class="forge-status-info">
                        <span class="forge-badge" id="forge-live-badge"><i class="fa-solid fa-circle"></i> STANDBY</span>
                        <span style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-secondary);">AION-Garuda v2.0 | Multi-modal</span>
                    </div>
                    <div class="forge-actions">
                        <button class="forge-action-btn" id="forge-eval-btn">Evaluate</button>
                        <button class="forge-action-btn" id="forge-pause-btn">Pause</button>
                        <button class="forge-action-btn primary" id="forge-train-btn"><i class="fa-solid fa-play"></i> Train</button>
                    </div>
                </div>

                <!-- Live Training Overlay -->
                <div class="forge-training-overlay" id="forge-training-overlay">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span style="font-weight: 600; color: var(--accent-primary);">Training Progress</span>
                        <span style="font-family: var(--font-mono); font-size: 0.85rem;">Epoch <span id="forge-epoch-display">0</span>/50</span>
                    </div>
                    <div class="forge-progress-bar">
                        <div class="forge-progress-fill" id="forge-progress-fill"></div>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 0.8rem; color: var(--text-muted);">
                        <span>Loss: <span id="forge-loss-display">0.00</span></span>
                        <span>ETA: ~2m</span>
                    </div>
                </div>

                <!-- Logs Console -->
                <div class="forge-console" id="forge-log-console">
                    <span class="log-prefix">${new Date().toLocaleTimeString()}</span> <span style="color: #10b981;">AION Forge initialized successfully. Ready for architecture assembly.</span>
                </div>
            </div>
        `;
    },

    renderForgeArchDiagram() {
        const diagram = document.getElementById('forge-arch-diagram');
        if (!diagram) return;
        const nodes = window.AION_MOCK_DATA.forge.archNodes;
        const W = diagram.clientWidth;
        const H = diagram.clientHeight;

        let html = `<svg width="100%" height="100%">`;
        
        for (let i = 0; i < nodes.length - 1; i++) {
            const n1 = nodes[i];
            const n2 = nodes[i+1];
            html += `<path d="M ${n1.x * W} ${n1.y * H} Q ${W/2} ${(n1.y + n2.y)/2 * H} ${n2.x * W} ${n2.y * H}" 
                           fill="none" stroke="var(--border-glow)" stroke-width="2" stroke-dasharray="4 4" />`;
            html += `<circle cx="${(n1.x*W + n2.x*W)/2}" cy="${(n1.y*H + n2.y*H)/2}" r="3" fill="var(--accent-secondary)">
                        <animate attributeName="r" values="3;5;3" dur="1.5s" repeatCount="indefinite" />
                     </circle>`;
        }

        nodes.forEach(n => {
            html += `
                <g transform="translate(${n.x * W}, ${n.y * H})">
                    <rect x="-40" y="-20" width="80" height="40" rx="8" fill="var(--bg-panel-solid)" stroke="${n.color}" stroke-width="2" />
                    <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" fill="var(--text-primary)" font-size="0.75rem" font-weight="600">${n.label}</text>
                </g>
            `;
        });
        html += `</svg>`;
        diagram.innerHTML = html;
    },

    renderForgeRightPanel(tab) {
        document.querySelectorAll('.forge-right-tab').forEach(t => t.classList.remove('active'));
        const activeBtn = document.querySelector(`.forge-right-tab[data-ftab="${tab}"]`);
        if (activeBtn) activeBtn.classList.add('active');

        const content = document.getElementById('forge-right-content');
        if (!content) return;
        const fd = window.AION_MOCK_DATA.forge;

        if (tab === 'config') {
            content.innerHTML = `
                <div class="forge-cfg-group">
                    <div class="forge-cfg-label">Model Type</div>
                    <div style="display: flex; gap: 8px;">
                        <button class="forge-model-type-btn ${fd.config.modelType==='llm'?'selected':''}" data-mtype="llm">LLM</button>
                        <button class="forge-model-type-btn ${fd.config.modelType==='vlm'?'selected':''}" data-mtype="vlm">VLM</button>
                        <button class="forge-model-type-btn ${fd.config.modelType==='audio'?'selected':''}" data-mtype="audio">Audio</button>
                    </div>
                </div>
                <div class="forge-cfg-group">
                    <div style="display: flex; justify-content: space-between;">
                        <span class="forge-cfg-label">Encoder Layers</span>
                        <span class="forge-cfg-val" id="lbl-layers">${fd.config.layers}</span>
                    </div>
                    <input type="range" class="forge-slider" id="rng-layers" min="4" max="64" value="${fd.config.layers}">
                </div>
                <div class="forge-cfg-group">
                    <div style="display: flex; justify-content: space-between;">
                        <span class="forge-cfg-label">Context Tokens</span>
                        <span class="forge-cfg-val" id="lbl-tokens">${fd.config.tokenLimit.toLocaleString()}</span>
                    </div>
                    <input type="range" class="forge-slider" id="rng-tokens" min="2048" max="128000" step="1024" value="${fd.config.tokenLimit}">
                </div>
                <div class="forge-cfg-group">
                    <div style="display: flex; justify-content: space-between;">
                        <span class="forge-cfg-label">Learning Rate</span>
                        <span class="forge-cfg-val" id="lbl-lr">0.000300</span>
                    </div>
                    <input type="range" class="forge-slider" id="rng-lr" min="1" max="1000" value="30">
                </div>
                <div class="forge-cfg-group">
                    <div style="display: flex; justify-content: space-between;">
                        <span class="forge-cfg-label">Batch Size</span>
                        <span class="forge-cfg-val" id="lbl-batch">${fd.config.batchSize}</span>
                    </div>
                    <input type="range" class="forge-slider" id="rng-batch" min="8" max="256" step="8" value="${fd.config.batchSize}">
                </div>
            `;
            this.setupForgeInteractions(); // re-bind slider events
        } else if (tab === 'data') {
            content.innerHTML = `
                <div class="forge-cfg-group">
                    <div class="forge-cfg-label">Available Datasets (Fusion Pool)</div>
                    <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;">
                        ${fd.datasets.map(ds => `
                            <div class="forge-ds-chip ${ds.selected ? 'active' : ''}" data-ds="${ds.name}">
                                <span>${ds.name}</span>
                                <span style="font-size: 0.7rem; opacity: 0.8;">${ds.size}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="forge-cfg-group" style="margin-top: 20px;">
                    <div class="forge-cfg-label">Mix Ratio</div>
                    <div style="height: 20px; width: 100%; border-radius: 10px; display: flex; overflow: hidden; margin-top: 10px;">
                        <div style="width: 40%; background: var(--accent-primary);" title="Core Knowledge: 40%"></div>
                        <div style="width: 35%; background: var(--accent-creative);" title="Instruct: 35%"></div>
                        <div style="width: 25%; background: var(--accent-secondary);" title="Domain Specific: 25%"></div>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-muted); margin-top: 6px;">
                        <span>Core (40%)</span><span>Instruct (35%)</span><span>Domain (25%)</span>
                    </div>
                </div>
            `;
            this.setupForgeInteractions();
        } else if (tab === 'metrics') {
            content.innerHTML = `
                <div class="forge-cfg-group">
                    <div class="forge-cfg-label">Training vs Validation Loss</div>
                    <div style="width: 100%; height: 120px; background: rgba(0,0,0,0.2); border-radius: 8px; margin-top: 10px; display: flex; align-items: center; justify-content: center; position: relative;">
                        <svg width="100%" height="100%" viewBox="0 0 260 80" preserveAspectRatio="none">
                            ${this.renderLossCurveSVG(fd.training.lossHistory, fd.training.valLossHistory)}
                        </svg>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px;">
                    <div style="background: rgba(255,255,255,0.05); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Final Train Loss</div>
                        <div style="font-size: 1.2rem; font-weight: 600; color: #3b82f6;">${fd.training.lossHistory[fd.training.lossHistory.length-1].toFixed(3)}</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.05); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Final Val Loss</div>
                        <div style="font-size: 1.2rem; font-weight: 600; color: #8b5cf6;">${fd.training.valLossHistory[fd.training.valLossHistory.length-1].toFixed(3)}</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.05); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 0.75rem; color: var(--text-muted);">MMLU Score</div>
                        <div style="font-size: 1.2rem; font-weight: 600; color: var(--accent-secondary);">76.4%</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.05); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 0.75rem; color: var(--text-muted);">Inference Latency</div>
                        <div style="font-size: 1.2rem; font-weight: 600; color: var(--accent-creative);">31ms/t</div>
                    </div>
                </div>
            `;
        } else if (tab === 'deploy') {
            content.innerHTML = `
                <div class="forge-cfg-group">
                    <div class="forge-cfg-label">Deployment Targets</div>
                    <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 10px;">
                        <div class="forge-deploy-opt" data-action="local">
                            <div class="forge-deploy-icon"><i class="fa-solid fa-code"></i></div>
                            <div style="flex: 1;">
                                <div class="forge-deploy-name">Local AION Core</div>
                                <div class="forge-deploy-desc">Replace active model in your workspace</div>
                            </div>
                        </div>
                        <div class="forge-deploy-opt" data-action="export">
                            <div class="forge-deploy-icon"><i class="fa-solid fa-box"></i></div>
                            <div style="flex: 1;">
                                <div class="forge-deploy-name">Export to GGUF</div>
                                <div class="forge-deploy-desc">Download for Ollama / llama.cpp</div>
                            </div>
                        </div>
                        <div class="forge-deploy-opt" data-action="cloud">
                            <div class="forge-deploy-icon"><i class="fa-solid fa-cloud"></i></div>
                            <div style="flex: 1;">
                                <div class="forge-deploy-name">Push to Registry</div>
                                <div class="forge-deploy-desc">Upload to AION Model Hub</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div style="margin-top: 20px; padding: 16px; background: rgba(99,102,241,0.1); border: 1px solid var(--accent-primary-glow); border-radius: 8px;">
                    <button class="forge-btn forge-btn-primary" id="forge-integrate-btn" style="width: 100%;"><i class="fa-solid fa-rocket"></i> Set as Active Model</button>
                    <button class="forge-btn forge-btn-secondary" id="forge-export-btn" style="width: 100%; margin-top: 8px;">Download Model File</button>
                </div>
            `;
            this.setupForgeInteractions();
        }
    },

    renderLossCurveSVG(trainLoss, valLoss) {
        const W = 260, H = 80, pad = 10;
        const allVals = [...trainLoss, ...valLoss];
        const minV = Math.min(...allVals);
        const maxV = Math.max(...allVals);
        const scaleX = i => pad + (i / (trainLoss.length - 1)) * (W - 2 * pad);
        const scaleY = v => H - pad - ((v - minV) / (maxV - minV)) * (H - 2 * pad);

        const pathD = arr => arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(i).toFixed(1)} ${scaleY(v).toFixed(1)}`).join(' ');
        const fillD = (arr) => {
            const last = arr.length - 1;
            return pathD(arr) + ` L ${scaleX(last).toFixed(1)} ${H} L ${scaleX(0).toFixed(1)} ${H} Z`;
        };

        return `
            ${[0.25, 0.5, 0.75].map(t => `<line x1="${pad}" y1="${pad + t*(H-2*pad)}" x2="${W-pad}" y2="${pad + t*(H-2*pad)}" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>`).join('')}
            <path d="${fillD(trainLoss)}" fill="#3b82f6" fill-opacity="0.08"/>
            <path d="${fillD(valLoss)}" fill="#8b5cf6" fill-opacity="0.06"/>
            <path d="${pathD(trainLoss)}" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="${pathD(valLoss)}" fill="none" stroke="#8b5cf6" stroke-width="1.5" stroke-dasharray="4 3" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="${scaleX(trainLoss.length-1).toFixed(1)}" cy="${scaleY(trainLoss[trainLoss.length-1]).toFixed(1)}" r="3" fill="#3b82f6"/>
            <circle cx="${scaleX(valLoss.length-1).toFixed(1)}" cy="${scaleY(valLoss[valLoss.length-1]).toFixed(1)}" r="3" fill="#8b5cf6"/>
        `;
    },

    setupForgeInteractions() {
        const fd = window.AION_MOCK_DATA.forge;

        document.querySelectorAll('.forge-model-type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.forge-model-type-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                fd.config.modelType = btn.getAttribute('data-mtype');
                this.forgeLogMessage(`[CONFIG] Tipe model diubah ke: ${fd.config.modelType.toUpperCase()}`);
            });
        });

        const rngLayer = document.getElementById('rng-layers');
        if (rngLayer) rngLayer.addEventListener('input', e => {
            const v = parseInt(e.target.value);
            document.getElementById('lbl-layers').textContent = v;
            fd.config.layers = v;
        });

        const rngTokens = document.getElementById('rng-tokens');
        if (rngTokens) rngTokens.addEventListener('input', e => {
            const v = parseInt(e.target.value);
            document.getElementById('lbl-tokens').textContent = v.toLocaleString();
            fd.config.tokenLimit = v;
        });

        const rngLr = document.getElementById('rng-lr');
        if (rngLr) rngLr.addEventListener('input', e => {
            const v = (e.target.value / 100000).toFixed(6);
            document.getElementById('lbl-lr').textContent = v;
        });

        const rngBatch = document.getElementById('rng-batch');
        if (rngBatch) rngBatch.addEventListener('input', e => {
            const v = parseInt(e.target.value);
            document.getElementById('lbl-batch').textContent = v;
            fd.config.batchSize = v;
        });

        document.querySelectorAll('.forge-ds-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('active');
                const ds = chip.getAttribute('data-ds');
                this.forgeLogMessage(`[DATASET] Sumber "${ds}" ${chip.classList.contains('active') ? 'ditambahkan' : 'dihapus'} dari Fusion Pool.`);
            });
        });

        const buildBtn = document.getElementById('forge-build-btn');
        if (buildBtn) {
            // Remove old listener to prevent duplicates if re-rendering
            const clone = buildBtn.cloneNode(true);
            buildBtn.parentNode.replaceChild(clone, buildBtn);
            clone.addEventListener('click', () => {
                this.spawnForgeSparks();
                this.forgeLogMessage('[BUILD] Arsitektur model sedang dikompilasi...');
                clone.textContent = '<i class="fa-solid fa-gear"></i> Compiling...';
                clone.disabled = true;
                setTimeout(() => {
                    clone.textContent = '<i class="fa-solid fa-circle-check"></i> Build Selesai';
                    clone.style.background = 'linear-gradient(135deg, #059669, #0d9488)';
                    this.forgeLogMessage('[BUILD] Kompilasi berhasil! Arsitektur siap dilatih.');
                    if(window.AIONChat) window.AIONChat.addAIMessage('<i class="fa-solid fa-gear"></i> **[AION Forge]** Model **AION-Garuda v2.0** berhasil dikompilasi. Anda dapat memulai pelatihan dengan menekan tombol **<i class="fa-solid fa-play"></i> Train**.');
                    setTimeout(() => {
                        clone.textContent = '<i class="fa-solid fa-bolt"></i> Build Model';
                        clone.style.background = '';
                        clone.disabled = false;
                    }, 3000);
                }, 1500);
            });
        }

        const simBtn = document.getElementById('forge-simulate-btn');
        if (simBtn) {
            const clone = simBtn.cloneNode(true);
            simBtn.parentNode.replaceChild(clone, simBtn);
            clone.addEventListener('click', () => {
                this.forgeLogMessage('[SIM] Menjalankan simulasi forward-pass arsitektur...');
                if(window.AIONChat) window.AIONChat.addAIMessage('<i class="fa-solid fa-microscope"></i> **[AION Forge]** Forward pass berhasil disimulasikan dalam **12ms**. Tidak ada bottleneck.');
            });
        }

        document.querySelectorAll('.forge-right-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.renderForgeRightPanel(tab.getAttribute('data-ftab'));
            });
        });

        const trainBtn = document.getElementById('forge-train-btn');
        if (trainBtn) {
            const clone = trainBtn.cloneNode(true);
            trainBtn.parentNode.replaceChild(clone, trainBtn);
            clone.addEventListener('click', () => this.startForgeTraining());
        }

        const pauseBtn = document.getElementById('forge-pause-btn');
        if (pauseBtn) {
            const clone = pauseBtn.cloneNode(true);
            pauseBtn.parentNode.replaceChild(clone, pauseBtn);
            clone.addEventListener('click', () => {
                if (window._forgeTrainingInterval) {
                    clearInterval(window._forgeTrainingInterval);
                    window._forgeTrainingInterval = null;
                    fd.training.isRunning = false;
                    document.getElementById('forge-live-badge').textContent = '<i class="fa-solid fa-circle"></i> PAUSED';
                    document.getElementById('forge-live-badge').style.color = '#facc15';
                    document.getElementById('forge-live-badge').style.borderColor = 'rgba(250,204,21,0.3)';
                    document.getElementById('forge-live-badge').style.background = 'rgba(250,204,21,0.08)';
                    this.forgeLogMessage('[TRAIN] Pelatihan dijeda oleh pengguna.', 'warn');
                }
            });
        }

        const evalBtn = document.getElementById('forge-eval-btn');
        if (evalBtn) {
            const clone = evalBtn.cloneNode(true);
            evalBtn.parentNode.replaceChild(clone, evalBtn);
            clone.addEventListener('click', () => {
                this.forgeLogMessage('[EVAL] Memulai evaluasi model pada validation set...');
                if(window.AIONChat) window.AIONChat.setAIStatus('generating');
                setTimeout(() => {
                    if(window.AIONChat) window.AIONChat.setAIStatus('online');
                    this.forgeLogMessage('[EVAL] Evaluasi selesai — Accuracy: 86.9% | Val Loss: 1.03');
                    this.renderForgeRightPanel('metrics');
                }, 1500);
            });
        }

        const exportBtn = document.getElementById('forge-export-btn');
        if (exportBtn) {
            const clone = exportBtn.cloneNode(true);
            exportBtn.parentNode.replaceChild(clone, exportBtn);
            clone.addEventListener('click', () => {
                this.forgeLogMessage('[EXPORT] Menyiapkan model untuk export...');
                if(window.AIONChat) window.AIONChat.addAIMessage('<i class="fa-solid fa-upload"></i> **[AION Forge]** Model dikemas dalam format GGUF (9.4 GB). File siap diunduh.');
            });
        }

        const intBtn = document.getElementById('forge-integrate-btn');
        if (intBtn) {
            const clone = intBtn.cloneNode(true);
            intBtn.parentNode.replaceChild(clone, intBtn);
            clone.addEventListener('click', () => {
                this.spawnForgeSparks();
                this.forgeLogMessage('[INTEGRATE] Mengintegrasikan model ke AION Engine utama...', 'warn');
                setTimeout(() => {
                    this.forgeLogMessage('[INTEGRATE] <i class="fa-solid fa-circle-check"></i> Model AION-Garuda v2.0 kini aktif sebagai model produksi!');
                    if(window.AIONChat) window.AIONChat.addAIMessage('<i class="fa-solid fa-link"></i> **[AION Forge]** Model telah menggantikan model produksi. Semua percakapan baru akan menggunakan kecerdasan yang baru Anda latih. <i class="fa-solid fa-champagne-glasses"></i>');
                }, 2000);
            });
        }

        const addNodeBtn = document.getElementById('forge-add-node');
        if (addNodeBtn) {
            const clone = addNodeBtn.cloneNode(true);
            addNodeBtn.parentNode.replaceChild(clone, addNodeBtn);
            clone.addEventListener('click', () => {
                const newNode = { id: `custom_${Date.now()}`, label: 'Custom\nLayer', x: 0.5, y: 0.15, color: '#f97316', group: 'custom' };
                fd.archNodes.push(newNode);
                this.renderForgeArchDiagram();
                this.forgeLogMessage('[ARCH] Layer kustom baru ditambahkan ke diagram arsitektur.');
            });
        }
        
        document.querySelectorAll('.forge-deploy-opt').forEach(opt => {
            opt.addEventListener('click', () => {
                const action = opt.getAttribute('data-action');
                this.forgeLogMessage(`[DEPLOY] Memulai proses: ${opt.querySelector('.forge-deploy-name').textContent}...`, 'warn');
                if(window.AIONChat) window.AIONChat.setAIStatus('generating');
                setTimeout(() => {
                    if(window.AIONChat) window.AIONChat.setAIStatus('online');
                    if(window.AIONChat) window.AIONChat.addAIMessage(`<i class="fa-solid fa-rocket"></i> **[AION Forge]** Proses deployment ke **${opt.querySelector('.forge-deploy-name').textContent}** telah selesai.`);
                }, 2000);
            });
        });
    },

    startForgeTraining() {
        const fd = window.AION_MOCK_DATA.forge;
        if (fd.training.isRunning) return;
        fd.training.isRunning = true;
        let epoch = 0;

        const liveBadge = document.getElementById('forge-live-badge');
        const overlay = document.getElementById('forge-training-overlay');
        const fill = document.getElementById('forge-progress-fill');
        const epochDisplay = document.getElementById('forge-epoch-display');
        const lossDisplay = document.getElementById('forge-loss-display');
        const trainBtn = document.getElementById('forge-train-btn');

        if (liveBadge) { liveBadge.textContent = '<i class="fa-solid fa-circle"></i> TRAINING'; liveBadge.style.background = 'rgba(74,222,128,0.12)'; }
        if (overlay) overlay.classList.add('visible');
        if (trainBtn) trainBtn.classList.add('training');

        const losses = fd.training.lossHistory;
        this.forgeLogMessage('[TRAIN] Pelatihan dimulai — 50 epoch, LR: 3e-4, Batch: 32');
        this.spawnForgeSparks();
        if(window.AIONChat) window.AIONChat.setAIStatus('generating');

        window._forgeTrainingInterval = setInterval(() => {
            epoch++;
            const progress = (epoch / fd.training.totalEpochs) * 100;
            const lossIdx = Math.min(Math.floor((epoch / fd.training.totalEpochs) * losses.length), losses.length - 1);
            const currentLoss = losses[lossIdx].toFixed(3);

            if (fill) fill.style.width = `${progress}%`;
            if (epochDisplay) epochDisplay.textContent = epoch;
            if (lossDisplay) lossDisplay.textContent = currentLoss;

            if (epoch % 5 === 0) {
                this.forgeLogMessage(`[TRAIN] Epoch ${epoch}/${fd.training.totalEpochs} — Loss: ${currentLoss}`);
            }

            if (epoch >= fd.training.totalEpochs) {
                clearInterval(window._forgeTrainingInterval);
                window._forgeTrainingInterval = null;
                fd.training.isRunning = false;
                if (liveBadge) { liveBadge.textContent = '<i class="fa-solid fa-circle"></i> DONE'; }
                if (trainBtn) trainBtn.classList.remove('training');
                if(window.AIONChat) window.AIONChat.setAIStatus('online');
                this.spawnForgeSparks();
                this.forgeLogMessage('[TRAIN] <i class="fa-solid fa-circle-check"></i> Pelatihan selesai! 50 epoch tercapai. Akurasi: 86.9%');
                if(window.AIONChat) window.AIONChat.addAIMessage('<i class="fa-solid fa-champagne-glasses"></i> **[AION Forge]** Model berhasil dilatih selama 50 epoch. Akurasi akhir: **86.9%**. Silakan lihat tab **Metrics**.');
                this.renderForgeRightPanel('metrics');
            }
        }, 300);
    },

    forgeLogMessage(msg, type = 'info') {
        const consoleEl = document.getElementById('forge-log-console');
        if (!consoleEl) return;
        const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const cls = type === 'warn' ? 'log-warn' : type === 'error' ? 'log-error' : '';
        consoleEl.innerHTML = `<span class="log-prefix">${ts}</span> <span class="${cls}">${msg}</span>`;
    },

    spawnForgeSparks() {
        const root = document.getElementById('forge-root');
        if (!root) return;
        const rect = root.getBoundingClientRect();
        const cx = rect.width * 0.5;
        const cy = rect.height * 0.5;

        for (let i = 0; i < 18; i++) {
            const spark = document.createElement('div');
            spark.className = 'forge-spark';
            const colors = ['#3b82f6', '#8b5cf6', '#22d3ee', '#f97316'];
            spark.style.background = colors[Math.floor(Math.random() * colors.length)];
            spark.style.left = `${cx + (Math.random() - 0.5) * 200}px`;
            spark.style.top  = `${cy + (Math.random() - 0.5) * 150}px`;
            const dx = (Math.random() - 0.5) * 120;
            const dy = (Math.random() - 0.5) * 120;
            spark.style.setProperty('--spark-dx', `${dx}px`);
            spark.style.setProperty('--spark-dy', `${dy}px`);
            root.appendChild(spark);
            setTimeout(() => spark.remove(), 1600);
        }
    }
};
