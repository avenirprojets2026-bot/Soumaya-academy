set -e
cd /home/claude/build
npx esbuild porte.js --bundle --minify --format=iife --loader:.glb=binary --outfile=porte.bundle.js --log-level=warning
python3 - <<'P'
b=open('porte.bundle.js').read().replace('</script','<\\/script')
open('porte3d.html','w').write(open('shell.html').read()+b+'</script>')
import os;print('porte3d.html',round(os.path.getsize('porte3d.html')/1e6,2),'Mo')
P
