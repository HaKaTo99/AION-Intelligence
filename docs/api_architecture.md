# Dokumentasi Arsitektur API: `/v1/chat/completions`

Endpoint ini adalah tulang punggung dari seluruh interaksi pengguna dengan AION Intelligence. Endpoint ini secara sengaja didesain untuk **100% kompatibel dengan spesifikasi API OpenAI**, sehingga *tools* pihak ketiga (seperti LangChain, LlamaIndex, atau AutoGPT) dapat terhubung ke AION tanpa modifikasi.

## Spesifikasi Endpoint

**URL:** `POST /v1/chat/completions`  
**Content-Type:** `application/json`

### Struktur Request (Payload)

```json
{
  "model": "qwen/Qwen-3.6-7B", // Opsional: Akan di-override oleh Triage Router jika dinilai perlu
  "messages": [
    {
      "role": "system",
      "content": "Anda adalah AION Intelligence..."
    },
    {
      "role": "user",
      "content": "Tolong buatkan skrip Python untuk array sorting."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 512
}
```

## Arsitektur Internal (Triage Router Pipeline)

Ketika *request* masuk, endpoint tidak langsung meneruskannya ke LLM. Ia melewati **3 Tahap Eksekusi (Triage Pipeline)**:

### 1. Intent Detection (Deteksi Niat)
Router membedah pesan terakhir (`role: "user"`) dan memindai kata kunci spesifik.
- *Keywords:* `kode, bug, python, html, css, js` ➔ Memanggil **CodeAgent**
- *Keywords:* `gambar, kamera, visual, segmentasi` ➔ Memanggil **VisionAgent**
- *Keywords:* `dokumen, dataset, rag, qdrant` ➔ Memanggil **RAGAgent**
- *Default* ➔ Memanggil **GeneralAgent**

### 2. Hardware-Aware Injection & RAG
- **Hardware Profiler** menentukan batas VRAM. Jika sistem berjalan di PC RAM 8GB, target diteruskan ke API Cloud, alih-alih memaksa vLLM lokal (mencegah *Out-of-Memory*).
- Jika **RAGAgent** terpilih, *router* secara diam-diam (*under-the-hood*) memanggil `VectorStoreManager` untuk menarik dokumen relevan dari Qdrant, lalu menyisipkannya sebagai *Context* ke dalam pesan sebelum dikirim ke LLM.

### 3. Asynchronous Real-Inference (`httpx`)
- Memanggil peladen LLM yang sesungguhnya (misal: vLLM di port `8001`) secara asinkron.
- **Graceful Fallback:** Jika vLLM gagal dihubungi (*Connection Refused*), endpoint tidak mengembalikan *HTTP 500 Error*. Ia meretas jalurnya sendiri dan mengembalikan pesan dari *Mode Simulasi* dengan tanda `⚠️ (Mode Simulasi - Mesin Asli Offline)`.

## Struktur Response

Response dikembalikan dalam bentuk spesifikasi persis OpenAI:

```json
{
  "id": "chatcmpl-codeagent-1689304918",
  "object": "chat.completion",
  "created": 1689304918,
  "model": "qwen/CodeQwen",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "🤖 **[CodeAgent]** ... (Isi pesan)"
      },
      "finish_reason": "stop"
    }
  ]
}
```

Dengan desain ini, AION Intelligence adalah **Router AI Kognitif**, bukan sekadar jembatan *proxy* biasa.
