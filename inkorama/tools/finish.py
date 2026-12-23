"""Letzter Schritt nach sound.py: Tonspitzen begrenzen (AAC übersteuert sonst): finish.py PROJEKT"""
import os,subprocess,sys
o=sys.argv[1]+'/out/'
subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-i',o+'picture.mp4','-i',o+'mix.wav','-af','loudnorm=I=-15:TP=-2:LRA=6,alimiter=limit=0.7:level=false:attack=2:release=60','-ar','48000','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',o+'f.mp4'],check=True);os.replace(o+'f.mp4',o+'final.mp4')
