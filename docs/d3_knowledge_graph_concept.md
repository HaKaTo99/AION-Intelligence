# Konsep: D3.js Visual Knowledge Graph (Hyper-RAG)

## Status Saat Ini (MVP Alpha v0.1)
Saat pengguna membuka tab "Workspace", mereka melihat panel kanvas raksasa. Secara visual, kanvas ini saat ini menggunakan `canvas.js` yang menggambar titik-titik (*nodes*) animasi partikel secara acak (Random Point Generation). 
Tujuan dari partikel acak ini adalah murni untuk estetika UI/UX.

## Visi Masa Depan (MVP v0.2)
Tujuan utama panel Workspace adalah bukan untuk sekadar menampilkan partikel, melainkan untuk merender **Peta Pikiran AI (Knowledge Graph)** yang menyajikan kaitan antar-dokumen di ruang kerja (Workspace) pengguna secara harfiah.

### Arsitektur yang Direncanakan:
1. **Ekstraksi (Backend):** 
   Setiap dokumen PDF, TXT, atau kode yang diunggah pengguna akan dicerna oleh LLM. Modul `backend/rag/entity_extractor.py` (yang akan menggunakan spaCy atau pemrosesan LLM) akan mendeteksi Entitas (Nodes) dan Relasi (Edges).
   *Contoh:* Node A ["Herman"] ➔ Relasi ["Merancang"] ➔ Node B ["AION Intelligence"].

2. **Penyimpanan (Database):**
   Entitas dan relasi ini akan disimpan di database graf ringan seperti NetworkX (atau Neo4j untuk skala raksasa).

3. **Visualisasi (Frontend menggunakan D3.js):**
   Skrip `canvas.js` akan dirombak total. Alih-alih merender `<canvas>` vanilla, kita akan mengimpor **D3.js (Data-Driven Documents)**. 
   - AION akan melakukan *fetch* GET `/v1/workspace/graph`.
   - Backend mengirim JSON berupa sekumpulan `nodes` dan `links`.
   - D3.js akan merender *Force-Directed Graph*.

### Fitur Interaktif D3.js:
- **Hover/Click:** Pengguna bisa mengarahkan tetikus (*mouse*) ke sebuah Node (titik) untuk melihat kutipan teks aslinya.
- **Drag:** Pengguna bisa menarik-narik simpul untuk melihat struktur dokumennya.
- **Visual RAG:** Ketika pengguna bertanya *"Jelaskan tentang X"*, titik "X" di dalam kanvas D3.js akan bercahaya (*glow*), menandakan bahwa RAG Agent sedang menarik konteks dari bagian memori tersebut.

Ini akan membuat AION bukan sekadar *Chatbot*, melainkan "Otak Tambahan" (*Second Brain*) yang bekerja secara visual dan spasial.
