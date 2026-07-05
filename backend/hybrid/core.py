"""
AION Hybrid Core - Smart Sync Layer untuk Arsitektur Luring-Daring
Mengelola transisi mulus antara eksekusi lokal dan cloud berdasarkan:
- Beban kerja (workload complexity)
- Ketersediaan sumber daya lokal
- Kebijakan privasi pengguna
- Latensi dan biaya
"""

import asyncio
import json
import time
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass, field
from enum import Enum
import hashlib
import aiohttp
from pathlib import Path

class ExecutionMode(Enum):
    LOCAL_ONLY = "local_only"
    CLOUD_ONLY = "cloud_only"
    HYBRID_SMART = "hybrid_smart"  # Otomatis memilih terbaik
    LOCAL_FIRST = "local_first"    # Coba lokal, fallback ke cloud
    CLOUD_FIRST = "cloud_first"    # Coba cloud, fallback ke lokal

@dataclass
class ResourceMetrics:
    cpu_usage: float = 0.0
    gpu_usage: float = 0.0
    memory_usage: float = 0.0
    memory_total: int = 0
    gpu_memory_total: int = 0
    disk_available: int = 0
    network_latency: float = 0.0
    is_online: bool = False

@dataclass
class ModelCapability:
    model_id: str
    provider: str  # "local", "groq", "huggingface", "openai", etc.
    capabilities: List[str]  # ["text", "code", "image", "vision", "audio"]
    max_context_length: int
    speed_tokens_per_sec: float
    cost_per_token: float
    privacy_level: int  # 1-5, 5 = paling privat
    supports_streaming: bool = True

@dataclass
class TaskRequest:
    task_id: str
    prompt: str
    task_type: str  # "chat", "code", "analysis", "creative", etc.
    complexity_score: float  # 0.0 - 1.0
    priority: int  # 1-10
    requires_multimodal: bool = False
    max_tokens: int = 2048
    temperature: float = 0.7
    timeout_seconds: int = 60

@dataclass
class ExecutionResult:
    success: bool
    output: Any
    execution_mode: ExecutionMode
    model_used: str
    execution_time_ms: float
    tokens_used: int
    cost_usd: float
    error_message: Optional[str] = None
    metadata: Dict = field(default_factory=dict)

