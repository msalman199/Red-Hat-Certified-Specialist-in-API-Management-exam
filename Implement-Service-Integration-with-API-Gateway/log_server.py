#!/usr/bin/env python3
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import datetime

class LogHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        try:
            log_data = json.loads(post_data.decode('utf-8'))
            timestamp = datetime.datetime.now().isoformat()
            print(f"[{timestamp}] API Request Log:")
            print(f"  Method: {log_data.get('request', {}).get('method', 'N/A')}")
            print(f"  URL: {log_data.get('request', {}).get('url', 'N/A')}")
            print(f"  Status: {log_data.get('response', {}).get('status', 'N/A')}")
            print(f"  Client IP: {log_data.get('client_ip', 'N/A')}")
            print("---")
        except:
            print(f"[{datetime.datetime.now().isoformat()}] Received log data")
        
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'OK')

if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 9000), LogHandler)
    print("Log server running on port 9000...")
    server.serve_forever()
