#!/usr/bin/env python3
# 彙整 run.js 輸出的 JSON lines:逐半年的失地比例(中位數與範圍)、投降、師數
# 用法:python3 tests/summary.py tests/results/baseline.jsonl [比較用的第二個檔案]
import json, sys

def load(p):
    return sorted([json.loads(l) for l in open(p) if l.strip() and 'error' not in json.loads(l)], key=lambda r: r['seed'])

def med(a):
    s = sorted(a); return s[len(s)//2]

def show(rs, name):
    print(f'### {name}({len(rs)} 局,種子 {rs[0]["seed"]}~{rs[-1]["seed"]})')
    G = list(rs[0]['fin'].keys())
    keys = sorted(rs[0]['lost']['CHI'].keys(), key=lambda k: tuple(map(int, k.split('-'))))
    print('失地比例%(中位 [最小~最大]):')
    print('| 國 | ' + ' | '.join(keys) + ' |')
    print('|---' * (len(keys) + 1) + '|')
    for g in G:
        cells = []
        for k in keys:
            v = [r['lost'][g].get(k) for r in rs if k in r['lost'][g]]
            cells.append(f'{med(v)} [{min(v)}~{max(v)}]' if v else '')
        print(f'| {g} | ' + ' | '.join(cells) + ' |')
    print('\n投降:')
    for g in G:
        c = [r['cap'][g] for r in rs if g in r['cap']]
        if c: print(f'- {g}: {len(c)}/{len(rs)} 局,{" ".join(sorted(c, key=lambda k: tuple(map(int, k.split("-")))))}')
    print('\n師數(中位 [最小~最大]):')
    dk = sorted(rs[0]['divs'].keys(), key=lambda k: tuple(map(int, k.split('-'))))
    for t in rs[0]['divs'][dk[0]].keys():
        cells = []
        for k in dk:
            v = [r['divs'][k][t] for r in rs if k in r['divs']]
            cells.append(f'{k} {med(v)}[{min(v)}~{max(v)}]')
        print(f'- {t}: ' + ' · '.join(cells))
    print('\n單月最多被殲(中位,最大):')
    for g in G:
        v = [r['peak'][g][0] for r in rs]
        print(f'- {g}: {med(v)},{max(v)}')
    print()

for p in sys.argv[1:]:
    show(load(p), p)