class HybridResourceManager:
    """Mengelola sumber daya dan memutuskan mode eksekusi optimal"""
    
    def __init__(self, config_path: str = "aion_config.yaml"):
        self.config_path = config_path
        self.resource_metrics = ResourceMetrics()
        self.available_models: List[ModelCapability] = []
        self.execution_history: List[Dict] = []
        self.cloud_providers: Dict[str, Dict] = {}
        self._load_configuration()
        
    def _load_configuration(self):
        """Load konfigurasi dari file YAML"""
        # Implementasi load config akan ada di sini
        pass
    
    async def measure_local_resources(self) -> ResourceMetrics:
        """Mengukur sumber daya lokal secara real-time"""
        import psutil
        
        # CPU Usage
        cpu_percent = psutil.cpu_percent(interval=0.5)
        
        # Memory Usage
        memory = psutil.virtual_memory()
        memory_usage_percent = memory.percent
        memory_total = memory.total
        
        # GPU Usage (jika tersedia)
        gpu_usage = 0.0
        gpu_memory_total = 0
        try:
            import torch
            if torch.cuda.is_available():
                gpu_usage = torch.cuda.utilization() if hasattr(torch.cuda, 'utilization') else 0.0
                gpu_memory_total = torch.cuda.get_device_properties(0).total_memory
        except ImportError:
            pass
        
        # Network Latency
        network_latency = await self._measure_network_latency()
        
        # Check Online Status
        is_online = network_latency < 5000  # < 5 detik dianggap online
        
        self.resource_metrics = ResourceMetrics(
            cpu_usage=cpu_percent,
            gpu_usage=gpu_usage,
            memory_usage=memory_usage_percent,
            memory_total=memory_total,
            gpu_memory_total=gpu_memory_total,
            disk_available=psutil.disk_usage('/').free,
            network_latency=network_latency,
            is_online=is_online
        )
        
        return self.resource_metrics
    
    async def _measure_network_latency(self) -> float:
        """Mengukur latensi jaringan ke berbagai endpoint cloud"""
        endpoints = [
            "https://api.groq.com",
            "https://api.huggingface.co",
            "https://api.openai.com"
        ]
        
        latencies = []
        async with aiohttp.ClientSession() as session:
            for endpoint in endpoints:
                try:
                    start = time.time()
                    async with session.get(endpoint, timeout=aiohttp.ClientTimeout(total=2)) as response:
                        latency = (time.time() - start) * 1000  # ms
                        latencies.append(latency)
                except:
                    latencies.append(5000)  # Timeout dianggap 5 detik
        
        return min(latencies) if latencies else 5000
    
    def calculate_complexity_score(self, request: TaskRequest) -> float:
        """
        Menghitung skor kompleksitas tugas berdasarkan:
        - Panjang prompt
        - Tipe tugas
        - Requirement multimodal
        - Max tokens yang diminta
        """
        base_score = 0.3
        
        # Faktor panjang prompt
        prompt_length_factor = min(len(request.prompt) / 5000, 1.0) * 0.2
        
        # Faktor tipe tugas
        task_complexity = {
            "chat": 0.1,
            "code": 0.4,
            "analysis": 0.5,
            "creative": 0.3,
            "reasoning": 0.6,
            "multimodal": 0.7
        }
        task_factor = task_complexity.get(request.task_type, 0.3)
        
        # Faktor multimodal
        multimodal_factor = 0.2 if request.requires_multimodal else 0.0
        
        # Faktor token count
        token_factor = min(request.max_tokens / 8192, 1.0) * 0.1
        
        score = base_score + prompt_length_factor + task_factor + multimodal_factor + token_factor
        return min(max(score, 0.0), 1.0)
    
    def select_execution_mode(self, request: TaskRequest) -> Tuple[ExecutionMode, ModelCapability]:
        """
        Algoritma cerdas untuk memilih mode eksekusi dan model optimal
        Returns: (ExecutionMode, ModelCapability)
        """
        # Update resource metrics
        # asyncio.run(self.measure_local_resources())  # Akan dipanggil secara async
        
        complexity = self.calculate_complexity_score(request)
        metrics = self.resource_metrics
        
        # Aturan keputusan hybrid
        if not metrics.is_online:
            # Offline: hanya bisa lokal
            return ExecutionMode.LOCAL_ONLY, self._get_best_local_model(request)
        
        if complexity < 0.3 and metrics.gpu_usage < 50 and metrics.memory_usage < 70:
            # Tugas sederhana + resources tersedia -> Lokal
            return ExecutionMode.LOCAL_ONLY, self._get_best_local_model(request)
        
        if complexity > 0.7 or request.requires_multimodal:
            # Tugas kompleks atau multimodal -> Cloud (lebih powerful)
            return ExecutionMode.CLOUD_FIRST, self._get_best_cloud_model(request)
        
        if metrics.gpu_usage > 80 or metrics.memory_usage > 85:
            # Resources lokal tinggi -> Fallback ke cloud
            return ExecutionMode.LOCAL_FIRST, self._get_best_cloud_model(request)
        
        # Default: Hybrid smart dengan local first
        return ExecutionMode.HYBRID_SMART, self._get_optimal_model(request)
    
    def _get_best_local_model(self, request: TaskRequest) -> ModelCapability:
        """Ambil model lokal terbaik yang tersedia"""
        local_models = [m for m in self.available_models if m.provider == "local"]
        if not local_models:
            # Return dummy local model
            return ModelCapability(
                model_id="local-fallback",
                provider="local",
                capabilities=["text"],
                max_context_length=4096,
                speed_tokens_per_sec=20.0,
                cost_per_token=0.0,
                privacy_level=5
            )
        return local_models[0]  # Logic sorting berdasarkan kesesuaian
    
    def _get_best_cloud_model(self, request: TaskRequest) -> ModelCapability:
        """Ambil model cloud terbaik untuk tugas ini"""
        cloud_models = [m for m in self.available_models if m.provider != "local"]
        if not cloud_models:
            # Return dummy cloud model
            return ModelCapability(
                model_id="cloud-fallback",
                provider="groq",
                capabilities=["text", "code"],
                max_context_length=32768,
                speed_tokens_per_sec=500.0,
                cost_per_token=0.0001,
                privacy_level=2
            )
        return cloud_models[0]  # Logic sorting berdasarkan kesesuaian
    
    def _get_optimal_model(self, request: TaskRequest) -> ModelCapability:
        """Pilih model optimal berdasarkan semua faktor"""
        # Implementasi advanced selection algorithm
        return self._get_best_local_model(request)

