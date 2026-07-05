"""
AION Temporal Memory System - Lapisan Memori Hierarkis
Mengimplementasikan memori seperti manusia dengan:
- Short-term memory (STM) untuk konteks sesi saat ini
- Long-term memory (LTM) untuk pengetahuan permanen
- Consolidation process untuk transfer STM -> LTM
- Forgetting curve untuk manajemen kapasitas
"""

import asyncio
import json
import time
import hashlib
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
import numpy as np
from datetime import datetime, timedelta

class MemoryType(Enum):
    SHORT_TERM = "short_term"      # Konteks sesi aktif (limited capacity)
    LONG_TERM = "long_term"        # Pengetahuan permanen (large capacity)
    EPISODIC = "episodic"          # Pengalaman spesifik waktu-tempat
    SEMANTIC = "semantic"          # Fakta dan konsep umum
    PROCEDURAL = "procedural"      # Keterampilan dan prosedur

class MemoryPriority(Enum):
    LOW = 1
    MEDIUM = 5
    HIGH = 8
    CRITICAL = 10

@dataclass
class MemoryFragment:
    """Satuan dasar memori"""
    id: str
    content: Any
    memory_type: MemoryType
    priority: MemoryPriority
    created_at: float = field(default_factory=time.time)
    last_accessed: float = field(default_factory=time.time)
    access_count: int = 0
    strength: float = 1.0  # Kekuatan memori (0-1)
    decay_rate: float = 0.01  # Tingkat pelupaan per jam
    tags: List[str] = field(default_factory=list)
    associations: List[str] = field(default_factory=list)  # IDs memori terkait
    metadata: Dict = field(default_factory=dict)

@dataclass
class MemoryConsolidation:
    """Proses transfer STM ke LTM"""
    source_memory_id: str
    target_type: MemoryType
    consolidation_score: float  # 0-1, seberapa layak dikonsolidasi
    scheduled_at: float
    completed_at: Optional[float] = None
    status: str = "pending"  # pending, processing, completed, failed

class ForgettingCurve:
    """
    Implementasi Ebbinghaus Forgetting Curve
    Mengatur pelupaan memori berdasarkan waktu dan pengulangan
    """
    
    def __init__(self, half_life_hours: float = 24.0):
        self.half_life_hours = half_life_hours
    
    def calculate_retention(self, hours_since_creation: float, repetitions: int = 0) -> float:
        """
        Hitung retensi memori berdasarkan waktu dan pengulangan
        Formula: R = e^(-t/S) dimana S adalah strength factor
        """
        # Base retention tanpa pengulangan
        if repetitions == 0:
            retention = np.exp(-hours_since_creation / self.half_life_hours)
        else:
            # Setiap pengulangan meningkatkan half-life secara eksponensial
            effective_half_life = self.half_life_hours * (2 ** repetitions)
            retention = np.exp(-hours_since_creation / effective_half_life)
        
        return max(0.0, min(1.0, retention))
    
    def calculate_optimal_review_time(self, current_strength: float) -> float:
        """
        Hitung waktu optimal untuk review berikutnya
        Return: hours until next review
        """
        # Strength rendah = review lebih cepat
        # Strength tinggi = review lebih lambat
        base_interval = 24  # hours
        multiplier = 1 / (current_strength + 0.1)  # Avoid division by zero
        return base_interval * multiplier

