<div align="center">
  <img src="https://img.shields.io/badge/AION-Intelligence-blue?style=for-the-badge&logo=ai" alt="AION Logo" />
  <h1>AION Intelligence</h1>
  <p><b>Super-GUI AI Generasi Baru & Ekosistem Kognitif Berdaulat</b></p>
  
  [![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
  [![Python](https://img.shields.io/badge/Python-3.11-green.svg)](https://python.org)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-teal.svg)](https://fastapi.tiangolo.com/)
  [![Status](https://img.shields.io/badge/Status-v0.1_Alpha-orange.svg)]()
</div>

<br>

AION Intelligence bukan sekadar antarmuka obrolan biasa. Ini adalah **Platform Orkestrasi Multi-Agen (Multi-Agent Orchestration)** yang murni open-source, dirancang untuk menjadi otak hibrida di PC lokal Anda. Dengan integrasi VLM (Vision-Language), RAG (Retrieval-Augmented Generation), dan Eksekusi Kode Otonom di dalam Sandbox, AION membawa kapabilitas level *Enterprise* ke tangan Anda.

Proyek ini dibangun dengan visi **AION-Garuda**: Membangun ekosistem Kecerdasan Buatan (AI) lokal yang berdaulat, bebas royalti komersial, dan sepenuhnya dapat di-*fine-tune* dengan kearifan serta data lokal Nusantara.

---

## 🌟 Fitur Utama

- 🧠 **Triage Router & Multi-Agent:** Secara otonom mendeteksi permintaan Anda dan mengarahkannya ke spesialis yang tepat (CodeAgent, VisionAgent, RAGAgent).
- 👁️ **Live Vision (Mata Kognitif):** Terintegrasi langsung dengan kamera (Webcam) dalam mode *snapshot* hemat VRAM untuk menganalisis dunia nyata.
- 💻 **Ephemeral Code Sandbox:** AION dapat menulis kode dan mengeksekusinya secara aman di dalam kontainer Docker terisolasi (tanpa akses jaringan) sebelum memberikan jawabannya kepada Anda.
- 📡 **Team Hub (WebSockets):** Fitur kolaborasi *real-time* bawaan. Buka AION di komputer berbeda pada jaringan yang sama dan bekerja layaknya Google Docs.
- ⚙️ **Hardware-Awareness:** AION menyadari spesifikasi komputer inangnya (mendeteksi VRAM/RAM). Jika PC Anda tidak kuat, ia secara elegan menggunakan *Graceful Fallback* ke API eksternal.

## 🏗️ Arsitektur "Future-Proof"

AION didesain 100% *Stateless* dan *Asynchronous*.
- **Frontend (Vanilla JS/CSS):** Super ringan, responsif seketika dengan *glassmorphism* estetis tanpa beban *framework*.
- **Backend (FastAPI):** Mampu menangani ribuan koneksi WebSocket *idle* berkat arsitektur *async*.
- **Scalability:** Dari 1 pengguna di PC lokal hingga 1 Juta pengguna (menggunakan Kubernetes + vLLM Continuous Batching + Qdrant Sharding), basis kode ini tidak perlu ditulis ulang. Cukup tambahkan kluster server.

## 🚀 Instalasi & Memulai (Quickstart)

Kami menyediakan dua metode untuk menjalankan AION: menggunakan Docker (direkomendasikan) atau instalasi Native/Hard-Install.

Untuk panduan instalasi selengkapnya, silakan baca **[INSTALL.md](INSTALL.md)**.

### Ringkasan Instalasi (Native Windows)
1. Klon repositori ini: `git clone https://github.com/yourusername/AION-Intelligence.git`
2. Buka dua terminal.
3. **Terminal 1 (Backend):** `cd backend && pip install -r requirements.txt && uvicorn main:app --reload --port 8000`
4. **Terminal 2 (Frontend):** `python -m http.server 8080`
5. Buka browser: `http://localhost:8080/frontend/`

## 🤝 Berkontribusi (Visi Nusantara)

Kami sangat menyambut kontribusi dari pengembang, peneliti, dan desainer. Mari bersama-sama membangun AI berdaulat yang memahami konteks lokal, bahasa daerah, dan kebutuhan spesifik.

Silakan baca **[CONTRIBUTING.md](CONTRIBUTING.md)** untuk pedoman kode, alur kerja (Git Flow), dan daftar fitur yang membutuhkan bantuan (seperti integrasi D3.js Knowledge Graph).

## ⚖️ Lisensi

Sesuai dengan janji kemurnian open-source kami, AION Intelligence dilisensikan di bawah **Apache License 2.0**. Anda bebas untuk menggunakan, memodifikasi, mendistribusikan, dan mengkomersialkan (bahkan tanpa royalti) asalkan Anda menyertakan salinan lisensi asli. (Lihat `LICENSE`).
