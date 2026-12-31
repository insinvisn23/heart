set -e
npx esbuild src/app.jsx --bundle --minify --charset=utf8 --outdir=dist/b --loader:.jpg=dataurl --loader:.woff2=dataurl --loader:.mp3=dataurl --define:PREVIEW=${PREVIEW:-false} --define:process.env.NODE_ENV='"production"' --log-level=warning
python3 - <<'P'
import os
js=open('dist/b/app.js').read().replace('</script','<\\/script'); css=open('dist/b/app.css').read()
open(os.environ.get('OUT','dist/new-year-2027.html'),'w').write(f'''<!DOCTYPE html>
<html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>جواب آخر السنة</title>
<meta name="claude:search" content="A romantic New Year letter page. A photograph with a live clock and a large year, falling roses at midnight, and a sealed envelope that opens to an Arabic letter.">
<meta name="theme-color" content="#0d0806"><style>{css}</style></head><body><div id="root"></div><script>{js}</script></body></html>''')
P
ls -l ${OUT:-dist/new-year-2027.html}
