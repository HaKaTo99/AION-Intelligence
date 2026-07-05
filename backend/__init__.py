"""
AION Backend - AI Orchestration & Integration Network
Sistem AI terpadu dengan kemampuan hybrid (lokal + cloud),
multi-agent orchestration, dan temporal memory system.
"""

__version__ = "1.0.0"
__author__ = "AION Team"

# Komponen utama
from backend.hybrid.core import AIONHybridExecutor, create_hybrid_executor
from backend.agents.orchestrator import MetaAgentCoordinator, create_agent_orchestrator
from backend.memory.temporal import TemporalMemorySystem, create_temporal_memory

__all__ = [
    'AIONHybridExecutor',
    'create_hybrid_executor',
    'MetaAgentCoordinator', 
    'create_agent_orchestrator',
    'TemporalMemorySystem',
    'create_temporal_memory'
]
