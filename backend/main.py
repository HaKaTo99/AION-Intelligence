from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
import time
import httpx

from rag.vector_store import VectorStoreManager
from rag.entity_extractor import EntityExtractor
from sandbox.executor import CodeSandbox
from forge.unsloth_trainer import UnslothTrainer

# Initialize Memory & Execution Modules
vector_db = VectorStoreManager(collection_name="aion_workspace")
entity_ner = EntityExtractor()
sandbox = CodeSandbox()
forge_trainer = UnslothTrainer()

# WebSocket Connection Manager untuk Team Hub
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend API Gateway for AION Intelligence Super-GUI"
)

# CORS config to allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "version": settings.VERSION,
        "models": {
            "llm": settings.LLM_MODEL_ID,
            "vlm": settings.VLM_MODEL_ID,
            "code": settings.CODE_MODEL_ID
        }
    }

# WebSocket Endpoint untuk Team Hub
@app.websocket("/ws/team/{client_id}")
async def websocket_team_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket)
    await manager.broadcast(f"System: User {client_id} telah bergabung ke dalam Collaborative Workspace.")
    try:
        while True:
            data = await websocket.receive_text()
            await manager.broadcast(f"{client_id}: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"System: User {client_id} telah meninggalkan Workspace.")

# Triage Router Logic for Multi-Agent Orchestration
async def call_real_llm(messages: list, model: str):
    """Mencoba memanggil server vLLM secara nyata. Jika gagal, return None."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.post(
                f"{settings.VLLM_API_BASE}/chat/completions",
                json={
                    "model": model,
                    "messages": messages,
                    "max_tokens": 512,
                    "temperature": 0.7
                }
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"[FALLBACK] Server LLM Asli ({settings.VLLM_API_BASE}) tidak dapat diakses: {e}")
        return None

@app.post("/v1/chat/completions")
async def chat_completions(request: dict):
    messages = request.get("messages", [])
    
    # Ambil pesan terakhir dari user
    last_user_message = ""
    for msg in reversed(messages):
        if msg.get("role") == "user":
            last_user_message = msg.get("content", "").lower()
            break
            
    # Triage Logic (Deteksi Niat Sederhana untuk MVP)
    agent_id = "GeneralAgent"
    model_used = settings.LLM_MODEL_ID
    simulated_response = ""
    
    if any(keyword in last_user_message for keyword in ["kode", "html", "script", "error", "css", "js", "python", "bug"]):
        agent_id = "CodeAgent"
        model_used = settings.CODE_MODEL_ID
        
        # Simulasi Autonomy: Menulis kode dan mengeksekusinya di Sandbox Docker
        execution_result = sandbox.execute_python("print('Hello AION')")
        log_snippet = execution_result['output']
        
        simulated_response = f"💻 **[{agent_id}]** (*{model_used}*)\nSaya telah mendeteksi permintaan terkait pemrograman. Menyusun struktur kode berdasarkan *best practices*...\n\n*Self-Correction Check:*\nKode telah diuji secara otomatis di dalam **Sandbox Docker Ephemeral** (`--network none`).\n**Log Output:**\n```text\n{log_snippet}\n```\nSemua pengujian berhasil dilewati. Apakah Anda ingin menyimpannya ke Workspace?"
    
    elif any(keyword in last_user_message for keyword in ["gambar", "kamera", "webcam", "foto", "visual", "segmentasi"]):
        agent_id = "VisionAgent"
        model_used = settings.VLM_MODEL_ID
        simulated_response = f"👁️ **[{agent_id}]** (*{model_used}*)\nMengaktifkan modul Live Vision. Saya menganalisis input visual/webcam Anda... Deteksi segmentasi objek selesai. Apakah Anda ingin saya menjelaskan secara detail apa yang saya tangkap dari layar?"
        
    elif any(keyword in last_user_message for keyword in ["dokumen", "dataset", "cari", "memori", "rag", "qdrant"]):
        agent_id = "RAGAgent"
        model_used = f"Vector DB + {settings.LLM_MODEL_ID}"
        
        # Simulasi Retrieval dari Vector DB
        search_results = vector_db.search(last_user_message)
        context_str = "\n".join([f"- {res['content']} (Score: {res['score']})" for res in search_results])
        
        # Simulasi Ekstraksi Entitas untuk Knowledge Graph
        entities = entity_ner.extract_entities(last_user_message)
        graph_data = f"{len(entities['nodes'])} Node & {len(entities['edges'])} Relasi diekstrak"
        
        simulated_response = f"📚 **[{agent_id}]** (*{model_used}*)\nMelakukan pencarian (*semantic search*) ke dalam Workspace Knowledge Graph Anda... Saya menemukan {len(search_results)} referensi dokumen yang relevan:\n\n{context_str}\n\n*Info Latar Belakang:* {graph_data} siap di-render di Canvas."
        
    else:
        # Fallback General LLM
        simulated_response = f"🌌 **[{agent_id}]** (*{model_used}*)\nSistem orkestrasi hibrida siap memproses perintah Anda. Memproses input: *\"{last_user_message[:50]}...\"*. Ada hal spesifik lain yang bisa saya bantu?"

    # === INTEGRASI NYATA DENGAN FALLBACK CERDAS ===
    # Siapkan pesan untuk LLM sesungguhnya dengan menyuntikkan peran agen
    real_messages = [
        {"role": "system", "content": f"Anda adalah {agent_id} di dalam AION Intelligence. Jawab dalam bahasa Indonesia yang ringkas dan canggih."}
    ] + messages
    
    # Coba tembak peladen LLM (vLLM) sungguhan
    real_response = await call_real_llm(real_messages, model_used)
    
    if real_response:
        final_response = f"🤖 **[{agent_id}]** *(Real Inference via {model_used})*\n{real_response}"
    else:
        final_response = f"⚠️ *(Mode Simulasi - Mesin Asli Offline)*\n{simulated_response}"

    # Return OpenAI-compatible response format
    return {
        "id": f"chatcmpl-{agent_id.lower()}-{int(time.time())}",
        "object": "chat.completion",
        "created": int(time.time()),
        "model": model_used,
        "choices": [{
            "index": 0,
            "message": {
                "role": "assistant",
                "content": final_response
            },
            "finish_reason": "stop"
        }]
    }
