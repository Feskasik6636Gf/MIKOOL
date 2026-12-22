"""Final shot table. Boundaries: 01_cuts.py candidates, each one checked by eye on before/after frames."""
import json
ST=[1,61,78,100,121,135,161,182,193,211,233,258,285,312,331,353,398,423,451,457,467,476,487,519,541,559,574,583,601,612,624,639,715,726,739,750,780,806,818,841,863,889,897,913,926,933,947,963,995,1021,1057,1123,1157,1187,1206,1233,1264,1291,1322,1378,1399,1415,1457,1468,1500,1525,1600,1621,1642,1688,1731,1755,1796]
FL={63:'impact',346:'impact',386:'impact',489:'impact',501:'impact',513:'impact',549:'impact',867:'launch',940:'impact',941:'2-tone negative frame',976:'impact'}
S=[]
for i,s in enumerate(ST):
    e=(ST[i+1]-1) if i+1<len(ST) else 1800
    S.append(dict(shot=i+1,start=s,end=e,frames=e-s+1,sec=round((e-s+1)/30,3),t0=round((s-1)/30,3),transition_in='match through the eye' if s==1057 else 'hard cut',flash_frames=[f for f in FL if s<=f<=e]))
assert sum(x['frames'] for x in S)==1800
json.dump(S,open('analysis/shots.json','w'),indent=1)
L=['| Шот | Старт | Конец | Кадров | Сек | Вспышки |','|--|--|--|--|--|--|']+[f"| {x['shot']:02d} | {x['start']} | {x['end']} | {x['frames']} | {x['sec']:.2f} | {', '.join(map(str,x['flash_frames'])) or '—'} |" for x in S]
open('analysis/shots.md','w').write('# Таблица шотов (30 fps, 1800 кадров)\n\n'+'\n'.join(L)+'\n'); print(len(S), min(x['frames'] for x in S), max(x['frames'] for x in S))
