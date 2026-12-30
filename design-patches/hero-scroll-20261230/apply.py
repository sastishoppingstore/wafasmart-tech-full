from pathlib import Path
import sys,re
root=Path(__file__).resolve().parent
intro=(root/'transition.html').read_bytes()
css,js=intro.split(b'<script id="wafa-scroll-transition-script">',1)
js=b'<script id="wafa-scroll-transition-script">'+js
for rel in ('index.html','ur/index.html'):
 path=Path(sys.argv[1])/rel
 s=path.read_bytes()
 assert b'wafa-scroll-transition-style' not in s and s.count(b'</head>')==1 and s.count(b'</body>')==1
 assert s.count(b'id="studio-home"')==1 and s.count(b'id="services"')==1
 s=s.replace(b'</head>',css+b'\n</head>',1).replace(b'</body>',js+b'\n</body>',1)
 path.write_bytes(s)
