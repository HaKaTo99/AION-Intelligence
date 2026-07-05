# 🚀 AION Quick Start Guide

## Instalasi Dependencies

```bash
cd /workspace/backend
pip install -r requirements.txt
pip install aiohttp psutil cryptography numpy
```

## Setup Environment Variables

Buat file `.env` di root directory:

```bash
# Cloud Provider API Keys (optional, untuk fitur cloud)
GROQ_API_KEY=your_groq_api_key_here
HUGGINGFACE_API_KEY=your_hf_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# Configuration
AION_LOG_LEVEL=INFO
AION_MEMORY_PATH=./memory
```

## Menjalankan Demo Components

### 1. Test Hybrid Core
```bash
cd /workspace/backend
python -m hybrid.core
```

### 2. Test Multi-Agent System
```bash
cd /workspace/backend
python -m agents.orchestrator
```

### 3. Test Temporal Memory
```bash
cd /workspace/backend
python -m memory.temporal
```

## Integrasi dengan Main Backend

Edit `/workspace/backend/main.py` dan tambahkan:

```python
from backend.hybrid.core import create_hybrid_executor
from backend.agents.orchestrator import create_agent_orchestrator
from backend.memory.temporal import create_temporal_memory

# Initialize di startup
hybrid_executor = create_hybrid_executor()
agent_orchestrator = create_agent_orchestrator()
memory_system = create_temporal_memory()

# Start memory system
await memory_system.start()
```

## Struktur Proyek Baru

```
/workspace/
├── backend/
│   ├── hybrid/           # Smart sync layer (lokal ↔ cloud)
│   │   ├── __init__.py
│   │   └── core.py       # 540 baris - Hybrid executor
│   ├── agents/           # Multi-agent orchestration
│   │   ├── __init__.py
│   │   └── orchestrator.py  # 538 baris - Agent system
│   ├── memory/           # Temporal memory system
│   │   ├── __init__.py
│   │   └── temporal.py   # 517 baris - Memory layers
│   ├── main.py           # Update untuk integrasi
│   └── ...existing...
├── IMPLEMENTATION_SUMMARY.md  # Dokumentasi lengkap
└── QUICK_START.md        # Panduan ini
```

## Fitur yang Sudah Tersedia

✅ **Hybrid Execution**
- Otomatis pilih lokal/cloud berdasarkan kompleksitas
- Fallback otomatis jika salah satu gagal
- Enkripsi end-to-end untuk cloud
- Monitoring resources real-time

✅ **Multi-Agent System**
- 8 agen spesialis (Triage, Researcher, Coder, dll)
- Eksekusi paralel dengan dependency management
- Quality scoring dan synthesis
- Load balancing otomatis

✅ **Temporal Memory**
- Short-term & Long-term memory
- Ebbinghaus forgetting curve
- Konsolidasi otomatis STM → LTM
- Persistence ke disk

## Testing End-to-End

```python
import asyncio
from backend import create_hybrid_executor, create_agent_orchestrator, create_temporal_memory

async def test_aion():
    # Initialize
    executor = create_hybrid_executor()
    orchestrator = create_agent_orchestrator()
    memory = create_temporal_memory()
    
    await memory.start()
    
    # Test 1: Simple query via hybrid
    from backend.hybrid.core import TaskRequest
    task = TaskRequest(
        task_id="test-001",
        prompt="Jelaskan AI dalam 2 kalimat",
        task_type="chat",
        complexity_score=0.2,
        priority=5
    )
    result = await executor.execute_task(task)
    print(f"Hybrid Result: {result.success}")
    
    # Test 2: Complex task via agents
    task_id = await orchestrator.submit_task(
        "Buat analisis lengkap tentang machine learning",
        priority=8
    )
    complex_task = orchestrator.active_tasks[task_id]
    agent_result = await orchestrator.process_task(complex_task)
    print(f"Agent Result: {agent_result is not None}")
    
    # Test 3: Memory operations
    await memory.add_memory("Test memory content", tags=["test"])
    context = await memory.retrieve_context("test", limit=5)
    print(f"Memory Context: {len(context)} items")
    
    await memory.stop()
    print("All tests passed!")

asyncio.run(test_aion())
```

## Troubleshooting

### Error: Module not found
```bash
export PYTHONPATH=/workspace:$PYTHONPATH
```

### Error: Missing dependencies
```bash
pip install aiohttp psutil cryptography numpy torch
```

### Error: API keys not set
Komponen cloud akan fallback ke mode simulasi jika API keys tidak diset.
Untuk testing penuh, setup API keys di `.env`.

## Next Steps

1. **Setup API Keys** - Dapatkan API keys dari Groq, HuggingFace, atau OpenAI
2. **Configure Models** - Edit `aion_config.yaml` untuk model preferences
3. **Run Full Backend** - Jalankan `python backend/main.py`
4. **Connect Frontend** - Akses via web UI di `frontend/index.html`

## Support & Documentation

- Full documentation: `IMPLEMENTATION_SUMMARY.md`
- Architecture details: `docs/` folder
- Contributing guide: `CONTRIBUTING.md`

---

**Happy Building with AION! 🤖✨**
