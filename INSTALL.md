# Panduan Instalasi AION Intelligence

Selamat datang di ekosistem AION! Kami menyediakan dua jalur utama untuk menjalankan AION Intelligence di mesin Anda. Pilih yang paling sesuai dengan profil perangkat keras Anda.

## Prasyarat Umum
Sebelum memulai, pastikan mesin Anda memiliki:
- **Python 3.10 atau 3.11** (Kami belum mendukung 3.12 untuk kompatibilitas vLLM).
- **Git** terinstal di sistem Anda.
- *(Opsional namun sangat disarankan)* **NVIDIA GPU** dengan memori (VRAM) minimal 8GB untuk fitur AI penuh.

---

## Opsi 1: Instalasi via Docker (Sangat Direkomendasikan)
Ini adalah cara terbersih. Kami menggunakan *Docker Profiles* agar Anda bisa memilih komponen mana yang ingin dihidupkan.

1. **Persiapan:** Pastikan Anda telah menginstal **Docker Desktop** (atau Docker Engine + Docker Compose) dan **NVIDIA Container Toolkit**.
2. **Kloning Repositori:**
   ```bash
   git clone https://github.com/yourusername/AION-Intelligence.git
   cd AION-Intelligence
   ```
3. **Pilih Profil Eksekusi Anda:**
   
   👉 **Untuk PC/Laptop Kentang (Menjalankan UI & Router saja):**
   ```bash
   docker compose --profile core up -d
   ```
   *(AION akan menggunakan Hardware-Awareness untuk otomatis beralih ke Fallback API).*

   👉 **Untuk PC dengan GPU Kelas Menengah (Menambahkan Database Vektor untuk RAG):**
   ```bash
   docker compose --profile core --profile memory up -d
   ```

   👉 **Untuk PC Dewa (Menjalankan Seluruh Mesin AI Lokal Qwen-7B/72B):**
   ```bash
   docker compose --profile all up -d
   ```

4. **Selesai!** Buka browser Anda dan akses: `http://localhost:8080/frontend/`

---

## Opsi 2: Instalasi Native (Hard-Install di Windows)
Gunakan ini jika Anda adalah *developer* yang ingin mengubah kode sumber (*source code*) secara langsung tanpa me-*rebuild* container.

1. **Kloning Repositori:**
   ```bash
   git clone https://github.com/yourusername/AION-Intelligence.git
   cd AION-Intelligence
   ```

2. **Menyalakan Backend (FastAPI):**
   Buka terminal PowerShell baru:
   ```powershell
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

3. **Menyalakan Frontend (Antarmuka):**
   Buka terminal PowerShell baru:
   ```powershell
   python -m http.server 8080
   ```

4. **Menyalakan Ekosistem Server (vLLM & Qdrant):**
   Buka PowerShell sebagai Administrator dan jalankan skrip perintis kami:
   ```powershell
   .\scripts\start_ai_servers.ps1
   ```

Buka `http://localhost:8080/frontend/` di browser Anda.

---
## Konfigurasi Kustom (`aion_config.yaml`)
AION menggunakan file `aion_config.yaml` di root direktori sebagai **Single Source of Truth**. Anda dapat membuka file ini dengan teks editor untuk mengubah:
- Port server vLLM.
- Model spesifik yang ingin dimuat (misal: ganti `Qwen-3.6-7B` menjadi `Llama-3-8B`).
- Endpoint database Qdrant.
