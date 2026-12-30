from pathlib import Path
import sys
root=Path(__file__).resolve().parent
path=Path(sys.argv[1])/"index.html"
s=path.read_bytes()
def parts(name):
    raw=(root/name).read_bytes()
    css,js=raw.split(b'<script id="wafa-door-intro-script">',1)
    return css,b'<script id="wafa-door-intro-script">'+js
old=parts("original-intro.html")
new=parts("intro.html")
for before,after in zip(old,new):
    assert s.count(before)==1
    s=s.replace(before,after,1)
path.write_bytes(s)
