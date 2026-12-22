#!/usr/bin/env bash
# Generates public/pad.wav: a soft Am9 -> Fmaj7 ambient pad used under the 3D sections.
set -euo pipefail
cd "$(dirname "$0")/.."
A='(0.5+0.5*cos(2*PI*t/10.8))'
B='(0.5-0.5*cos(2*PI*t/10.8))'
L="$A*(0.20*sin(2*PI*110*t)+0.13*sin(2*PI*164.81*t)+0.10*sin(2*PI*261.63*t)+0.07*sin(2*PI*392*t)+0.05*sin(2*PI*493.88*t))+$B*(0.20*sin(2*PI*87.31*t)+0.13*sin(2*PI*130.81*t)+0.10*sin(2*PI*220*t)+0.07*sin(2*PI*329.63*t)+0.05*sin(2*PI*440*t))"
R="$A*(0.20*sin(2*PI*110.4*t)+0.13*sin(2*PI*164.5*t)+0.10*sin(2*PI*262.1*t)+0.07*sin(2*PI*391.5*t)+0.05*sin(2*PI*494.3*t))+$B*(0.20*sin(2*PI*87.6*t)+0.13*sin(2*PI*131.1*t)+0.10*sin(2*PI*219.6*t)+0.07*sin(2*PI*330.1*t)+0.05*sin(2*PI*439.6*t))"
ffmpeg -v error -y -f lavfi -i "aevalsrc='$L|$R':s=48000:d=40" \
	-af "tremolo=f=0.25:d=0.25,lowpass=f=1800,aecho=0.8:0.7:280|510:0.35|0.22,volume=1.6,alimiter=limit=0.7" \
	public/pad.wav
echo "wrote public/pad.wav"
