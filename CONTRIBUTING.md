# Pedoman Kontribusi AION Intelligence

Terima kasih atas ketertarikan Anda untuk berkontribusi pada AION Intelligence! Visi **AION-Garuda** hanya dapat terwujud melalui kolaborasi dan gotong royong para pengembang, periset, dan penggemar *open-source*.

## ⚖️ Prinsip Kami (Visi Garuda)
1. **Lisensi Murni:** Setiap baris kode yang Anda sumbangkan akan dirilis di bawah lisensi Apache 2.0. Kami **menolak keras** penyisipan lisensi yang melarang penggunaan komersial (non-commercial only).
2. **Kemandirian Lokal:** Kami memprioritaskan integrasi model dan data yang berwawasan lokal/Nusantara.
3. **Future-Proof & Stateless:** Pastikan arsitektur kode baru Anda tidak merusak fondasi *stateless* (mampu di- *scale* ke Kubernetes).

## 🚀 Bagaimana Cara Memulai?

### 1. Mencari Isu (*Good First Issues*)
Buka tab **Issues** di GitHub. Kami telah menandai beberapa tiket dengan label `good first issue`. Beberapa prioritas saat ini:
- **Visualisasi D3.js:** Mengganti titik acak di Canvas UI dengan representasi *Knowledge Graph* sesungguhnya menggunakan D3.js.
- **Queue System (SlowAPI):** Mengimplementasikan sistem antrean di backend untuk mencegah *flood* request.
- **Dockerizing Sandbox:** Membantu mengonversi *mock-up* `executor.py` agar secara dinamis memutar *image* `aion_sandbox_image`.

### 2. Alur Kerja (Git Flow)
Kami menggunakan model percabangan (branching) sederhana:
1. Lakukan *Fork* pada repositori ini.
2. Buat *branch* fitur Anda dari `main`: 
   `git checkout -b feature/nama-fitur-keren`
3. Lakukan *commit* dengan pesan yang deskriptif dan profesional.
   `git commit -m "feat(ui): menambah dukungan drag-and-drop file ke canvas"`
4. Lakukan *Push* ke repositori Anda:
   `git push origin feature/nama-fitur-keren`
5. Buka **Pull Request (PR)** menuju `main`. 

## 🛠️ Standar Pengkodean (*Coding Standards*)

**Untuk Frontend (Javascript/CSS):**
- **Jangan gunakan Framework.** AION dibangun dengan *Vanilla JS* (ES6+) untuk menjaga nol latensi (*zero-latency*) dan menghindari *bundle size* yang gemuk. 
- Gunakan variabel CSS untuk pewarnaan (*theming*) guna mendukung perpindahan *Dark/Light mode*.

**Untuk Backend (Python):**
- Kami mengikuti standar **PEP 8**. Gunakan *linter* seperti `flake8` atau `black`.
- Fungsi yang melibatkan *Input/Output* jaringan (HTTP, WebSockets, Database) **HARUS** menggunakan fungsi asinkron (`async def` / `await`). Jangan memblokir *Event Loop*!
- Pisahkan logika dari *routing*.

## 🐞 Melaporkan Bug
Jika Anda menemukan *error* atau UI yang tidak pas:
- Gunakan *template* Bug Report di GitHub.
- Lampirkan spesifikasi *Hardware* Anda (yang dideteksi oleh profiler).
- Lampirkan pesan di terminal *backend* (jika ada).

Terima kasih telah bergabung di perjalanan epik ini! Mari kita bangun kecerdasan yang berdaulat. 🇮🇩
