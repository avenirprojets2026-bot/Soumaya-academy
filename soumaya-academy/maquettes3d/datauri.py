import json,struct,sys,base64
src,dst=sys.argv[1],sys.argv[2]
d=open(src,'rb').read(); jl=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+jl]); bo=20+jl
bl=struct.unpack('<I',d[bo:bo+4])[0]; bin_=d[bo+8:bo+8+bl]
imgv={im['bufferView']:im for im in j.get('images',[])}
nb=bytearray(); remap={}; views=[]
for i,bv in enumerate(j['bufferViews']):
    data=bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    if i in imgv:
        im=imgv[i]; im['uri']='data:%s;base64,%s'%(im['mimeType'],base64.b64encode(data).decode()); del im['bufferView']; continue
    while len(nb)%4: nb.append(0)
    bv['byteOffset']=len(nb); nb+=data; remap[i]=len(views); views.append(bv)
j['bufferViews']=views
for a in j.get('accessors',[]):
    if 'bufferView' in a: a['bufferView']=remap[a['bufferView']]
    if 'sparse' in a:
        a['sparse']['indices']['bufferView']=remap[a['sparse']['indices']['bufferView']]; a['sparse']['values']['bufferView']=remap[a['sparse']['values']['bufferView']]
while len(nb)%4: nb.append(0)
j['buffers'][0]['byteLength']=len(nb)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=struct.pack('<III',0x46546C67,2,28+len(js)+len(nb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(nb),0x004E4942)+bytes(nb)
open(dst,'wb').write(out); print(dst,len(out))
