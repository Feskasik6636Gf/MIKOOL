#!/bin/sh
cat yard_kai_full.mp4.part* > yard_kai_full.mp4 && sha256sum -c SHA256.txt
