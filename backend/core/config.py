import os
import yaml
from pydantic_settings import BaseSettings
from core.hardware import profiler

# Mencoba memuat dari aion_config.yaml di root proyek jika ada
_yaml_config = {}
_config_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'aion_config.yaml')

if os.path.exists(_config_path):
    try:
        with open(_config_path, 'r') as f:
            _yaml_config = yaml.safe_load(f)
    except Exception as e:
        print(f"[WARNING] Gagal memuat aion_config.yaml: {e}")

class Settings(BaseSettings):
    PROJECT_NAME: str = "AION Intelligence API"
    VERSION: str = "0.1.0-alpha"
    
    # Logika Cerdas: Fallback model disesuaikan dengan spek perangkat keras
    _default_llm = "qwen/Qwen-3.6-72B"
    if profiler.profile == "POTATO":
        _default_llm = "remote/api-fallback"
    elif profiler.profile == "MEDIUM":
        _default_llm = "qwen/Qwen-3.6-7B"
        
    # Model Abstraction Layer (dengan fallback ke nilai default jika YAML tidak terisi)
    LLM_MODEL_ID: str = _yaml_config.get('servers', {}).get('vllm_text', {}).get('model', _default_llm)
    VLM_MODEL_ID: str = _yaml_config.get('servers', {}).get('vllm_vision', {}).get('model', "qwen/Qwen-VL")
    CODE_MODEL_ID: str = _yaml_config.get('agents', {}).get('code_model', "qwen/CodeQwen")
    
    # API endpoints (Bridging ke Real Hardware)
    VLLM_API_BASE: str = _yaml_config.get('servers', {}).get('vllm_text', {}).get('url', "http://127.0.0.1:8001/v1")
    VLLM_VISION_API_BASE: str = _yaml_config.get('servers', {}).get('vllm_vision', {}).get('url', "http://127.0.0.1:8002/v1")
    COMFYUI_API_BASE: str = _yaml_config.get('servers', {}).get('comfyui', {}).get('url', "http://127.0.0.1:8188")
    QDRANT_API_BASE: str = _yaml_config.get('servers', {}).get('qdrant', {}).get('url', "http://127.0.0.1:6333")

settings = Settings()
