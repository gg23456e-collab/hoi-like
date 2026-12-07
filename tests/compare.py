#!/usr/bin/env python3
# 同種子 A/B 比較:python3 tests/compare.py 改之前.jsonl 改之後.jsonl
import json, sys

def load(p):
    return {r['seed']: r for r in (json.loads(l) for l in open(p) if l.strip()) if 'error' not in r}

def med(a):
    s = sorted(a); return s[len(s)//2] if s else '-'

A, B = load(sys.argv[1]), load(sys.argv[2])
seeds = sorted(set(A) & set(B))
G = ['CHI', 'FRA', 'POL', 'SOV', 'GER', 'ENG', 'ITA', 'JAP']
print(f'同種子比較 {len(seeds)} 局:{sys.argv[1]} → {sys.argv[2]}\n')
print('| 國 | 最終失地% 中位(範圍) | 投降局數 | 單月最多被殲 中位/最多 |')
print('|---|---|---|---|')
for g in G:
    fa = [A[s]['fin'][g] for s in seeds]; fb = [B[s]['fin'][g] for s in seeds]
    ca = sum(g in A[s]['cap'] for s in seeds); cb = sum(g in B[s]['cap'] for s in seeds)
    pa = [A[s]['peak'][g][0] for s in seeds]; pb = [B[s]['peak'][g][0] for s in seeds]
    print(f'| {g} | {med(fa)}({min(fa)}~{max(fa)}) → {med(fb)}({min(fb)}~{max(fb)}) | {ca} → {cb} | {med(pa)}/{max(pa)} → {med(pb)}/{max(pb)} |')
print('\n每局最大殲滅事件:')
for s in seeds:
    pa = A[s]['diag']['pockets'][0] if A[s]['diag']['pockets'] else None
    pb = B[s]['diag']['pockets'][0] if B[s]['diag']['pockets'] else None
    f = lambda p: f"{p['tag']} {p['n']}師@{p['pv'][0][0]}" if p else '-'
    print(f'  種子 {s}: {f(pa)} → {f(pb)}')
