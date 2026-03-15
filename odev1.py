import os
import sys
import subprocess
import time
from rich.console import Console
from rich.panel import Panel

console = Console()

def run_legacy_notice():
    os.system('cls' if os.name == 'nt' else 'clear')
    banner = """
     █████╗ ██████╗  ██████╗ ██╗     ██╗      ██████╗ 
    ██╔══██╗██╔══██╗██╔═══██╗██║     ██║     ██╔═══██╗
    ███████║██████╔╝██║   ██║██║     ██║     ██║   ██║
    ██╔══██║██╔═══╝ ██║   ██║██║     ██║     ██║   ██║
    ██║  ██║██║     ╚██████╔╝███████╗███████╗╚██████╔╝
    ╚═╝  ╚═╝╚═╝      ╚═════╝ ╚══════╝╚══════╝ ╚═════╝ 
    [ v9.0 FULL-STACK UPGRADE ]
    """
    console.print(banner, style="bold cyan", justify="center")
    console.print(Panel("[bold green]SİSTEM YÜKSELTİLDİ![/]\n\nEski HTML raporlama sistemi artık çok daha modern bir yapıya (React + FastAPI) taşındı.\n\nTüm dosyalarınız güvenli bir şekilde backend/ ve frontend/ klasörlerine bölündü.", border_style="cyan", expand=False), justify="center")
    
    console.print("\n[yellow]⚡ Yeni Nesil Arayüz Başlatılıyor...[/]\n")
    
    try:
        import start_apollo
        start_apollo.start_servers()
    except ImportError:
        subprocess.run([sys.executable, "start_apollo.py"])

if __name__ == "__main__":
    run_legacy_notice()
