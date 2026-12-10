#!/usr/bin/env python3
"""서촌 실측 지도 데이터 만들기(OpenStreetMap → 게임 좌표).
사용: python3 tools/osm/build-seochon.py w1.xml w2.xml  (OSM API /map 으로 받은 파일들)
출력: seochon/js/seochon-real.js  (HG.seochonReal: 길 선분, 건물 바닥 모양, 가게 · 장소 점)
좌표 변환은 경복궁 둘레(효자로 · 삼청로 · 사직로 · 청와대로)에 맞춘 하나의 식이다. 1칸 ≈ 가로 5.0 m, 세로 4.25 m.
지도 데이터 © OpenStreetMap contributors, ODbL 1.0 (화면 안내에 표기)."""
import sys, json, math, xml.etree.ElementTree as ET
LON0, X0, KX = 126.97384, -61.65, 17651.0
LAT0, Z0, KZ = 37.5759, 3.5, 26143.0
def P(lon, lat): return (X0 + (lon - LON0) * KX, Z0 - (lat - LAT0) * KZ)
# 서촌 범위(경복궁 서쪽 담 바깥 ~ 인왕산 아래, 사직로 남쪽 한 줄 ~ 청와대로)
BX1, BX2, BZ1, BZ2 = -215.0, -53.0, -203.0, 12.0
def inside(x, z, m=0): return BX1 - m <= x <= BX2 + m and BZ1 - m <= z <= BZ2 + m

nodes, ways = {}, {}
for f in sys.argv[1:]:
    t = ET.parse(f).getroot()
    for n in t.iter('node'):
        nodes[n.get('id')] = (float(n.get('lon')), float(n.get('lat')), {k.get('k'): k.get('v') for k in n.findall('tag')})
    for w in t.iter('way'):
        ways[w.get('id')] = ([nd.get('ref') for nd in w.findall('nd')], {k.get('k'): k.get('v') for k in w.findall('tag')})

# 폭(칸): 큰길은 보도까지 넣은 폭(사람이 보도로 걷게). 1칸 ≈ 5 m
W = {'primary': 7.0, 'primary_link': 3.0, 'secondary': 5.6, 'secondary_link': 2.8, 'tertiary': 4.4, 'tertiary_link': 2.6,
     'residential': 2.6, 'unclassified': 2.4, 'living_street': 2.4, 'pedestrian': 2.4, 'service': 1.9, 'footway': 1.5, 'path': 1.4, 'steps': 1.5}
KIND = {'primary': 0, 'primary_link': 0, 'secondary': 0, 'secondary_link': 0, 'tertiary': 1, 'tertiary_link': 1, 'residential': 2, 'unclassified': 2,
        'living_street': 3, 'pedestrian': 3, 'service': 3, 'footway': 4, 'path': 4, 'steps': 4}

def dp(pts, tol):   # 더글러스-포이커
    if len(pts) < 3: return pts
    (ax, az), (bx, bz) = pts[0], pts[-1]; L = math.hypot(bx - ax, bz - az) or 1e-9
    i, dm = 0, -1
    for k in range(1, len(pts) - 1):
        x, z = pts[k]; d = abs((bx - ax) * (az - z) - (ax - x) * (bz - az)) / L
        if d > dm: i, dm = k, d
    if dm > tol: return dp(pts[:i + 1], tol)[:-1] + dp(pts[i:], tol)
    return [pts[0], pts[-1]]

names, segs = [], []
def nid(s):
    if s not in names: names.append(s)
    return names.index(s)
