# Panduan Penggunaan AION Forge (Model Evolution Lab)

AION Forge adalah salah satu modul paling revolusioner di dalam ekosistem AION Intelligence. Alih-alih hanya menjadi "konsumen" model AI buatan korporasi asing, Forge memungkinkan Anda untuk menjadi "kreator" dengan melatih (*fine-tuning*) model Anda sendiri secara lokal.

## Visi AION-Garuda
Di masa depan, Forge dirancang sebagai inkubator bagi **Proyek Garuda**. Anda dapat memasukkan data hukum Indonesia, resep makanan tradisional, atau terjemahan bahasa daerah ke dalam Forge untuk melahirkan AI yang 100% berjiwa Nusantara.

## Cara Kerja (Status MVP Alpha)

Saat ini, Forge dirancang sebagai **Wrapper (Pembungkus) antarmuka untuk Unsloth API**. Unsloth dipilih karena mampu melakukan *QLoRA Fine-Tuning* 2x lebih cepat dan menggunakan VRAM 70% lebih sedikit.

### Langkah-Langkah Penggunaan di UI:
1. Buka antarmuka AION dan klik ikon **Compass/Forge** di bilah navigasi kiri.
2. Anda akan disajikan dengan *Dashboard Pelatihan*.
3. **Pilih Base Model:** Anda bisa memilih model dasar (misal: Llama-3-8B atau Qwen-7B).
4. **Unggah Dataset:** Siapkan dataset dalam format `JSONL`.
   ```json
   {"instruction": "Apa ibu kota Indonesia?", "input": "", "output": "Jakarta"}
   ```
5. **Konfigurasi Parameter:** Atur *Epochs*, *Learning Rate*, dan *Batch Size*.
6. Klik **Mulai Pelatihan (Start Training)**.

### Apa yang Terjadi di Backend?
Script `backend/forge/unsloth_trainer.py` akan menangkap permintaan Anda.
- **Di versi MVP saat ini**, script ini melakukan "Simulasi" dengan memberikan *Job ID* dan menampilkan grafik penurunan *Loss* yang statis di UI agar pengguna memahami alur kerja (User Experience).
- **Di versi v0.2 (Mendatang)**, script ini akan secara nyata mengunduh bobot model dari HuggingFace, mengaktifkan `unsloth.FastLanguageModel`, dan mulai "membakar" GPU Anda untuk melatih model.

## Keamanan Data
Semua proses di Forge terjadi **100% secara lokal (Offline)**. Tidak ada data perusahaan atau data privasi (*dataset*) Anda yang dikirim ke server pusat atau *Cloud*. Privasi adalah hak mutlak di AION Intelligence.
