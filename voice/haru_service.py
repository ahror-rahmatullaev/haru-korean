"""Korean speech for the Haru lesson bank. No uploaded text, files, or microphone input."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import json,os,sys,threading,time,webbrowser,urllib.request,secrets,re,traceback
base=Path(__file__).resolve().parent
os.chdir(base)
page=base.parent/'index.html'
assets={'/src/course.js':'text/javascript; charset=utf-8','/src/tutor.js':'text/javascript; charset=utf-8','/assets/fsrs.js': 'text/javascript; charset=utf-8', '/assets/audio.js': 'text/javascript; charset=utf-8', '/assets/art.js': 'text/javascript; charset=utf-8', '/src/app.js': 'text/javascript; charset=utf-8', '/src/ui.js': 'text/javascript; charset=utf-8', '/assets/style.css': 'text/css; charset=utf-8', '/assets/Nunito.ttf': 'font/ttf'}
bank=json.loads((base/'bank.json').read_text())
port=18743
host='127.0.0.1'
addr=f'{host}:{port}'
url='http://'+addr
active=time.monotonic()
model_lock=threading.Lock()
loaded=False
def synth(voice,idx):
 global loaded
 import stgen as st
 k=bank[idx]
 file=st.fname(voice,k)
 with model_lock:
  if not file.exists():
   if not loaded:st.init(3);loaded=True
   w=st.make(voice,k,steps=8)
   if len(w)/st.sr > 2.2+.65*len(k):raise ValueError('Abnormal duration')
   tmp=file.with_suffix('.part')
   tmp.write_bytes(st.mp3(w,st.sr));tmp.replace(file)
  return file.read_bytes()
class Local(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def sendbytes(self,data,mime='text/plain',code=200):
  self.send_response(code)
  self.send_header('Content-Type',mime)
  self.send_header('Content-Length',str(len(data)))
  self.send_header('Cache-Control','no-store')
  self.send_header('X-Content-Type-Options','nosniff')
  self.send_header('X-Frame-Options','DENY')
  self.send_header('Referrer-Policy','no-referrer')
  if self.headers.get('Origin')=='null':self.send_header('Access-Control-Allow-Origin','null')
  self.end_headers()
  try:self.wfile.write(data)
  except (BrokenPipeError,ConnectionResetError):pass
 def do_GET(self):
  global active
  if self.headers.get('Host')!=addr or self.headers.get('Origin','') not in ('',url,'null'):return self.sendbytes(b'',code=403)
  path=urlsplit(self.path).path
  if path=='/ping':return self.sendbytes(b'haru-voice/1')
  if path=='/':
   active=time.monotonic()
   return self.sendbytes(page.read_bytes(),'text/html; charset=utf-8')
  if path in assets:
   return self.sendbytes((page.parent/path[1:]).read_bytes(), assets[path])
  req=re.fullmatch(r'/audio/(F1|M1)/(\d{1,4})',path)
  if not req or int(req[2])>=len(bank) or not bank[int(req[2])] or self.headers.get('X-Haru')!='voice':return self.sendbytes(b'',code=404)
  active=time.monotonic()
  try:result=synth(req[1],int(req[2]))
  except Exception:
   traceback.print_exc()
   return self.sendbytes(b'',code=503)
  self.sendbytes(result,'audio/mpeg')
 def do_OPTIONS(self):
  if self.headers.get('Origin')!='null' or self.headers.get('Host')!=addr:return self.sendbytes(b'',code=403)
  self.send_response(204)
  self.send_header('Access-Control-Allow-Origin','null')
  self.send_header('Access-Control-Allow-Headers','X-Haru')
  self.send_header('Access-Control-Allow-Methods','GET')
  self.send_header('Access-Control-Allow-Private-Network','true')
  self.end_headers()
if __name__=='__main__':
 do_open='--open' in sys.argv
 try:httpd=ThreadingHTTPServer((host,port),Local)
 except OSError:
  if urllib.request.urlopen(url+'/ping',timeout=3).read(24)==b'haru-voice/1' and do_open:webbrowser.open(url)
  else:raise
 else:
  print('Haru · Supertonic 3 · '+url+'\nЗвук создаётся на этом Mac. Для остановки нажми Ctrl+C.',flush=True)
  if do_open:threading.Timer(.25,webbrowser.open,args=(url,)).start()
  httpd.timeout=3
  try:
   while time.monotonic()-active<3*3600:httpd.handle_request()
  except KeyboardInterrupt:pass
  finally:httpd.server_close()