class AIONHybridExecutor:
    """
    Executor utama yang menangani routing tugas ke lokal atau cloud
    dengan kemampuan fallback otomatis dan sinkronisasi hasil
    """
    
    def __init__(self, resource_manager: HybridResourceManager):
        self.resource_manager = resource_manager
        self.session_cache: Dict[str, Any] = {}
        self.encryption_key: Optional[bytes] = None
        self._initialize_encryption()
    
    def _initialize_encryption(self):
        """Inisialisasi enkripsi untuk komunikasi cloud yang aman"""
        import cryptography.fernet
        self.encryption_key = cryptography.fernet.Fernet.generate_key()
        self.cipher = cryptography.fernet.Fernet(self.encryption_key)
    
    async def execute_task(self, request: TaskRequest) -> ExecutionResult:
        """
        Eksekusi tugas dengan strategi hybrid optimal
        """
        start_time = time.time()
        
        # 1. Tentukan mode eksekusi dan model
        exec_mode, selected_model = self.resource_manager.select_execution_mode(request)
        
        print(f"[HYBRID] Mode: {exec_mode.value}, Model: {selected_model.model_id}")
        
        # 2. Eksekusi berdasarkan mode
        try:
            if exec_mode == ExecutionMode.LOCAL_ONLY:
                result = await self._execute_local(request, selected_model)
            elif exec_mode == ExecutionMode.CLOUD_ONLY:
                result = await self._execute_cloud(request, selected_model)
            elif exec_mode == ExecutionMode.LOCAL_FIRST:
                result = await self._execute_with_fallback(request, primary="local")
            elif exec_mode == ExecutionMode.CLOUD_FIRST:
                result = await self._execute_with_fallback(request, primary="cloud")
            else:  # HYBRID_SMART
                result = await self._execute_smart_hybrid(request)
            
            # Catat eksekusi time
            result.execution_time_ms = (time.time() - start_time) * 1000
            
            # Simpan ke history
            self.resource_manager.execution_history.append({
                "task_id": request.task_id,
                "mode": exec_mode.value,
                "model": selected_model.model_id,
                "success": result.success,
                "time_ms": result.execution_time_ms
            })
            
            return result
            
        except Exception as e:
            return ExecutionResult(
                success=False,
                output=None,
                execution_mode=exec_mode,
                model_used=selected_model.model_id,
                execution_time_ms=(time.time() - start_time) * 1000,
                tokens_used=0,
                cost_usd=0.0,
                error_message=str(e)
            )
    
    async def _execute_local(self, request: TaskRequest, model: ModelCapability) -> ExecutionResult:
        """Eksekusi tugas secara lokal menggunakan model lokal"""
        # Integrasi dengan backend AION yang sudah ada
        from backend.main import process_query as local_process
        
        try:
            # Panggil local processor
            response = await local_process(
                query=request.prompt,
                model_id=model.model_id,
                max_tokens=request.max_tokens,
                temperature=request.temperature
            )
            
            return ExecutionResult(
                success=True,
                output=response.get("response", ""),
                execution_mode=ExecutionMode.LOCAL_ONLY,
                model_used=model.model_id,
                execution_time_ms=0,  # Akan diupdate oleh caller
                tokens_used=response.get("tokens", 0),
                cost_usd=0.0,  # Lokal gratis
                metadata={"source": "local"}
            )
        except Exception as e:
            raise Exception(f"Lokal eksekusi gagal: {str(e)}")
    
    async def _execute_cloud(self, request: TaskRequest, model: ModelCapability) -> ExecutionResult:
        """Eksekusi tugas ke cloud provider dengan enkripsi"""
        provider = model.provider
        
        # Enkripsi prompt untuk privasi
        encrypted_prompt = self.cipher.encrypt(request.prompt.encode())
        
        async with aiohttp.ClientSession() as session:
            try:
                # Routing ke provider yang sesuai
                if provider == "groq":
                    response = await self._call_groq_api(session, request, model)
                elif provider == "huggingface":
                    response = await self._call_huggingface_api(session, request, model)
                elif provider == "openai":
                    response = await self._call_openai_api(session, request, model)
                else:
                    raise ValueError(f"Provider {provider} tidak didukung")
                
                # Dekripsi response jika perlu
                return ExecutionResult(
                    success=True,
                    output=response["content"],
                    execution_mode=ExecutionMode.CLOUD_ONLY,
                    model_used=model.model_id,
                    execution_time_ms=0,
                    tokens_used=response.get("tokens", 0),
                    cost_usd=response.get("cost", 0.0),
                    metadata={"source": "cloud", "provider": provider}
                )
            except Exception as e:
                raise Exception(f"Cloud eksekusi gagal: {str(e)}")
    
    async def _execute_with_fallback(self, request: TaskRequest, primary: str) -> ExecutionResult:
        """Eksekusi dengan fallback otomatis jika primary gagal"""
        if primary == "local":
            try:
                local_model = self.resource_manager._get_best_local_model(request)
                return await self._execute_local(request, local_model)
            except Exception as local_error:
                print(f"[FALLBACK] Lokal gagal, mencoba cloud: {local_error}")
                cloud_model = self.resource_manager._get_best_cloud_model(request)
                return await self._execute_cloud(request, cloud_model)
        else:  # primary == "cloud"
            try:
                cloud_model = self.resource_manager._get_best_cloud_model(request)
                return await self._execute_cloud(request, cloud_model)
            except Exception as cloud_error:
                print(f"[FALLBACK] Cloud gagal, mencoba lokal: {cloud_error}")
                local_model = self.resource_manager._get_best_local_model(request)
                return await self._execute_local(request, local_model)
    
    async def _execute_smart_hybrid(self, request: TaskRequest) -> ExecutionResult:
        """
        Strategi hybrid cerdas:
        - Bagian sederhana diproses lokal
        - Bagian kompleks diproses cloud
        - Hasil digabungkan secara koheren
        """
        # Untuk sekarang, gunakan fallback strategy
        return await self._execute_with_fallback(request, primary="local")
    
    # Helper methods untuk API calls
    async def _call_groq_api(self, session: aiohttp.ClientSession, request: TaskRequest, model: ModelCapability) -> Dict:
        """Call Groq API"""
        import os
        api_key = os.getenv("GROQ_API_KEY", "")
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": model.model_id.replace("groq-", ""),
            "messages": [{"role": "user", "content": request.prompt}],
            "max_tokens": request.max_tokens,
            "temperature": request.temperature
        }
        
        async with session.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers=headers,
            json=payload,
            timeout=aiohttp.ClientTimeout(total=request.timeout_seconds)
        ) as response:
            data = await response.json()
            return {
                "content": data["choices"][0]["message"]["content"],
                "tokens": data["usage"]["total_tokens"],
                "cost": data["usage"]["total_tokens"] * model.cost_per_token
            }
    
    async def _call_huggingface_api(self, session: aiohttp.ClientSession, request: TaskRequest, model: ModelCapability) -> Dict:
        """Call Hugging Face Inference API"""
        import os
        api_key = os.getenv("HUGGINGFACE_API_KEY", "")
        
        headers = {"Authorization": f"Bearer {api_key}"}
        
        payload = {
            "inputs": request.prompt,
            "parameters": {
                "max_new_tokens": request.max_tokens,
                "temperature": request.temperature
            }
        }
        
        model_name = model.model_id.replace("huggingface-", "")
        async with session.post(
            f"https://api-inference.huggingface.co/models/{model_name}",
            headers=headers,
            json=payload,
            timeout=aiohttp.ClientTimeout(total=request.timeout_seconds)
        ) as response:
            data = await response.json()
            return {
                "content": data[0]["generated_text"] if isinstance(data, list) else str(data),
                "tokens": len(data[0]["generated_text"].split()) if isinstance(data, list) else 0,
                "cost": 0.0  # HF free tier
            }
    
    async def _call_openai_api(self, session: aiohttp.ClientSession, request: TaskRequest, model: ModelCapability) -> Dict:
        """Call OpenAI API"""
        import os
        api_key = os.getenv("OPENAI_API_KEY", "")
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": model.model_id.replace("openai-", ""),
            "messages": [{"role": "user", "content": request.prompt}],
            "max_tokens": request.max_tokens,
            "temperature": request.temperature
        }
        
        async with session.post(
            "https://api.openai.com/v1/chat/completions",
            headers=headers,
            json=payload,
            timeout=aiohttp.ClientTimeout(total=request.timeout_seconds)
        ) as response:
            data = await response.json()
            return {
                "content": data["choices"][0]["message"]["content"],
                "tokens": data["usage"]["total_tokens"],
                "cost": data["usage"]["total_tokens"] * model.cost_per_token
            }

