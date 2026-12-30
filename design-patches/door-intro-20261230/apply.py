from pathlib import Path
import sys,re
root=Path(__file__).resolve().parent
path=Path(sys.argv[1])/"index.html"
s=path.read_bytes()
intro=(root/"intro.html").read_bytes()
assert b'wafa-door-intro-style' not in s
assert s.count(b'</head>')==1
css,js=intro.split(b'<script id="wafa-door-intro-script">',1)
js=b'<script id="wafa-door-intro-script">'+js
body=re.search(rb'<body(?:\s[^>]*)?>',s)
assert body and b'wa-studio-home' in body.group()
s=s[:body.end()]+b'\n'+js+s[body.end():]
s=s.replace(b'</head>',css+b'\n</head>',1)
path.write_bytes(s)
