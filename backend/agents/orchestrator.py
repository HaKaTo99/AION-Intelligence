"""
AION Multi-Agent Orchestration System
Sistem agen hierarkis dengan Meta-Agent Coordinator untuk menangani tugas kompleks
dengan memecahnya ke agen-agen spesialis yang bekerja paralel
"""

import asyncio
import json
import time
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass, field
from enum import Enum
from abc import ABC, abstractmethod
import hashlib

class AgentRole(Enum):
    TRIAGE = "triage"           # Router utama
    RESEARCHER = "researcher"   # Pencari informasi
    CODER = "coder"            # Penulis kode
    ANALYST = "analyst"        # Analis data
    CREATIVE = "creative"      # Konten kreatif
    CRITIC = "critic"          # Reviewer dan validator
    SYNTHESIZER = "synthesizer" # Penggabungan hasil
    PLANNER = "planner"        # Perencana tugas

class TaskPriority(Enum):
    LOW = 1
    MEDIUM = 5
    HIGH = 8
    CRITICAL = 10

@dataclass
class AgentCapability:
    role: AgentRole
    skills: List[str]
    max_concurrent_tasks: int
    preferred_model_types: List[str]
    can_delegate: bool = False

@dataclass
class SubTask:
    task_id: str
    description: str
    assigned_agent: AgentRole
    priority: TaskPriority
    dependencies: List[str] = field(default_factory=list)
    status: str = "pending"  # pending, running, completed, failed
    result: Optional[Any] = None
    error: Optional[str] = None
    started_at: Optional[float] = None
    completed_at: Optional[float] = None

@dataclass
class ComplexTask:
    task_id: str
    original_prompt: str
    decomposed_tasks: List[SubTask] = field(default_factory=list)
    final_result: Optional[Any] = None
    status: str = "pending"
    created_at: float = field(default_factory=time.time)

class BaseAgent(ABC):
    """Base class untuk semua agen"""
    
    def __init__(self, agent_id: str, capability: AgentCapability):
        self.agent_id = agent_id
        self.capability = capability
        self.current_tasks: List[str] = []
        self.completed_tasks: int = 0
        self.failed_tasks: int = 0
    
    @abstractmethod
    async def execute(self, task: SubTask) -> Any:
        """Eksekusi tugas spesifik agen"""
        pass
    
    def can_accept_task(self) -> bool:
        """Cek apakah agen bisa menerima tugas baru"""
        return len(self.current_tasks) < self.capability.max_concurrent_tasks
    
    def get_status(self) -> Dict:
        """Dapatkan status agen"""
        return {
            "agent_id": self.agent_id,
            "role": self.capability.role.value,
            "active_tasks": len(self.current_tasks),
            "completed": self.completed_tasks,
            "failed": self.failed_tasks,
            "available": self.can_accept_task()
        }

class TriageAgent(BaseAgent):
    """Agen triage untuk routing dan dekomposisi tugas"""
    
    def __init__(self):
        super().__init__(
            "triage-001",
            AgentCapability(
                role=AgentRole.TRIAGE,
                skills=["routing", "decomposition", "planning"],
                max_concurrent_tasks=10,
                preferred_model_types=["reasoning", "planning"],
                can_delegate=True
            )
        )
    
    async def execute(self, task: SubTask) -> ComplexTask:
        """Dekomposisi tugas kompleks menjadi sub-tugas"""
        prompt = task.description
        
        # Analisis kompleksitas dan tentukan kebutuhan agen
        required_agents = await self._analyze_task_requirements(prompt)
        
        # Buat rencana eksekusi
        complex_task = ComplexTask(
            task_id=task.task_id,
            original_prompt=prompt,
            status="planned"
        )
        
        # Decompose menjadi sub-tugas
        sub_tasks = await self._decompose_task(prompt, required_agents)
        complex_task.decomposed_tasks = sub_tasks
        
        return complex_task
    
    async def _analyze_task_requirements(self, prompt: str) -> List[AgentRole]:
        """Analisis prompt untuk menentukan agen yang dibutuhkan"""
        required = [AgentRole.RESEARCHER]  # Default selalu butuh researcher
        
        prompt_lower = prompt.lower()
        
        if any(word in prompt_lower for word in ["code", "program", "script", "function"]):
            required.append(AgentRole.CODER)
        
        if any(word in prompt_lower for word in ["analyze", "data", "statistic", "chart"]):
            required.append(AgentRole.ANALYST)
        
        if any(word in prompt_lower for word in ["write", "create", "story", "content", "article"]):
            required.append(AgentRole.CREATIVE)
        
        if any(word in prompt_lower for word in ["plan", "strategy", "roadmap"]):
            required.append(AgentRole.PLANNER)
        
        # Selalu tambahkan critic untuk validasi
        required.append(AgentRole.CRITIC)
        
        # Tambahkan synthesizer jika multi-agen
        if len(required) > 2:
            required.append(AgentRole.SYNTHESIZER)
        
        return required
    
    async def _decompose_task(self, prompt: str, agents: List[AgentRole]) -> List[SubTask]:
        """Buat sub-tugas berdasarkan agen yang dibutuhkan"""
        sub_tasks = []
        
        for i, agent_role in enumerate(agents):
            sub_task = SubTask(
                task_id=f"{prompt[:20]}-{agent_role.value}-{i}",
                description=f"Execute {agent_role.value} task for: {prompt}",
                assigned_agent=agent_role,
                priority=TaskPriority.MEDIUM,
                dependencies=[sub_tasks[i-1].task_id] if i > 0 else []
            )
            sub_tasks.append(sub_task)
        
        return sub_tasks