skipped = 0
for wid, (refs, tg) in ways.items():
    hw = tg.get('highway')
    if hw not in W: continue
    if tg.get('area') == 'yes': continue
    if hw == 'footway' and tg.get('footway') in ('sidewalk', 'crossing'): continue
    if hw == 'service' and tg.get('service') in ('parking_aisle', 'drive-through'): continue
    if tg.get('access') in ('private', 'no') and hw in ('service', 'footway', 'path'): skipped += 1; continue
    if tg.get('tunnel') == 'yes' or tg.get('layer', '0').startswith('-'): continue
    pts = [P(*nodes[r][:2]) for r in refs if r in nodes]
    # 범위 안 조각만(경계 바로 밖 한 점은 남겨 길이 끝까지 이어지게)
    cur, parts = [], []
    for p in pts:
        if inside(*p, m=1.5): cur.append(p)
        else:
            if cur: parts.append(cur)
            cur = []
    if cur: parts.append(cur)
    name = tg.get('name', '')
    if name == '효자로': continue          # 효자로는 경복궁 담에 맞춘 곧은 길로 따로 둔다(아래)
    for part in parts:
        part = dp(part, .25)
        for a, b in zip(part, part[1:]):
            if math.hypot(b[0] - a[0], b[1] - a[1]) < .05: continue
            segs.append([round(a[0], 2), round(a[1], 2), round(b[0], 2), round(b[1], 2), W[hw] / 2, KIND[hw], nid(name)])
