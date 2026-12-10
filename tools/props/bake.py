import json,struct,sys,os
import numpy as np
from PIL import Image
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def load(path):
    if path.endswith('.glb'):
        b=open(path,'rb').read(); l=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+l]); o=20+l; bl=struct.unpack('<I',b[o:o+4])[0]; bufs=[b[o+8:o+8+bl]]
    else:
        j=json.load(open(path)); bufs=[open(os.path.join(os.path.dirname(path),bb['uri']),'rb').read() for bb in j['buffers']]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n=NC[a['type']]; t=CT[a['componentType']]
        st=bv.get('byteStride',0); off=bv.get('byteOffset',0)+a.get('byteOffset',0); sz=struct.calcsize(t)
        if st and st!=sz*n:
            out=[struct.unpack_from('<'+t*n,bufs[bv['buffer']],off+k*st) for k in range(a['count'])]; return np.array(out,dtype=float)
        return np.frombuffer(bufs[bv['buffer']],dtype='<'+t,count=a['count']*n,offset=off).reshape(-1,n).astype(float)
    # texture
    img=None
    if j.get('images'):
        im=j['images'][0]
        if 'uri' in im: p=os.path.join(os.path.dirname(path),im['uri'])
        else: p=None
        img=im,p
    return j,acc,img
def bake(path,tex):
    j,acc,_=load(path); T=np.asarray(Image.open(tex).convert('RGB')); H,W,_=T.shape
    P=[];N=[];C=[];I=[]
    for node in j['nodes']:
        if 'mesh' not in node: continue
        M=np.eye(4)
        if 'translation' in node: M[:3,3]=node['translation']
        for pr in j['meshes'][node['mesh']]['primitives']:
            pos=acc(pr['attributes']['POSITION']); nor=acc(pr['attributes']['NORMAL']); uv=acc(pr['attributes']['TEXCOORD_0'])
            idx=acc(pr['indices']).astype(int).ravel() if 'indices' in pr else np.arange(len(pos))
            x=np.clip((uv[:,0]%1)*W,0,W-1).astype(int); y=np.clip((uv[:,1]%1)*H,0,H-1).astype(int)
            col=T[y,x]
            base=len(P); P+=list(pos+M[:3,3]); N+=list(nor); C+=list(col); I+=list(idx+base)
    return np.array(P),np.array(N),np.array(C),np.array(I).reshape(-1,3)
def components(P,I):
    # union vertices sharing position
    key={};par=list(range(len(P)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for v,p in enumerate(P):
        k=tuple(np.round(p,4)); 
        if k in key: par[f(v)]=f(key[k])
        else: key[k]=v
    for t in I: par[f(t[1])]=f(t[0]); par[f(t[2])]=f(t[0])
    g={}
    for ti,t in enumerate(I): g.setdefault(f(t[0]),[]).append(ti)
    return list(g.values())
if __name__=='__main__':
    P,N,C,I=bake(sys.argv[1],sys.argv[2])
    print('verts',len(P),'tris',len(I),'bbox',P.min(0).round(3),P.max(0).round(3))
    cols={}
    for c in C: cols[tuple(c)]=cols.get(tuple(c),0)+1
    print('colors',sorted(cols.items(),key=lambda x:-x[1])[:12])
    if len(sys.argv)>3:
        for k,comp in enumerate(components(P,I)):
            vs=np.unique(I[comp].ravel()); print(k,len(comp),P[vs].min(0).round(3),P[vs].max(0).round(3),[tuple(c) for c in np.unique(C[vs],axis=0)][:5])
