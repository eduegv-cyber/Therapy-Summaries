import http.server
import socketserver
import urllib.request
import urllib.parse
import json
import re
import os

PORT = 8000

class TherapyHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path == '/api/fetch-doc':
            # Read request body
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                doc_url = data.get('url', '')
                
                # Extract Doc ID from Google Docs URL
                # Matches: docs.google.com/document/d/DOC_ID/...
                match = re.search(r'/document/d/([a-zA-Z0-9-_]+)', doc_url)
                if not match:
                    self.send_error_response(400, "URL de Google Doc no válida. Asegúrate de incluir el ID del documento en el enlace.")
                    return
                
                doc_id = match.group(1)
                export_url = f"https://docs.google.com/document/d/{doc_id}/export?format=txt"
                
                # Fetch content from Google
                req = urllib.request.Request(
                    export_url, 
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
                )
                
                try:
                    with urllib.request.urlopen(req) as response:
                        content = response.read().decode('utf-8')
                    self.send_success_response({"text": content})
                except urllib.error.HTTPError as he:
                    if he.code == 401 or he.code == 403 or he.code == 404:
                        self.send_error_response(403, "No se pudo acceder al documento. Asegúrate de que el enlace tenga el permiso configurado como 'Cualquier persona con el enlace puede ver'.")
                    else:
                        self.send_error_response(he.code, f"Error de Google Drive: {he.reason}")
                
            except Exception as e:
                self.send_error_response(500, f"Error al procesar la solicitud: {str(e)}")
        else:
            self.send_error_response(404, "Ruta no encontrada")

    def do_OPTIONS(self):
        # Handle CORS preflight
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def send_success_response(self, data):
        self.send_response(200)
        self.send_header('Content-type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))

    def send_error_response(self, code, message):
        self.send_response(code)
        self.send_header('Content-type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps({"error": message}).encode('utf-8'))

# Run the server
if __name__ == '__main__':
    # Ensure working directory is correct
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Allow address reuse
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), TherapyHandler) as httpd:
        print(f"Servidor de Resúmenes Terapéuticos iniciado en: http://localhost:{PORT}")
        print("Presiona Ctrl+C para detener el servidor.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido.")