class ShortTermMemory:
    """
    Memori jangka pendek dengan kapasitas terbatas
    Menggunakan sliding window dan attention mechanism
    """
    
    def __init__(self, max_capacity: int = 100, context_window: int = 10):
        self.max_capacity = max_capacity
        self.context_window = context_window
        self.fragments: Dict[str, MemoryFragment] = {}
        self.access_order: List[str] = []  # LRU tracking
        self.forgotten_curve = ForgettingCurve(half_life_hours=0.5)  # STM cepat lupa
    
    def add(self, content: Any, priority: MemoryPriority = MemoryPriority.MEDIUM, 
            tags: List[str] = None) -> str:
        """Tambahkan memori baru ke STM"""
        memory_id = hashlib.md5(f"{content}{time.time()}".encode()).hexdigest()[:12]
        
        fragment = MemoryFragment(
            id=memory_id,
            content=content,
            memory_type=MemoryType.SHORT_TERM,
            priority=priority,
            tags=tags or [],
            decay_rate=0.1  # STM decay cepat
        )
        
        # Check capacity dan evict jika perlu
        if len(self.fragments) >= self.max_capacity:
            self._evict_oldest()
        
        self.fragments[memory_id] = fragment
        self.access_order.append(memory_id)
        
        return memory_id
    
    def get(self, memory_id: str) -> Optional[MemoryFragment]:
        """Ambil memori dan update akses"""
        if memory_id not in self.fragments:
            return None
        
        fragment = self.fragments[memory_id]
        fragment.access_count += 1
        fragment.last_accessed = time.time()
        
        # Update access order untuk LRU
        if memory_id in self.access_order:
            self.access_order.remove(memory_id)
        self.access_order.append(memory_id)
        
        return fragment
    
    def get_recent_context(self, limit: int = None) -> List[MemoryFragment]:
        """Dapatkan konteks terbaru untukLLM context"""
        limit = limit or self.context_window
        recent_ids = self.access_order[-limit:]
        return [self.fragments[mid] for mid in reversed(recent_ids) if mid in self.fragments]
    
    def _evict_oldest(self):
        """Evict memori tertua/terlemah (LRU + forgetting)"""
        if not self.access_order:
            return
        
        # Cari kandidat eviction berdasarkan kombinasi age dan strength
        candidates = []
        for memory_id in self.access_order[:10]:  # Check 10 oldest
            if memory_id in self.fragments:
                fragment = self.fragments[memory_id]
                hours_old = (time.time() - fragment.created_at) / 3600
                retention = self.forgotten_curve.calculate_retention(hours_old, fragment.access_count)
                score = retention * 0.7 + (fragment.priority.value / 10) * 0.3
                candidates.append((memory_id, score))
        
        # Evict yang score-nya terendah
        if candidates:
            candidates.sort(key=lambda x: x[1])
            victim_id = candidates[0][0]
            del self.fragments[victim_id]
            if victim_id in self.access_order:
                self.access_order.remove(victim_id)
    
    def cleanup(self):
        """Cleanup memori yang sudah terlalu lemah"""
        current_time = time.time()
        to_remove = []
        
        for memory_id, fragment in self.fragments.items():
            hours_old = (current_time - fragment.created_at) / 3600
            retention = self.forgotten_curve.calculate_retention(hours_old, fragment.access_count)
            
            # Hapus jika retention < threshold dan priority rendah
            if retention < 0.2 and fragment.priority.value <= 3:
                to_remove.append(memory_id)
        
        for memory_id in to_remove:
            del self.fragments[memory_id]
            if memory_id in self.access_order:
                self.access_order.remove(memory_id)

class LongTermMemory:
    """
    Memori jangka panjang dengan kapasitas besar
    Menggunakan vector storage dan indexing untuk retrieval efisien
    """
    
    def __init__(self, storage_path: str = "memory/ltm"):
        self.storage_path = Path(storage_path)
        self.storage_path.mkdir(parents=True, exist_ok=True)
        self.fragments: Dict[str, MemoryFragment] = {}
        self.index: Dict[str, List[str]] = {}  # tag -> memory_ids
        self.semantic_graph: Dict[str, List[str]] = {}  # memory_id -> related_ids
        self.forgotten_curve = ForgettingCurve(half_life_hours=168)  # 1 week half-life
    
    def add(self, fragment: MemoryFragment) -> str:
        """Simpan memori ke LTM"""
        # Convert dari STM jika perlu
        if fragment.memory_type == MemoryType.SHORT_TERM:
            fragment.memory_type = MemoryType.SEMANTIC  # Default ke semantic
        
        fragment.decay_rate = 0.001  # LTM decay sangat lambat
        
        self.fragments[fragment.id] = fragment
        
        # Index by tags
        for tag in fragment.tags:
            if tag not in self.index:
                self.index[tag] = []
            self.index[tag].append(fragment.id)
        
        # Save to disk
        self._persist_fragment(fragment)
        
        return fragment.id
    
    def retrieve(self, query: str, tags: List[str] = None, limit: int = 10) -> List[MemoryFragment]:
        """Retrieve memori berdasarkan query dan tags"""
        candidates = []
        
        # Search by tags
        if tags:
            for tag in tags:
                if tag in self.index:
                    for memory_id in self.index[tag]:
                        if memory_id in self.fragments:
                            candidates.append(self.fragments[memory_id])
        
        # Search by content (simple keyword match, bisa diganti vector search)
        query_lower = query.lower()
        for fragment in self.fragments.values():
            content_str = str(fragment.content).lower()
            if query_lower in content_str:
                candidates.append(fragment)
        
        # Rank by relevance (strength, recency, access count)
        ranked = sorted(
            candidates,
            key=lambda f: f.strength * 0.4 + (f.access_count * 0.3) + (1.0 / (time.time() - f.created_at + 1)) * 0.3,
            reverse=True
        )
        
        return ranked[:limit]
    
    def strengthen(self, memory_id: str, increment: float = 0.1):
        """Perkuat memori tertentu (setelah retrieval/review)"""
        if memory_id in self.fragments:
            fragment = self.fragments[memory_id]
            fragment.strength = min(1.0, fragment.strength + increment)
            fragment.access_count += 1
            fragment.last_accessed = time.time()
    
    def _persist_fragment(self, fragment: MemoryFragment):
        """Persist fragment ke disk"""
        filepath = self.storage_path / f"{fragment.id}.json"
        with open(filepath, 'w') as f:
            json.dump({
                'id': fragment.id,
                'content': fragment.content,
                'memory_type': fragment.memory_type.value,
                'priority': fragment.priority.value,
                'created_at': fragment.created_at,
                'last_accessed': fragment.last_accessed,
                'access_count': fragment.access_count,
                'strength': fragment.strength,
                'tags': fragment.tags,
                'associations': fragment.associations,
                'metadata': fragment.metadata
            }, f)
    
    def load_all(self):
        """Load semua memori dari disk"""
        for filepath in self.storage_path.glob("*.json"):
            with open(filepath, 'r') as f:
                data = json.load(f)
                fragment = MemoryFragment(
                    id=data['id'],
                    content=data['content'],
                    memory_type=MemoryType(data['memory_type']),
                    priority=MemoryPriority(data['priority']),
                    created_at=data['created_at'],
                    last_accessed=data['last_accessed'],
                    access_count=data['access_count'],
                    strength=data['strength'],
                    tags=data['tags'],
                    associations=data['associations'],
                    metadata=data.get('metadata', {})
                )
                self.fragments[fragment.id] = fragment

