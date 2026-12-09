"""
servidor.py – servidor local para testar o site no computador (e no celular,
na mesma rede Wi-Fi).

Uso, na pasta do projeto:
    py servidor.py          (Windows)
    python3 servidor.py     (Mac/Linux)

Depois abra http://localhost:8000 no navegador. Para parar: Ctrl+C.
Para usar outra porta: py servidor.py 8001

Diferença para "py -m http.server": todas as respostas vão com
"Cache-Control: no-store", então o navegador sempre busca a versão mais nova
dos arquivos (sem misturar arquivos antigos do cache com os novos).

Só para testes: este arquivo não é publicado no site (o workflow copia só
*.html, css, js, img, fonts e dados).
"""

import contextlib
import errno
import http.server
import os
import socket
import sys

PORTA = int(sys.argv[1]) if len(sys.argv) > 1 else 8000  # outra porta: py servidor.py 8001
PASTA = os.path.dirname(os.path.abspath(__file__))  # sempre a pasta do projeto


class SemCache(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PASTA, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def ip_na_rede():
    """IP do computador na rede local (para abrir o site no celular)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))  # não envia nada; só escolhe a placa de rede
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


class ServidorDuplo(http.server.ThreadingHTTPServer):
    """Atende por IPv4 e IPv6 ao mesmo tempo (como "py -m http.server"), para
    "localhost" sempre chegar a este servidor."""

    # No Windows, SO_REUSEADDR deixa DOIS servidores usarem a mesma porta e o
    # navegador cai ora num, ora no outro. Aqui a porta fica só para este.
    allow_reuse_address = os.name != "nt"

    def server_bind(self):
        if os.name == "nt" and hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        if self.address_family == socket.AF_INET6:
            with contextlib.suppress(Exception):
                self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        return super().server_bind()


def criar_servidor():
    if socket.has_ipv6:
        try:
            ServidorDuplo.address_family = socket.AF_INET6
            return ServidorDuplo(("::", PORTA), SemCache)
        except OSError as erro:
            if getattr(erro, "errno", None) in (errno.EADDRINUSE, 10048):
                raise
    ServidorDuplo.address_family = socket.AF_INET
    return ServidorDuplo(("", PORTA), SemCache)


if __name__ == "__main__":
    try:
        servidor = criar_servidor()
    except OSError:
        print(f"A porta {PORTA} já está em uso: provavelmente há outro servidor aberto")
        print("(por exemplo, um \"py -m http.server\" antigo). Feche a outra janela")
        print("do terminal, ou aperte Ctrl+C nela, e rode este comando de novo.")
        sys.exit(1)
    print("Site no ar (sem cache).")
    print(f"  Neste computador: http://localhost:{PORTA}")
    ip = ip_na_rede()
    if ip:
        print(f"  No celular (mesmo Wi-Fi): http://{ip}:{PORTA}")
    print("Para parar: Ctrl+C")
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor parado.")
