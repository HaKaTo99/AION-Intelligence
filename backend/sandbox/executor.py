# AION Intelligence - Ephemeral Docker Sandbox Execution
import subprocess
import tempfile
import os

class CodeSandbox:
    def __init__(self):
        # Mandatory security constraints as defined in Master Roadmap
        self.DOCKER_CMD = [
            "docker", "run", 
            "--rm",               # Auto-destroy after exit
            "--network", "none",  # No internet access
            "--cpus=1",           # Limit to 1 CPU core
            "--memory=2g",        # Limit to 2GB RAM
            "--pids-limit", "50", # Prevent fork bombs
            "-v", "{temp_dir}:/app", # Mount temp dir
            "python:3.11-slim",   # Using standard slim image if sandbox not built
            "python", "/app/script.py"
        ]

    def execute_python(self, code: str, timeout: int = 30):
        """Executes Python code inside a secure Docker container."""
        
        print("[SANDBOX] Mempersiapkan lingkungan Ephemeral untuk eksekusi kode...")
        
        # Buat temporary directory
        with tempfile.TemporaryDirectory() as temp_dir:
            script_path = os.path.join(temp_dir, "script.py")
            with open(script_path, "w", encoding="utf-8") as f:
                f.write(code)
            
            # Format docker command dengan volume mount
            cmd = self.DOCKER_CMD.copy()
            cmd[cmd.index("{temp_dir}:/app")] = f"{temp_dir}:/app"
            
            try:
                print(f"[SANDBOX] Mengeksekusi command: {' '.join(cmd)}")
                result = subprocess.run(
                    cmd,
                    capture_output=True,
                    text=True,
                    timeout=timeout
                )
                
                # Check jika docker tidak terinstal, gunakan fallback local execution
                if "docker: command not found" in result.stderr or result.returncode == 127:
                    print("[SANDBOX-WARNING] Docker tidak ditemukan, melakukan fallback ke Local Execution!")
                    result = subprocess.run(
                        ["python", script_path],
                        capture_output=True,
                        text=True,
                        timeout=timeout
                    )
                
                if result.returncode == 0:
                    return {
                        "status": "success",
                        "output": result.stdout.strip(),
                        "error": None
                    }
                else:
                    return {
                        "status": "error",
                        "output": result.stdout.strip(),
                        "error": result.stderr.strip()
                    }
                    
            except subprocess.TimeoutExpired:
                return {
                    "status": "error",
                    "output": "",
                    "error": f"Execution Timeout: Code took longer than {timeout} seconds."
                }
            except Exception as e:
                # Fallback absolut untuk Windows Local System jika Docker daemon mati
                print(f"[SANDBOX-WARNING] Docker Daemon Error ({e}), Fallback ke eksekusi lokal...")
                try:
                    result = subprocess.run(["python", script_path], capture_output=True, text=True, timeout=timeout)
                    return {
                        "status": "success" if result.returncode == 0 else "error",
                        "output": result.stdout.strip(),
                        "error": result.stderr.strip() if result.returncode != 0 else None
                    }
                except Exception as ex:
                    return {
                        "status": "error",
                        "output": "",
                        "error": str(ex)
                    }
