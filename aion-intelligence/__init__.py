"""
AION Intelligence - Package Initialization
Meta-Orchestrator yang menyatukan semua AI besar menjadi satu kesatuan utuh
"""

from .core.meta_orchestrator import (
    AIONIntelligenceCore,
    AIModel,
    AICapability,
    ModelProfile,
    TaskDecomposition,
    ExecutionResult,
    quick_query,
    compare_models_for_task,
)

__version__ = "1.0.0"
__author__ = "AION Team"
__description__ = "Multi-AI Meta-Orchestrator combining best capabilities from all major AI models"

__all__ = [
    "AIONIntelligenceCore",
    "AIModel",
    "AICapability",
    "ModelProfile",
    "TaskDecomposition",
    "ExecutionResult",
    "quick_query",
    "compare_models_for_task",
]
