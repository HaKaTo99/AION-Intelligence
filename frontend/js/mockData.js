/**
 * Mock data for AION Super-GUI AI.
 * Simulates content for chat, workspace tasks, knowledge graph nodes, code files, and collaboration details.
 */

window.AION_MOCK_DATA = {
    // 💬 Multimodal Chat History
    chatHistory: [
        {
            id: 1,
            sender: 'ai',
            senderName: 'AION Intelligence',
            avatar: '🌌',
            text: 'Halo! Saya adalah **AION**, Super-GUI AI generasi baru Anda. Saya menyatukan kecerdasan penalaran dari DeepSeek & Qwen, kreativitas visual dari Leonardo & Kling, serta kecepatan eksekusi dari Copilot & Gemini.<br><br>Bagaimana saya bisa membantu proyek Anda hari ini?',
            timestamp: '19:00'
        },
        {
            id: 2,
            sender: 'user',
            senderName: 'Herman',
            avatar: '👤',
            text: 'Tunjukkan pohon logika pemecahan masalah untuk optimasi database Garuda V1.',
            timestamp: '19:05'
        },
        {
            id: 3,
            sender: 'ai',
            senderName: 'AION Intelligence',
            avatar: '🌌',
            text: 'Tentu, Herman. Berdasarkan penalaran mendalam (Reasoning Model), berikut adalah hasil analisis optimasi data set **Garuda V1**:<br><br>' +
                 '1. **Pembersihan Token:** Ditemukan 12% token duplikat yang membebani memori.<br>' +
                 '2. **Restrukturisasi JSONL:** Mengubah susunan parsing baris agar kompatibel dengan throughput tinggi.<br><br>' +
                 'Saya juga telah menyiapkan visualisasi pohon penalaran di sidebar kanan dan graf hubungan konsep di tab *Canvas*.',
            timestamp: '19:06'
        }
    ],

    // 📂 Workspace Documents & Tasks
    workspace: {
        projects: [
            { id: 'p1', name: 'AetherAI Core', progress: 85 },
            { id: 'p2', name: 'Garuda Dataset V1', progress: 42 },
            { id: 'p3', name: 'Video Diffusion Engine', progress: 60 }
        ],
        tasks: [
            { id: 't1', title: 'Pembersihan dataset garuda_v1_clean.jsonl', status: 'Completed', assignee: 'Herman' },
            { id: 't2', title: 'Optimasi video_engine.py dengan Kling API', status: 'In Progress', assignee: 'AION' },
            { id: 't3', title: 'Integrasi Firebase Auth untuk Team Hub', status: 'Pending', assignee: 'Rian' },
            { id: 't4', title: 'Sinkronisasi cadangan sync_backup.ps1', status: 'Completed', assignee: 'Herman' }
        ],
        documents: [
            { id: 'd1', name: 'Desain Arsitektur AION.md', category: 'Dokumentasi', size: '14 KB' },
            { id: 'd2', name: 'Panduan Training Garuda.docx', category: 'Panduan', size: '2.4 MB' },
            { id: 'd3', name: 'Skema Database PostgreSQL.sql', category: 'Database', size: '45 KB' }
        ]
    },

    // 💻 Code Lab Repositories
    codeFiles: [
        {
            name: 'diffusion_engine.py',
            language: 'python',
            content: `import os
import torch
import torch.nn as nn
from diffusers import StableDiffusionPipeline

class AIONDiffusionEngine:
    def __init__(self, model_id="dream-diffusion-v2"):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"[AION] Initializing Diffusion on {self.device}")
        self.pipe = StableDiffusionPipeline.from_pretrained(model_id)
        self.pipe.to(self.device)

    def generate_image(self, prompt, steps=50, scale=7.5):
        """Generates high-fidelity artwork using custom AION pipeline"""
        print(f"[AION] Generating prompt: {prompt}")
        with torch.inference_mode():
            image = self.pipe(prompt, num_inference_steps=steps, guidance_scale=scale).images[0]
        return image`
        },
        {
            name: 'sync_backup.ps1',
            language: 'powershell',
            content: `# AetherAI Backup & Synchronization Script
$SourceDir = "d:\\GitHub\\AION-Intelligence"
$BackupDir = "e:\\AetherAI-Backups"

Write-Host "[AION] Starting backup sequence..." -ForegroundColor Cyan

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Force -Path $BackupDir
}

Copy-Item -Path $SourceDir\\* -Destination $BackupDir -Recurve -Force
Write-Host "[AION] Backup completed successfully." -ForegroundColor Green`
        },
        {
            name: 'video_engine.py',
            language: 'python',
            content: `# AI Video Generation Engine leveraging Kling & Sora APIs
import requests

def render_scene(prompt, duration_sec=10):
    print(f"Rendering scene: '{prompt}' for {duration_sec}s")
    # Simulation of video API call
    response = {
        "status": "queued",
        "job_id": "v_kling_98231a",
        "eta": "45s"
    }
    return response`
        }
    ],

    // 🧬 Knowledge Graph Data (Nodes & Relationships)
    knowledgeGraph: {
        nodes: [
            { id: 'AION', label: 'AION GUI', group: 'core', val: 20 },
            { id: 'DeepSeek', label: 'DeepSeek R1', group: 'reasoning', val: 12 },
            { id: 'Qwen', label: 'Qwen 2.5', group: 'reasoning', val: 12 },
            { id: 'Leonardo', label: 'Leonardo.AI', group: 'creative', val: 10 },
            { id: 'Gemini', label: 'Gemini 3.5', group: 'visual', val: 12 },
            { id: 'Claude', label: 'Claude 3.5 Sonnet', group: 'coding', val: 12 },
            { id: 'Garuda', label: 'Garuda LLM', group: 'dataset', val: 8 },
            { id: 'Notion', label: 'Notion Sync', group: 'integration', val: 8 },
            { id: 'Firebase', label: 'Firebase Cloud', group: 'integration', val: 8 }
        ],
        links: [
            { source: 'AION', target: 'DeepSeek', type: 'reasoning_engine' },
            { source: 'AION', target: 'Qwen', type: 'semantic_engine' },
            { source: 'AION', target: 'Leonardo', type: 'image_engine' },
            { source: 'AION', target: 'Gemini', type: 'multimodal_engine' },
            { source: 'AION', target: 'Claude', type: 'code_engine' },
            { source: 'DeepSeek', target: 'Garuda', type: 'trains' },
            { source: 'Qwen', target: 'Garuda', type: 'refines' },
            { source: 'AION', target: 'Notion', type: 'sync_doc' },
            { source: 'AION', target: 'Firebase', type: 'collaboration' }
        ]
    },

    // 📊 Sidebar Kanan: References & Reasoning Map
    insights: {
        references: [
            { id: 1, title: 'Dokumentasi DeepSeek-R1 API', url: 'https://api-docs.deepseek.com' },
            { id: 2, title: 'Garuda Dataset Clean Script', url: 'file:///d:/GitHub/AetherAI/data/training_datasets/garuda_v1_clean.jsonl' },
            { id: 3, title: 'Vite + React Setup Guide', url: 'https://vite.dev/guide' }
        ],
        reasoningMap: [
            { step: '1. Input Parsing', desc: 'Menganalisis prompt user terkait dataset "Garuda V1" dan mengidentifikasi entitas database.' },
            { step: '2. Kode & File Retrieval', desc: 'Mencocokkan dengan file lokal sync_backup.ps1 dan dataset garuda_v1_clean.jsonl di workspace.' },
            { step: '3. Formulasi Logika', desc: 'Merumuskan urutan optimasi: membersihkan redundansi baris JSONL, dilanjutkan pengindeksan ulang.' },
            { step: '4. Visualisasi Output', desc: 'Membuat graf relasi AION GUI dengan modul penalar eksternal.' }
        ]
    },

    // 👥 Team Hub (Collaborators)
    team: [
        { id: 1, name: 'Herman (You)', role: 'Project Lead', status: 'online', avatar: '👤' },
        { id: 2, name: 'Rian Prasetya', role: 'Machine Learning Eng.', status: 'busy', avatar: '👨‍💻' },
        { id: 3, name: 'Siti Aminah', role: 'UI/UX Designer', status: 'online', avatar: '👩‍🎨' },
        { id: 4, name: 'AION Bot', role: 'Autonomous Subagent', status: 'thinking', avatar: '🌌' }
    ],

    // ⚙️ AION Forge — Model Builder Data
    forge: {
        // Model configuration defaults
        config: {
            modelType: 'multimodal', // language | vision | multimodal | reasoning
            layers: 24,
            tokenLimit: 8192,
            learningRate: 0.0003,
            batchSize: 32,
            epochs: 50,
            datasetSources: ['workspace', 'garuda_v1', 'graph'],
            sandboxMode: true
        },

        // Architecture diagram nodes (position is relative to SVG viewport)
        archNodes: [
            { id: 'input',     label: 'Input\nEmbedding',  x: 0.12, y: 0.50, color: '#22d3ee',  group: 'io' },
            { id: 'encoder1',  label: 'Encoder\nL1–L8',    x: 0.28, y: 0.28, color: '#3b82f6',  group: 'encoder' },
            { id: 'encoder2',  label: 'Encoder\nL9–L16',   x: 0.28, y: 0.72, color: '#3b82f6',  group: 'encoder' },
            { id: 'attn',      label: 'Multi-Head\nAttn',  x: 0.46, y: 0.50, color: '#8b5cf6',  group: 'attention' },
            { id: 'fusion',    label: 'Fusion\nLayer',     x: 0.62, y: 0.50, color: '#a855f7',  group: 'fusion' },
            { id: 'decoder',   label: 'Decoder\nL1–L8',    x: 0.78, y: 0.35, color: '#6366f1',  group: 'decoder' },
            { id: 'reasoning', label: 'Reasoning\nHead',   x: 0.78, y: 0.65, color: '#ec4899',  group: 'decoder' },
            { id: 'output',    label: 'Output\nProjection',x: 0.92, y: 0.50, color: '#22d3ee',  group: 'io' }
        ],

        // Directed edges between architecture nodes
        archEdges: [
            { from: 'input',   to: 'encoder1', type: 'data' },
            { from: 'input',   to: 'encoder2', type: 'data' },
            { from: 'encoder1',to: 'attn',     type: 'data' },
            { from: 'encoder2',to: 'attn',     type: 'data' },
            { from: 'attn',    to: 'fusion',   type: 'main' },
            { from: 'fusion',  to: 'decoder',  type: 'main' },
            { from: 'fusion',  to: 'reasoning',type: 'main' },
            { from: 'decoder', to: 'output',   type: 'data' },
            { from: 'reasoning',to: 'output',  type: 'data' }
        ],

        // Training session state (simulated live data)
        training: {
            isRunning: false,
            currentEpoch: 0,
            totalEpochs: 50,
            progress: 0,
            lossHistory: [2.4, 2.1, 1.85, 1.6, 1.42, 1.31, 1.22, 1.15, 1.09, 1.04, 0.99, 0.96, 0.93, 0.91, 0.89],
            valLossHistory: [2.5, 2.2, 1.98, 1.75, 1.58, 1.45, 1.38, 1.30, 1.24, 1.19, 1.14, 1.10, 1.07, 1.05, 1.03],
            metrics: {
                accuracy:  { value: 0,    unit: '%',  delta: '+0',     trending: 'up' },
                loss:      { value: 0,    unit: '',   delta: '-0',     trending: 'down' },
                inference: { value: 0,    unit: 'ms', delta: '-0',     trending: 'down' },
                memUsage:  { value: 0,    unit: 'GB', delta: '+0',     trending: 'up' }
            }
        },

        // Saved experiments for comparison
        experiments: [
            {
                id: 'exp_v1',
                name: 'AION-Garuda v1.0',
                date: '2026-06-20',
                isNew: false,
                stats: { accuracy: 78.4, loss: 1.24, inference: 45, size: '7.2 GB' },
                bars: [
                    { label: 'Accuracy', value: 78.4, max: 100, color: '#3b82f6' },
                    { label: 'Speed',    value: 72,   max: 100, color: '#22d3ee' },
                    { label: 'Memory',   value: 85,   max: 100, color: '#8b5cf6' }
                ]
            },
            {
                id: 'exp_v2',
                name: 'AION-Garuda v2.0 ✦',
                date: '2026-06-28',
                isNew: true,
                stats: { accuracy: 86.9, loss: 0.91, inference: 31, size: '9.4 GB' },
                bars: [
                    { label: 'Accuracy', value: 86.9, max: 100, color: '#3b82f6' },
                    { label: 'Speed',    value: 88,   max: 100, color: '#22d3ee' },
                    { label: 'Memory',   value: 74,   max: 100, color: '#8b5cf6' }
                ]
            }
        ],

        // Deployment targets
        deployTargets: [
            { icon: '🌐', name: 'Integrasikan ke AION GUI',   desc: 'Langsung aktif sebagai model utama AION',      action: 'integrate' },
            { icon: '☁️', name: 'Upload ke AION Cloud',       desc: 'Deployment ke cluster GPU terkelola',           action: 'cloud' },
            { icon: '🐳', name: 'Export sebagai Docker Image', desc: 'Container portable untuk deployment mandiri',   action: 'docker' },
            { icon: '📦', name: 'Simpan ke Sandbox',          desc: 'Jalankan di environment terisolasi terlebih dahulu', action: 'sandbox' }
        ],

        // Real-time console logs
        logs: [
            { type: 'info',  text: '[FORGE] Sistem siap. Model Builder diinisialisasi.' },
            { type: 'info',  text: '[FORGE] Dataset Garuda V1 (42.5K baris) dimuat ke memori.' },
            { type: 'warn',  text: '[FORGE] Mode Sandbox aktif — output tidak akan mempengaruhi model produksi.' },
            { type: 'info',  text: '[FORGE] Arsitektur Multimodal (24 layers, 8192 tokens) dikonfigurasi.' }
        ]
    }
};