class MemoryConsolidator:
    """
    Mengelola proses konsolidasi dari STM ke LTM
    Terinspirasi dari proses konsolidasi memori biologis
    """
    
    def __init__(self, stm: ShortTermMemory, ltm: LongTermMemory):
        self.stm = stm
        self.ltm = ltm
        self.consolidation_queue: List[MemoryConsolidation] = []
    
    def schedule_consolidation(self, memory_id: str, target_type: MemoryType = MemoryType.SEMANTIC):
        """Jadwalkan konsolidasi memori"""
        if memory_id not in self.stm.fragments:
            return
        
        fragment = self.stm.fragments[memory_id]
        
        # Hitung consolidation score berdasarkan:
        # - Access frequency
        # - Priority
        # - Emotional weight (bisa ditambahkan)
        # - Recency with repetition
        hours_old = (time.time() - fragment.created_at) / 3600
        access_rate = fragment.access_count / max(hours_old, 0.1)
        
        score = (
            access_rate * 0.3 +
            (fragment.priority.value / 10) * 0.3 +
            fragment.strength * 0.2 +
            (1.0 / (hours_old + 1)) * 0.2
        )
        
        consolidation = MemoryConsolidation(
            source_memory_id=memory_id,
            target_type=target_type,
            consolidation_score=score,
            scheduled_at=time.time() + (1.0 - score) * 3600  # Higher score = sooner
        )
        
        self.consolidation_queue.append(consolidation)
    
    async def process_consolidations(self):
        """Proses antrian konsolidasi"""
        current_time = time.time()
        ready = [c for c in self.consolidation_queue if c.scheduled_at <= current_time and c.status == "pending"]
        
        for consolidation in ready:
            consolidation.status = "processing"
            
            try:
                # Get from STM
                if consolidation.source_memory_id not in self.stm.fragments:
                    consolidation.status = "failed"
                    continue
                
                stm_fragment = self.stm.fragments[consolidation.source_memory_id]
                
                # Create LTM fragment
                ltm_fragment = MemoryFragment(
                    id=stm_fragment.id,
                    content=stm_fragment.content,
                    memory_type=consolidation.target_type,
                    priority=stm_fragment.priority,
                    created_at=stm_fragment.created_at,
                    tags=stm_fragment.tags,
                    associations=stm_fragment.associations,
                    metadata=stm_fragment.metadata,
                    strength=stm_fragment.strength * 1.2,  # Boost strength on consolidation
                    access_count=stm_fragment.access_count
                )
                
                # Add to LTM
                self.ltm.add(ltm_fragment)
                
                # Remove from STM (optional, bisa dipertahankan)
                # del self.stm.fragments[consolidation.source_memory_id]
                
                consolidation.status = "completed"
                consolidation.completed_at = time.time()
                
                print(f"[CONSOLIDATOR] Memory {consolidation.source_memory_id} consolidated to {consolidation.target_type.value}")
                
            except Exception as e:
                consolidation.status = "failed"
                print(f"[CONSOLIDATOR] Consolidation failed: {e}")
    
    def get_pending_consolidations(self) -> List[MemoryConsolidation]:
        """Dapatkan konsolidasi yang pending"""
        return [c for c in self.consolidation_queue if c.status == "pending"]