class ResearcherAgent(BaseAgent):
    """Agen peneliti untuk mencari dan mengumpulkan informasi"""
    
    def __init__(self):
        super().__init__(
            "researcher-001",
            AgentCapability(
                role=AgentRole.RESEARCHER,
                skills=["search", "information_retrieval", "fact_checking"],
                max_concurrent_tasks=5,
                preferred_model_types=["search", "knowledge"]
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Lakukan penelitian dan kumpulkan informasi"""
        # Implementasi RAG search atau web search
        return {
            "sources": ["source1", "source2"],
            "findings": "Research findings here",
            "confidence": 0.85
        }

class CoderAgent(BaseAgent):
    """Agen penulis kode"""
    
    def __init__(self):
        super().__init__(
            "coder-001",
            AgentCapability(
                role=AgentRole.CODER,
                skills=["python", "javascript", "debugging", "optimization"],
                max_concurrent_tasks=3,
                preferred_model_types=["code", "reasoning"]
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Tulis dan test kode"""
        # Integrasi dengan sandbox
        return {
            "code": "print('Hello World')",
            "language": "python",
            "tests_passed": True,
            "performance_score": 0.92
        }

class AnalystAgent(BaseAgent):
    """Agen analis data"""
    
    def __init__(self):
        super().__init__(
            "analyst-001",
            AgentCapability(
                role=AgentRole.ANALYST,
                skills=["data_analysis", "statistics", "visualization"],
                max_concurrent_tasks=4,
                preferred_model_types=["analysis", "math"]
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Analisis data dan buat insight"""
        return {
            "insights": ["Insight 1", "Insight 2"],
            "charts": [],
            "summary": "Analysis summary"
        }

class CreativeAgent(BaseAgent):
    """Agen konten kreatif"""
    
    def __init__(self):
        super().__init__(
            "creative-001",
            AgentCapability(
                role=AgentRole.CREATIVE,
                skills=["writing", "storytelling", "copywriting"],
                max_concurrent_tasks=6,
                preferred_model_types=["creative", "language"]
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Buat konten kreatif"""
        return {
            "content": "Creative content here",
            "style": "professional",
            "word_count": 500
        }

class CriticAgent(BaseAgent):
    """Agen reviewer dan validator"""
    
    def __init__(self):
        super().__init__(
            "critic-001",
            AgentCapability(
                role=AgentRole.CRITIC,
                skills=["validation", "quality_check", "error_detection"],
                max_concurrent_tasks=8,
                preferred_model_types=["reasoning", "critical"]
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Review dan validasi hasil"""
        return {
            "is_valid": True,
            "issues": [],
            "suggestions": ["Improvement 1"],
            "quality_score": 0.88
        }

class SynthesizerAgent(BaseAgent):
    """Agen penggabungan hasil dari multiple agen"""
    
    def __init__(self):
        super().__init__(
            "synthesizer-001",
            AgentCapability(
                role=AgentRole.SYNTHESIZER,
                skills=["synthesis", "summarization", "coherence"],
                max_concurrent_tasks=3,
                preferred_model_types=["language", "reasoning"],
                can_delegate=False
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Gabungkan hasil dari berbagai agen menjadi koheren"""
        return {
            "synthesized_result": "Final synthesized output",
            "coherence_score": 0.91,
            "completeness": 0.95
        }

class PlannerAgent(BaseAgent):
    """Agen perencana strategis"""
    
    def __init__(self):
        super().__init__(
            "planner-001",
            AgentCapability(
                role=AgentRole.PLANNER,
                skills=["planning", "strategy", "roadmapping"],
                max_concurrent_tasks=4,
                preferred_model_types=["reasoning", "planning"]
            )
        )
    
    async def execute(self, task: SubTask) -> Any:
        """Buat rencana dan strategi"""
        return {
            "plan": {"steps": ["Step 1", "Step 2"]},
            "timeline": "Estimated timeline",
            "resources_needed": ["Resource 1"]
        }

class MetaAgentCoordinator:
    """
    Koordinator pusat yang mengelola seluruh agen
    - Menerima tugas kompleks
    - Mendekomposisi menjadi sub-tugas
    - Menugaskan ke agen yang tepat
    - Mengkoordinasi eksekusi paralel
    - Mensintesis hasil akhir
    """
    
    def __init__(self):
        self.agents: Dict[AgentRole, BaseAgent] = {}
        self.task_queue: asyncio.Queue = asyncio.Queue()
        self.active_tasks: Dict[str, ComplexTask] = {}
        self._initialize_agents()
    
    def _initialize_agents(self):
        """Inisialisasi semua agen"""
        self.agents[AgentRole.TRIAGE] = TriageAgent()
        self.agents[AgentRole.RESEARCHER] = ResearcherAgent()
        self.agents[AgentRole.CODER] = CoderAgent()
        self.agents[AgentRole.ANALYST] = AnalystAgent()
        self.agents[AgentRole.CREATIVE] = CreativeAgent()
        self.agents[AgentRole.CRITIC] = CriticAgent()
        self.agents[AgentRole.SYNTHESIZER] = SynthesizerAgent()
        self.agents[AgentRole.PLANNER] = PlannerAgent()
    
    async def submit_task(self, prompt: str, priority: TaskPriority = TaskPriority.MEDIUM) -> str:
        """Submit tugas baru ke sistem"""
        task_id = hashlib.md5(f"{prompt}{time.time()}".encode()).hexdigest()[:12]
        
        complex_task = ComplexTask(
            task_id=task_id,
            original_prompt=prompt,
            status="submitted"
        )
        
        self.active_tasks[task_id] = complex_task
        await self.task_queue.put((complex_task, priority))
        
        return task_id
    
    async def process_task(self, complex_task: ComplexTask) -> Any:
        """Proses tugas kompleks melalui seluruh pipeline agen"""
        print(f"[COORDINATOR] Memproses tugas: {complex_task.task_id}")
        
        # Step 1: Triage untuk dekomposisi
        triage_agent = self.agents[AgentRole.TRIAGE]
        triage_task = SubTask(
            task_id=f"{complex_task.task_id}-triage",
            description=complex_task.original_prompt,
            assigned_agent=AgentRole.TRIAGE,
            priority=TaskPriority.HIGH
        )
        
        decomposed_task = await triage_agent.execute(triage_task)
        complex_task.decomposed_tasks = decomposed_task.decomposed_tasks
        complex_task.status = "decomposed"
        
        print(f"[COORDINATOR] Tugas didekomposisi menjadi {len(complex_task.decomposed_tasks)} sub-tugas")
        
        # Step 2: Eksekusi sub-tugas secara paralel/berurutan berdasarkan dependencies
        results = await self._execute_sub_tasks(complex_task.decomposed_tasks)
        
        # Step 3: Sintesis hasil jika ada multiple results
        if len(results) > 1:
            synthesis_result = await self._synthesize_results(results)
            complex_task.final_result = synthesis_result
        elif len(results) == 1:
            complex_task.final_result = results[0]
        else:
            complex_task.final_result = None
        
        complex_task.status = "completed"
        return complex_task.final_result
    
    async def _execute_sub_tasks(self, sub_tasks: List[SubTask]) -> List[Any]:
        """Eksekusi sub-tugas dengan memperhatikan dependencies"""
        results = []
        
        # Group tasks by dependencies untuk eksekusi paralel
        pending_tasks = sub_tasks.copy()
        completed_task_ids = set()
        
        while pending_tasks:
            # Cari tasks yang dependencies-nya sudah selesai
            ready_tasks = []
            still_pending = []
            
            for task in pending_tasks:
                deps_met = all(dep_id in completed_task_ids for dep_id in task.dependencies)
                if deps_met:
                    ready_tasks.append(task)
                else:
                    still_pending.append(task)
            
            if not ready_tasks:
                # Deadlock detection
                if still_pending:
                    print(f"[COORDINATOR] Warning: Potential deadlock detected")
                    break
                break
            
            # Eksekusi ready tasks secara paralel
            parallel_results = await asyncio.gather(
                *[self._execute_single_task(task) for task in ready_tasks],
                return_exceptions=True
            )
            
            # Process results
            for task, result in zip(ready_tasks, parallel_results):
                if isinstance(result, Exception):
                    task.status = "failed"
                    task.error = str(result)
                    print(f"[COORDINATOR] Task {task.task_id} failed: {result}")
                else:
                    task.status = "completed"
                    task.result = result
                    task.completed_at = time.time()
                    completed_task_ids.add(task.task_id)
                    results.append(result)
                    print(f"[COORDINATOR] Task {task.task_id} completed")
            
            pending_tasks = still_pending
        
        return results
    
    async def _execute_single_task(self, task: SubTask) -> Any:
        """Eksekusi single task dengan agen yang sesuai"""
        task.started_at = time.time()
        task.status = "running"
        
        agent_role = task.assigned_agent
        agent = self.agents.get(agent_role)
        
        if not agent:
            raise ValueError(f"Agen {agent_role.value} tidak ditemukan")
        
        if not agent.can_accept_task():
            # Wait until agent available
            while not agent.can_accept_task():
                await asyncio.sleep(0.5)
        
        agent.current_tasks.append(task.task_id)
        
        try:
            result = await agent.execute(task)
            agent.completed_tasks += 1
            return result
        except Exception as e:
            agent.failed_tasks += 1
            raise e
        finally:
            if task.task_id in agent.current_tasks:
                agent.current_tasks.remove(task.task_id)
    
    async def _synthesize_results(self, results: List[Any]) -> Any:
        """Sintesis hasil dari multiple agen"""
        synthesizer = self.agents[AgentRole.SYNTHESIZER]
        
        synthesis_task = SubTask(
            task_id="synthesis-final",
            description=f"Synthesize {len(results)} results",
            assigned_agent=AgentRole.SYNTHESIZER,
            priority=TaskPriority.HIGH
        )
        
        return await synthesizer.execute(synthesis_task)
    
    def get_system_status(self) -> Dict:
        """Dapatkan status keseluruhan sistem"""
        return {
            "active_tasks": len(self.active_tasks),
            "queue_size": self.task_queue.qsize(),
            "agents": {
                role.value: agent.get_status()
                for role, agent in self.agents.items()
            }
        }

# Factory function
def create_agent_orchestrator() -> MetaAgentCoordinator:
    """Factory untuk membuat orchestrator"""
    return MetaAgentCoordinator()


if __name__ == "__main__":
    # Demo usage
    async def demo():
        coordinator = create_agent_orchestrator()
        
        # Submit complex task
        task_id = await coordinator.submit_task(
            "Buat aplikasi web lengkap untuk manajemen tugas dengan fitur AI, termasuk backend API, database schema, dan frontend React",
            TaskPriority.HIGH
        )
        
        print(f"\nTask submitted: {task_id}")
        print(f"System status: {json.dumps(coordinator.get_system_status(), indent=2)}")
        
        # Process the task
        complex_task = coordinator.active_tasks[task_id]
        result = await coordinator.process_task(complex_task)
        
        print(f"\n{'='*60}")
        print(f"FINAL RESULT:")
        print(json.dumps(result, indent=2))
        print(f"{'='*60}")
    
    asyncio.run(demo())
