from faster_whisper import WhisperModel; import json
import wave,numpy as np,sys
w=wave.open(sys.argv[1]); A=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel('small',device='cpu',compute_type='int8')
segs,info=m.transcribe(A,word_timestamps=True,vad_filter=False)
out=[]
for s in segs:
    print(f'{s.start:.2f}-{s.end:.2f} f{int(s.start*30)+1}: {s.text}')
    out.append(dict(start=s.start,end=s.end,text=s.text,words=[dict(w=x.word,s=round(x.start,3),e=round(x.end,3)) for x in s.words]))
json.dump(dict(lang=info.language,segments=out),open('analysis/transcript.json','w'),indent=1,ensure_ascii=False)
