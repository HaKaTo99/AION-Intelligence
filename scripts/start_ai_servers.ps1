# AION Intelligence - AI Servers Launch Script
# Digunakan untuk menjalankan server VRAM secara lokal (vLLM, ComfyUI, Qdrant)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " 🚀 AION INTELLIGENCE - ENGINE LAUNCHER " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# 1. Start Qdrant (Vector DB) via Docker
Write-Host "[1/4] Memulai Qdrant Vector Database..." -ForegroundColor Yellow
# Cek apakah docker terinstall
if (Get-Command "docker" -ErrorAction SilentlyContinue) {
    docker run -d --name aion-qdrant -p 6333:6333 qdrant/qdrant
    Write-Host "Qdrant berjalan di port 6333." -ForegroundColor Green
} else {
    Write-Host "⚠️ Docker tidak ditemukan. Lewati Qdrant." -ForegroundColor Red
}

# 2. Cek kesiapan vLLM Text
Write-Host "[2/4] Mengecek vLLM (Text)..." -ForegroundColor Yellow
if (!(Get-Command "vllm" -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️ vLLM belum terinstall. Instal via: pip install vllm" -ForegroundColor Red
} else {
    Write-Host "✅ vLLM siap." -ForegroundColor Green
    # Opsional: Hapus tanda '#' di bawah ini jika GPU siap digunakan.
    # Start-Process -NoNewWindow "vllm serve Qwen/Qwen2.5-72B-Instruct-GPTQ-Int4 --port 8001 --gpu-memory-utilization 0.90"
}

# 3. Cek kesiapan ComfyUI
Write-Host "[3/4] Mengecek ComfyUI..." -ForegroundColor Yellow
$ComfyPath = "..\ComfyUI\main.py"
if (Test-Path $ComfyPath) {
    Write-Host "✅ ComfyUI ditemukan." -ForegroundColor Green
    # Opsional: Hapus tanda '#' di bawah ini jika GPU siap.
    # Start-Process -NoNewWindow "python $ComfyPath --port 8188 --listen 0.0.0.0"
} else {
    Write-Host "⚠️ ComfyUI belum di-clone. Silakan git clone di sebelah folder AION." -ForegroundColor Red
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Semua server dalam pengecekan. Pastikan spesifikasi PC Anda sanggup sebelum menyalakan server."
Write-Host "Jalankan AION Backend di terminal terpisah: python backend/main.py"
