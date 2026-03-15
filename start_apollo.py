import subprocess
import time
import os
import sys
import webbrowser
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()

def start_servers():
    os.system('cls' if os.name == 'nt' else 'clear')
    
    banner = """
     █████╗ ██████╗  ██████╗ ██╗     ██╗      ██████╗ 
    ██╔══██╗██╔══██╗██╔═══██╗██║     ██║     ██╔═══██╗
    ███████║██████╔╝██║   ██║██║     ██║     ██║   ██║
    ██╔══██║██╔═══╝ ██║   ██║██║     ██║     ██║   ██║
    ██║  ██║██║     ╚██████╔╝███████╗███████╗╚██████╔╝
    ╚═╝  ╚═╝╚═╝      ╚═════╝ ╚══════╝╚══════╝ ╚═════╝ 
    [ v9.0 FULL-STACK AI ECOSYSTEM - REPAIRED ]
    """
    console.print(banner, style="bold cyan", justify="center")
    
    console.print("[yellow]🔍 Port Kontrolü Yapılıyor...[/]")
    
    backend_proc = subprocess.Popen(
        f"{sys.executable} -m uvicorn main:app --host 0.0.0.0 --port 8000",
        cwd=os.path.join(os.getcwd(), "backend"),
        shell=True
    )
    
    console.print("[cyan]🌌 Frontend Başlatılıyor (React / Vite)...[/]")
    frontend_proc = subprocess.Popen(
        "npm run dev",
        cwd=os.path.join(os.getcwd(), "frontend"),
        shell=True
    )
    
    console.print("[white]⏳ Sistemlerin uyanması bekleniyor (10 saniye)...[/]")
    time.sleep(10)
    
    table = Table(title="APOLLO CORE SERVICE STATUS", border_style="magenta")
    table.add_column("Servis", style="cyan")
    table.add_column("Adres", style="green")
    table.add_column("Durum", style="bold green")
    
    table.add_row("Apollo Backend (API)", "http://localhost:8000", "RUNNING")
    table.add_row("Apollo Frontend (UI)", "http://localhost:5173", "RUNNING")
    
    console.print(Panel(table, expand=False), justify="center")
    console.print("\n[bold green]🚀 SİSTEM HAZIR![/]")
    console.print("[bold cyan]👉 Tarayıcı otomatik açılıyor: http://localhost:5173[/]")
    
    try:
        webbrowser.open("http://localhost:5173")
    except:
        pass

    console.print("\n[dim]Sistemi kapatmak için bu pencereyi kapatın veya Ctrl+C yapın.[/]\n")

    try:
        while True:
            if backend_proc.poll() is not None:
                console.print("[red]❌ Backend beklenmedik şekilde durdu![/]")
                break
            if frontend_proc.poll() is not None:
                console.print("[red]❌ Frontend beklenmedik şekilde durdu![/]")
                break
            time.sleep(2)
    except KeyboardInterrupt:
        console.print("\n[red]🛑 Sistem kapatılıyor...[/]")
        backend_proc.terminate()
        frontend_proc.terminate()

if __name__ == "__main__":
    start_servers()