class TemporalMemorySystem:
    """
    Sistem memori temporal lengkap dengan hierarki dan konsolidasi
    """
    
    def __init__(self, storage_path: str = "memory"):
        self.stm = ShortTermMemory(max_capacity=100, context_window=10)
        self.ltm = LongTermMemory(storage_path=f"{storage_path}/ltm")
        self.ltm.load_all()  # Load existing memories
        self.consolidator = MemoryConsolidator(self.stm, self.ltm)
        self.running = False
    
    async def start(self):
        """Start background processes"""
        self.running = True
        asyncio.create_task(self._consolidation_loop())
        asyncio.create_task(self._cleanup_loop())
    
    async def stop(self):
        """Stop background processes"""
        self.running = False
    
    async def add_memory(self, content: Any, priority: MemoryPriority = MemoryPriority.MEDIUM,
                        tags: List[str] = None, memory_type: MemoryType = MemoryType.SHORT_TERM) -> str:
        """Tambah memori ke sistem"""
        if memory_type == MemoryType.SHORT_TERM:
            memory_id = self.stm.add(content, priority, tags)
            # Schedule for potential consolidation
            if priority.value >= 5:  # Medium priority or higher
                self.consolidator.schedule_consolidation(memory_id)
        else:
            fragment = MemoryFragment(
                id=hashlib.md5(f"{content}{time.time()}".encode()).hexdigest()[:12],
                content=content,
                memory_type=memory_type,
                priority=priority,
                tags=tags or []
            )
            memory_id = self.ltm.add(fragment)
        
        return memory_id
    
    async def retrieve_context(self, query: str, limit: int = 10) -> List[MemoryFragment]:
        """Retrieve konteks relevan dari STM dan LTM"""
        results = []
        
        # Get from STM (recent context)
        stm_context = self.stm.get_recent_context(limit // 2)
        results.extend(stm_context)
        
        # Get from LTM (relevant knowledge)
        ltm_memories = self.ltm.retrieve(query, limit=limit // 2)
        results.extend(ltm_memories)
        
        # Deduplicate and rank
        seen_ids = set()
        unique_results = []
        for r in results:
            if r.id not in seen_ids:
                seen_ids.add(r.id)
                unique_results.append(r)
        
        return unique_results[:limit]
    
    async def _consolidation_loop(self):
        """Background loop untuk konsolidasi"""
        while self.running:
            await self.consolidator.process_consolidations()
            await asyncio.sleep(60)  # Check every minute
    
    async def _cleanup_loop(self):
        """Background loop untuk cleanup"""
        while self.running:
            self.stm.cleanup()
            await asyncio.sleep(300)  # Check every 5 minutes

# Factory function
def create_temporal_memory(storage_path: str = "memory") -> TemporalMemorySystem:
    """Factory untuk membuat sistem memori"""
    return TemporalMemorySystem(storage_path)


if __name__ == "__main__":
    # Demo usage
    async def demo():
        memory_system = create_temporal_memory()
        await memory_system.start()
        
        print("Adding memories to STM...")
        
        # Add some short-term memories
        await memory_system.add_memory(
            "User asked about quantum computing basics",
            priority=MemoryPriority.HIGH,
            tags=["quantum", "physics", "question"]
        )
        
        await memory_system.add_memory(
            "Explained superposition and entanglement",
            priority=MemoryPriority.MEDIUM,
            tags=["quantum", "explanation"]
        )
        
        await memory_system.add_memory(
            "User seems interested in practical applications",
            priority=MemoryPriority.LOW,
            tags=["user_interest", "observation"]
        )
        
        # Retrieve context
        print("\nRetrieving context for 'quantum'...")
        context = await memory_system.retrieve_context("quantum", limit=5)
        
        for mem in context:
            print(f"  - [{mem.memory_type.value}] {mem.content[:60]}... (strength: {mem.strength:.2f})")
        
        # Wait for consolidation
        print("\nWaiting for consolidation...")
        await asyncio.sleep(5)
        
        await memory_system.stop()
        print("\nDemo completed!")
    
    asyncio.run(demo())
