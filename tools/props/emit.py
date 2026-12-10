import sys, os, json, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bake import bake, components
K=os.environ.get('KAYKIT','/tmp/kk')+'/addons/kaykit_city_builder_bits/Assets/gltf/'; KT=K+'citybits_texture.png'
S=os.environ.get('KENNEY_CITY','/tmp/Starter-Kit-City-Builder')+'/models/'; ST=S+'Textures/colormap.png'
lum=lambda c: (c[...,0]*.3+c[...,1]*.59+c[...,2]*.11)
def pack(P,N,C,I,role,origin=(0,0,0)):
    P=P-np.array(origin)
    tri=I.ravel(); p=P[tri]; n=N[tri]; c=C[tri].astype(float); r=np.array([role(cc) for cc in C[tri]])
    m=np.ones(len(tri))
    for k in set(r):
        s=r==k; ref=np.median(lum(c[s])); m[s]=np.clip(lum(c[s])/max(ref,1),.7,1.3)
    return {'p':[round(float(v),3) for v in p.ravel()], 'n':[round(float(v),2) for v in n.ravel()], 'r':''.join(r), 'm':[round(float(v),2) for v in m]}
out={}
# KayKit City Builder Bits (CC0)
P,N,C,I=bake(K+'streetlight.gltf',KT); out['lamp']=pack(P,N,C,I,lambda c:'G' if (c[0]>200 and c[2]<120) else 'S')
P,N,C,I=bake(K+'bush.gltf',KT); out['pot']=pack(P,N,C,I,lambda c:'L' if c[0]<10 else 'P')
# Kenney Starter Kit City Builder, grass-trees-tall (CC0): one tree = trunk 12 + leaves 3,4
P,N,C,I=bake(S+'grass-trees-tall.glb',ST); comps=components(P,I)
sel=sum([comps[k] for k in (12,3,4)],[]); J=I[sel]
vs=np.unique(J.ravel()); tr=[v for v in np.unique(I[comps[12]].ravel())]
ox,oz=P[tr][:,0].mean(),P[tr][:,2].mean(); oy=P[tr][:,1].min()
H=P[vs][:,1].max()-oy
Q=(P-np.array([ox,oy,oz]))/H
out['conifer']=pack(Q,N,C,J,lambda c:'T' if c[0]>150 else 'L')
js='/* CC0 소품 모형(구운 데이터). 만든 이: tools/props/emit.py. 출처·라이선스: docs/RESOURCES.md\n   lamp·pot: KayKit City Builder Bits 1.0 (Kay Lousberg, CC0) / conifer: Kenney Starter Kit City Builder grass-trees-tall (Kenney, CC0)\n   p 위치, n 법선, r 재질 역할 글자(꼭짓점마다), m 밝기 배율. 색은 게임 컬러표에서 고른다 */\nwindow.HG = window.HG || {};\nHG.props = '+json.dumps(out,separators=(',',':'))+';\n'
open(sys.argv[1],'w').write(js)
for k,v in out.items(): print(k, len(v['r'])//3,'tris')
print(len(js),'bytes')