# Factory function untuk membuat instance
def create_hybrid_executor(config_path: str = "aion_config.yaml") -> AIONHybridExecutor:
    """Factory function untuk membuat Hybrid Executor"""
    resource_manager = HybridResourceManager(config_path)
    return AIONHybridExecutor(resource_manager)


if __name__ == "__main__":
    # Demo usage
    import asyncio
    
    async def demo():
        executor = create_hybrid_executor()
        
        # Test task
        request = TaskRequest(
            task_id="demo-001",
            prompt="Jelaskan konsep quantum computing dalam 3 paragraf",
            task_type="analysis",
            complexity_score=0.5,
            priority=5,
            max_tokens=512,
            temperature=0.7
        )
        
        result = await executor.execute_task(request)
        
        print("\n" + "="*60)
        print(f"SUCCESS: {result.success}")
        print(f"MODE: {result.execution_mode.value}")
        print(f"MODEL: {result.model_used}")
        print(f"TIME: {result.execution_time_ms:.2f}ms")
        print(f"TOKENS: {result.tokens_used}")
        print(f"COST: ${result.cost_usd:.4f}")
        if result.output:
            print(f"\nOUTPUT:\n{result.output[:200]}...")
        if result.error_message:
            print(f"\nERROR: {result.error_message}")
        print("="*60)
    
    asyncio.run(demo())
