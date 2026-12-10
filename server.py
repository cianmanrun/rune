"""Serve the Etchy public frontend and its captured public data on loopback."""
import hashlib
import json
import mimetypes
import os
import re
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import parse_qs, unquote, urlsplit
from urllib.request import urlopen

BASE = Path(__file__).resolve().parent
SITE = BASE / 'site'
DATA = BASE / 'data'
COINS = json.loads((DATA / 'coins.json').read_bytes())
BY_MINT = {coin['mint']: coin for coin in COINS}
MIME = {'.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm'}
PUBLIC_DETAIL = re.compile(
    r'^/(?:api/(?:coins/[A-Za-z0-9]+/(?:candles|trades|btc-trades|btc-holders|holders|activity)|'
    r'bridge/(?:verify/)?[A-Za-z0-9]+|pons-bridge/verify/[A-Za-z0-9]+|'
    r'(?:pons|btc-curve)/(?:launch|coin|rune|token)/[A-Za-z0-9]+(?:/(?:candles|trades|holders))?|'
    r'migrate/(?:check|[0-9]+:[0-9]+(?:/quote)?)|etchy-token/(?:buybacks|rewards|btc-rewards)(?:/[0-9]+)?)|'
    r'(?:zero|rune-pools)/v1/(?:pools(?:/[^/?]+(?:/(?:trades|candles|holders|bitcoin-holders|rewards|fee-route))?)?|launch/[a-f0-9]+))$'
)
def snapshot(key):
    return DATA / (hashlib.sha256(key.encode()).hexdigest() + '.json')

def list_coins(query):
    params = parse_qs(query)
    term = params.get('q', [''])[0].casefold()
    rows = [coin for coin in COINS if not term or any(term in str(coin.get(k,'')).casefold() for k in ('name','ticker','mint','runeName'))]
    if params.get('bitcoin') == ['1']:
        rows = [coin for coin in rows if coin.get('onBitcoin')]
    sort = params.get('sort',['new'])[0]
    if sort == 'new':
        rows.sort(key=lambda coin: coin.get('createdAt') or '', reverse=True)
    elif sort in ('mcap','volume'):
        field = 'marketCapUsd' if sort == 'mcap' else 'volume24hUsd'
        rows.sort(key=lambda coin: (coin.get('market') or {}).get(field) or 0, reverse=True)
    start = max(0, int(params.get('offset',['0'])[0]))
    limit = max(1, int(params.get('limit',['50'])[0]))
    return {'coins': rows[start:start+limit], 'total': len(rows), 'offset': start, 'limit': limit}

def public_json(key):
    cached = snapshot(key)
    if cached.is_file():
        return 200, cached.read_bytes()
    u = urlsplit(key)
    if u.path == '/api/coins':
        return 200, json.dumps(list_coins(u.query)).encode()
    if u.path.startswith('/api/coins/') and u.path.split('/')[-1] in BY_MINT:
        return 200, json.dumps({'coin': BY_MINT[u.path.split('/')[-1]]}).encode()
    if os.environ.get('ETCHY_OFFLINE') != '1' and PUBLIC_DETAIL.fullmatch(u.path) and '..' not in u.path:
        try:
            with urlopen('https://api.etchy.fun' + key, timeout=12) as response:
                body = response.read()
                json.loads(body)
            with tempfile.NamedTemporaryFile(dir=DATA, suffix='.tmp', delete=False) as f:
                f.write(body)
            os.replace(f.name, cached)
            return 200, body
        except HTTPError as e:
            return e.code, json.dumps({'error': str(e)}).encode()
        except (OSError, ValueError):
            pass
    return 503, b'{"error":"Unavailable in this public snapshot"}'

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def send_data(self,body,kind,status=200):
        self.send_response(status)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Content-Security-Policy',"connect-src 'self'; form-action 'self'; object-src 'none'; frame-ancestors 'none'")
        self.end_headers()
        if self.command != 'HEAD':
            try:
                self.wfile.write(body)
            except ConnectionError:
                pass

    def do_GET(self):
        u = urlsplit(self.path)
        path = (SITE / unquote(u.path).lstrip('/')).resolve()
        if not path.is_relative_to(SITE):
            return self.send_error(403)
        if path.is_file():
            body = path.read_bytes()
            kind = MIME.get(path.suffix) or mimetypes.guess_type(path.name)[0]
            if u.path.startswith('/_public/') and not kind:
                kind = 'image/png' if body[:4] == b'\x89PNG' else 'image/jpeg' if body[:2] == b'\xff\xd8' else 'image/gif' if body[:3] == b'GIF' else 'image/webp' if body[:4] == b'RIFF' else 'application/octet-stream'
            return self.send_data(body,kind or 'application/octet-stream')
        if u.path.startswith('/_public/'):
            try:
                status,body = public_json(self.path[len('/_public'):])
            except ValueError:
                return self.send_error(400)
            return self.send_data(body,'application/json',status)
        if u.path.startswith(('/assets/','/fonts/','/brand/','/logos/','/pairs/')) or u.path == '/favicon.ico':
            return self.send_error(404)
        return self.send_data((SITE/'index.html').read_bytes(),'text/html; charset=utf-8')
    do_HEAD = do_GET
    def do_POST(self):
        self.send_data(b'{"error":"Local frontend preview: writing is unavailable"}','application/json',405)

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv)>1 else 18643
    with ThreadingHTTPServer(('127.0.0.1',port),Handler) as server:
        print(f'Etchy local preview: http://127.0.0.1:{port}/',flush=True)
        server.serve_forever()
