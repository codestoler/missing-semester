"""Small HTTP service for a Compose service-name and configuration lab."""
import os
import socket
from http.server import BaseHTTPRequestHandler, HTTPServer


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        host = os.environ.get("REDIS_HOST", "127.0.0.1")
        try:
            with socket.create_connection((host, int(os.environ.get("REDIS_PORT", "6379"))), timeout=3) as connection:
                connection.sendall(b"*2\r\n$4\r\nINCR\r\n$6\r\nvisits\r\n")
                with connection.makefile("rb") as reader:
                    reply = reader.readline(64)
            if not reply.startswith(b":"):
                raise ValueError("expected an integer reply from Redis")
            body = f"visits={int(reply[1:])}\n".encode()
        except (OSError, ValueError) as error:
            self.send_error(503, str(error))
            return
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    address = (os.environ.get("LISTEN_HOST", "127.0.0.1"), int(os.environ.get("PORT", "8080")))
    HTTPServer(address, Handler).serve_forever()
