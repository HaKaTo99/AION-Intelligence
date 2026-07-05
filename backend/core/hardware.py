# AION Intelligence - Hardware Profiler
import subprocess
import psutil

class HardwareProfiler:
    def __init__(self):
        self.ram_gb = self._get_system_ram()
        self.vram_gb = self._get_gpu_vram()
        self.profile = self._determine_profile()

    def _get_system_ram(self) -> float:
        """Mendapatkan total RAM sistem dalam GB"""
        try:
            mem = psutil.virtual_memory()
            return round(mem.total / (1024 ** 3), 1)
        except Exception:
            return 8.0 # Default fallback

    def _get_gpu_vram(self) -> float:
        """Mendapatkan total VRAM dari NVIDIA GPU pertama jika ada (dalam GB)"""
        try:
            # Panggil nvidia-smi untuk mendapatkan info memori
            result = subprocess.run(
                ["nvidia-smi", "--query-gpu=memory.total", "--format=csv,noheader,nounits"],
                capture_output=True, text=True, check=True
            )
            # Ambil baris pertama (GPU 0), ubah MB ke GB
            vram_mb = int(result.stdout.strip().split('\n')[0])
            return round(vram_mb / 1024, 1)
        except Exception:
            return 0.0 # Tidak ada GPU NVIDIA atau nvidia-smi gagal

    def _determine_profile(self) -> str:
        """
        Menentukan kelas profil hardware:
        - HIGH: VRAM >= 20GB (Bisa menjalankan LLM 72B)
        - MEDIUM: VRAM >= 6GB (Bisa menjalankan LLM 7B/8B)
        - POTATO: VRAM < 6GB (Harus menggunakan API Remote/Cloud)
        """
        if self.vram_gb >= 20.0:
            return "HIGH"
        elif self.vram_gb >= 6.0:
            return "MEDIUM"
        else:
            return "POTATO"

    def get_specs(self) -> dict:
        return {
            "ram_gb": self.ram_gb,
            "vram_gb": self.vram_gb,
            "profile": self.profile
        }

# Singleton instance
profiler = HardwareProfiler()