# 효자로(경복궁 서쪽 돌담길): 사직로 모퉁이 → 영추문 → 청와대로. 북쪽 반은 예전 효자로 칸(x -61.65)과 겹친다
# 2026-12-10: 실제처럼 세 줄로 — 담 바로 옆 '경복궁 돌담길'(걷는 길, OSM 446744658 자리), 가운데 차도, 서쪽 보도(카멜커피 · 가게 앞)
WALLW = [(-52.9, 1.0), (-55.95, -38.6), (-58.3, -55.2), (-59.6, -60.0), (-59.6, -196.5)]   # 경복궁 서쪽 담(게임 궁 틀)
def offset(line, d):
    out = []
    for a, b in zip(line, line[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz); nx, nz = dz / L, -dx / L   # 북쪽으로 갈 때 서쪽(-x)
        out.append(((a[0] + nx * d, a[1] + nz * d), (b[0] + nx * d, b[1] + nz * d)))
    return out
for a, b in offset(WALLW, 3.0): segs.append([round(a[0], 2), round(a[1], 2), round(b[0], 2), round(b[1], 2), 2.0, 1, nid('효자로')])
for a, b in offset(WALLW, .78): segs.append([round(a[0], 2), round(a[1], 2), round(b[0], 2), round(b[1], 2), .85, 3, nid('경복궁 돌담길')])

blds = []
def area(p): return abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2
for wid, (refs, tg) in ways.items():
    if 'building' not in tg: continue
    pts = [P(*nodes[r][:2]) for r in refs if r in nodes]
    if len(pts) < 4: continue
    if pts[0] == pts[-1]: pts = pts[:-1]
    cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
    if not inside(cx, cz) or cx > -60.8: continue           # 경복궁 담 안은 기존 궁 모형
    a = area(pts)
    if a < .35: continue
    h = len(pts) // 2; pts = dp(pts[:h + 1], .12)[:-1] + dp(pts[h:] + [pts[0]], .12)[:-1]
    if len(pts) < 3: continue
    lv = tg.get('building:levels')
    try: lv = float(lv)
    except: lv = None
    if lv is None: lv = 1 if a < 6 else 2 if a < 20 else 3
    lv = max(1, min(lv, 12))
    hanok = tg.get('building') in ('house', 'detached', 'hanok', 'yes') and a < 9 and lv <= 1
    blds.append([[round(v, 2) for p in pts for v in p], round(lv, 1), 1 if hanok else 0])

# 2026-12-10: 길이 건물을 뚫지 않게 — 길 폭(hw)을 옆 건물 벽까지 줄인다. 가운데 선이 건물 안을 지나면(지도 자료끼리 어긋난 곳) 그 건물을 뺀다
def pdist(x, z, poly):
    ins = False; best = 1e9; n = len(poly)
    for i in range(n):
        ax, az = poly[i]; bx, bz = poly[(i + 1) % n]
        if (az > z) != (bz > z) and x < ax + (z - az) * (bx - ax) / (bz - az): ins = not ins
        dx, dz = bx - ax, bz - az; L = dx * dx + dz * dz; t = 0 if L == 0 else max(0, min(1, ((x - ax) * dx + (z - az) * dz) / L))
        best = min(best, math.hypot(ax + dx * t - x, az + dz * t - z))
    return 0 if ins else best
BP = []
for b in blds:
    f = b[0]; poly = [(f[i], f[i + 1]) for i in range(0, len(f), 2)]
    xs = [q[0] for q in poly]; zs = [q[1] for q in poly]; BP.append((poly, min(xs), max(xs), min(zs), max(zs)))
drop = set(); shrunk = 0
for sg in segs:
    ax, az, bx, bz, hw = sg[0], sg[1], sg[2], sg[3], sg[4]
    if sg[6] in (nid('효자로'), nid('경복궁 돌담길')): continue
    L = math.hypot(bx - ax, bz - az); n = max(1, int(L / .4)); m = hw
    for bi, (poly, x1, x2, z1, z2) in enumerate(BP):
        if bi in drop or max(ax, bx) < x1 - hw or min(ax, bx) > x2 + hw or max(az, bz) < z1 - hw or min(az, bz) > z2 + hw: continue
        for k in range(n + 1):
            t = k / n; d = pdist(ax + (bx - ax) * t, az + (bz - az) * t, poly)
            if d < .15: drop.add(bi); break
            if d - .05 < m: m = d - .05
    if m < hw - 1e-3: sg[4] = round(max(.35, m), 2); shrunk += 1
blds = [b for i, b in enumerate(blds) if i not in drop]
print('shrunk', shrunk, 'dropped blds', len(drop))

pois = []
for n, (lo, la, tg) in nodes.items():
    x, z = P(lo, la)
    if not inside(x, z): continue
    if tg.get('railway') == 'subway_entrance' or (tg.get('entrance') and 'ref' in tg and '경복궁' in tg.get('name', '') ):
        pois.append({'t': 'exit', 'ref': tg.get('ref', ''), 'name': tg.get('name', ''), 'x': round(x, 2), 'z': round(z, 2), 'osm': 'node/' + n}); continue
    if 'name' not in tg: continue
    k = tg.get('shop') or tg.get('amenity') or tg.get('tourism') or tg.get('historic') or tg.get('craft') or tg.get('office') or tg.get('leisure')
    if not k: continue
    pois.append({'t': k, 'name': tg['name'], 'x': round(x, 2), 'z': round(z, 2), 'addr': (tg.get('addr:street', '') + ' ' + tg.get('addr:housenumber', '')).strip(), 'brand': tg.get('brand', ''), 'osm': 'node/' + n})
for wid, (refs, tg) in ways.items():
    if 'name' not in tg: continue
    k = tg.get('shop') or tg.get('amenity') or tg.get('tourism') or tg.get('historic')
    if not k: continue
    pts = [P(*nodes[r][:2]) for r in refs if r in nodes]
    if not pts: continue
    x = sum(p[0] for p in pts) / len(pts); z = sum(p[1] for p in pts) / len(pts)
    if not inside(x, z): continue
    pois.append({'t': k, 'name': tg['name'], 'x': round(x, 2), 'z': round(z, 2), 'addr': (tg.get('addr:street', '') + ' ' + tg.get('addr:housenumber', '')).strip(), 'brand': tg.get('brand', ''), 'osm': 'way/' + wid})

out = {'src': 'OpenStreetMap contributors, ODbL 1.0', 'made': '2026-12-10', 'proj': [LON0, X0, KX, LAT0, Z0, KZ], 'box': [BX1, BX2, BZ1, BZ2],
       'names': names, 'segs': segs, 'blds': blds, 'pois': pois}
js = '/* 서촌 실측 지도 데이터(tools/osm/build-seochon.py가 만든다. 손으로 고치지 않는다). 지도 데이터 © OpenStreetMap contributors, ODbL 1.0 */\n'
js += 'window.HG = window.HG || {}; HG.seochonReal = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
import os
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'seochon', 'js', 'seochon-real.js'), 'w').write(js)
print('segs', len(segs), 'blds', len(blds), 'pois', len(pois), 'names', len(names), 'skipped private', skipped, 'bytes', len(js))
