"""Local gzip-enabled QA server mirroring static public aliases; no API stubs."""
import gzip,sys,io
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):
  super().__init__(*args,directory=sys.argv[1],**kwargs)
 def send_head(self):
  path=Path(self.translate_path(self.path))
  if path.is_dir() and (path/'index.html').is_file():path=path/'index.html'
  if path.is_file() and path.suffix in {'.html','.css','.js','.json','.txt','.xml'} and 'gzip' in self.headers.get('Accept-Encoding',''):
   b=gzip.compress(path.read_bytes(),mtime=0)
   self.send_response(200);self.send_header("Content-Type",self.guess_type(path));self.send_header("Content-Encoding","gzip")
   self.send_header("Content-Length",str(len(b)));self.end_headers();return io.BytesIO(b)
  return super().send_head()
ThreadingHTTPServer(("127.0.0.1",int(sys.argv[2])),Handler).serve_forever()
