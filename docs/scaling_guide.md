# Panduan Skalabilitas AION Intelligence (Scaling Guide)

Meskipun AION Intelligence secara *default* dijalankan sebagai *Local AI Engine*, basis kodenya dirancang 100% *Stateless* dan *Cloud-Native*. Dokumen ini menjelaskan bagaimana membawa AION dari PC *gaming* menuju kluster *Data Center* skala raksasa.

## Arsitektur Stateless
Tidak ada status percakapan (*chat memory*) yang disimpan dalam memori RAM backend FastAPI. Frontend (`app.js`) bertanggung jawab untuk mengirimkan seluruh sejarah percakapan (`chatHistory`) pada setiap permintaan (HTTP POST).
**Keuntungan:** Request pertama dari pengguna dapat diproses oleh *Server A*, dan request kedua dapat diproses oleh *Server B* tanpa masalah (*Sessionless*).

## Menuju 10.000 CCU (Concurrent Users)

### 1. Load Balancing
Pasang **NGINX** atau **HAProxy** di depan *backend* FastAPI.
```nginx
upstream aion_backend {
    server backend_node1:8000;
    server backend_node2:8000;
    server backend_node3:8000;
}
```

### 2. Message Queue untuk LLM
vLLM memiliki *Continuous Batching*, namun jika *request* melebihi batas antrean GPU, server akan *timeout*. 
Untuk mengatasinya, pasang **RabbitMQ** atau **Redis Queue (Celery)** di antara FastAPI dan vLLM.
- Pengguna mengirim pesan ➔ FastAPI menyimpannya di antrean RabbitMQ ➔ Pekerja vLLM (*vLLM workers*) mengambilnya satu per satu.

### 3. Database Vektor Terdistribusi
Ubah Qdrant dari mode *standalone* menjadi mode *Cluster*. Gunakan *Sharding* berdasarkan ID Pengguna untuk mempercepat pencarian (RAG) di antara jutaan dokumen.

## Menuju 1 Juta CCU (Skala Enterprise)

### 1. Orkestrasi Kubernetes (K8s)
Bungkus *backend* AION ke dalam Kubernetes Pod. Gunakan **HPA (Horizontal Pod Autoscaler)** berdasarkan penggunaan CPU dan metrik antrean khusus (misalnya antrean pesan vLLM).

### 2. vLLM Tensor Parallelism
Jangan menggunakan 1 GPU untuk melayani 1.000 orang. Pecah bobot LLM (misal: Qwen 72B) ke 8 buah GPU secara paralel (*Tensor Parallel*).
```bash
python -m vllm.entrypoints.openai.api_server --model qwen/Qwen-72B --tensor-parallel-size 8
```

### 3. Edge CDN untuk Frontend
Frontend AION (HTML/CSS/JS) sepenuhnya statis. Simpan *frontend* ini di **AWS CloudFront** atau **Cloudflare**. 1 Juta orang yang membuka antarmuka tidak akan pernah menyentuh server *backend* Anda sama sekali, melainkan dilayani dari peladen terdekat di kota mereka.
