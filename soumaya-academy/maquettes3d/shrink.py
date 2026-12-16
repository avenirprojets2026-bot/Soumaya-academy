import json,struct,io,sys
from PIL import Image
src,dst,maxs=sys.argv[1],sys.argv[2],int(sys.argv[3])
d=open(src,'rb').read()
jl=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+jl]); bo=20+jl
bl=struct.unpack('<I',d[bo:bo+4])[0]; bin_=d[bo+8:bo+8+bl]
imgviews={im['bufferView']:k for k,im in enumerate(j.get('images',[]))}
newbin=bytearray(); 
for i,bv in enumerate(j['bufferViews']):
    data=bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    if i in imgviews:
        im=Image.open(io.BytesIO(data)); hasA=im.mode in('RGBA','LA') and im.getextrema()[-1][0]<250
        if max(im.size)>maxs: im=im.resize((maxs,maxs) if im.size[0]==im.size[1] else (maxs,int(maxs*im.size[1]/im.size[0])),Image.LANCZOS)
        b=io.BytesIO()
        if hasA: im.save(b,'PNG',optimize=True); j['images'][imgviews[i]]['mimeType']='image/png'
        else: im.convert('RGB').save(b,'JPEG',quality=86); j['images'][imgviews[i]]['mimeType']='image/jpeg'
        data=b.getvalue()
    while len(newbin)%4: newbin.append(0)
    bv['byteOffset']=len(newbin); bv['byteLength']=len(data); newbin+=data
while len(newbin)%4: newbin.append(0)
j['buffers'][0]['byteLength']=len(newbin)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(newbin))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(newbin),0x004E4942)+bytes(newbin)
open(dst,'wb').write(out); print(dst,len(out))
