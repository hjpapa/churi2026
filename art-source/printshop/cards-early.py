"""Reproduce the early 1919 and 1929 narrative card art.
Requires Python 3, Pillow, NumPy and Inkscape, all drawings are original.
Pass an output directory to render elsewhere.
"""
from pathlib import Path
import math
import random
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image,ImageEnhance

HERE=Path(__file__).resolve().parent
DEST=Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parents[1]/'dist/assets/cards'
DEST.mkdir(parents=True,exist_ok=True)
rng=random.Random()
INK='#514b3b'; SOFT='#82785f'; JADE='#719087'; DARK='#465e59'; OCHRE='#c8a269'; RUST='#b8755c'
def path(d,fill,stroke=None,sw=1,opacity=1):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke or "none"}" stroke-width="{sw}" opacity="{opacity}" stroke-linejoin="round" stroke-linecap="round"/>'
def line(d,c=INK,sw=1,o=1):return path(d,'none',c,sw,o)
def el(x,y,rx,ry,c,stroke=None,sw=1):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{stroke or "none"}" stroke-width="{sw}"/>'
def rect(x,y,w,h,c,rad=0,stroke=None,sw=1):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rad}" fill="{c}" stroke="{stroke or "none"}" stroke-width="{sw}"/>'
def group(b,x,y,s=1,a=0):
    return f'<g transform="translate({x},{y}) rotate({a}) scale({s})">{b}</g>'
def grad(id,col):
    return f'<linearGradient id="{id}" x1="0" x2="88%" y1="0" y2="100%">'+''.join(f'<stop offset="{t}%" stop-color="{c}"/>' for t,c in col)+'</linearGradient>'
def u(n):return f'url(#{n})'
defs=''.join([grad('ground',[(0,'#f7e8c9'),(50,'#f4e5c8'),(100,'#ddcaa7')]),grad('wood',[(0,'#c5a277'),(60,'#ad8e69'),(100,'#937b5c')]),grad('metal',[(0,'#a7b5a3'),(35,'#7a8e80'),(78,'#657a70'),(100,'#50695f')]),grad('skin',[(0,'#eac39b'),(60,'#ddad86'),(100,'#b9866e')]),grad('shirt',[(0,'#e4d6b7'),(55,'#c8c4a7'),(100,'#a1ad98')]),grad('indigo',[(0,'#a0b5a6'),(50,'#7e9b90'),(100,'#607e73')]),grad('paper',[(0,'#fcf1d3'),(62,'#f0dfbd'),(100,'#d1c099')]),grad('rust',[(0,'#d49c79'),(70,'#b97a61'),(100,'#986552')])])
def decor():
    # Broad dry-brush washes ground each illustration without a hard frame.
    b=rect(0,0,480,320,u('ground'))
    for i in range(6):
        yy=rng.randrange(45,290);xx=rng.randrange(25,135)
        b+=path(f'M{xx},{yy} q82 -14 209 -8 l88 6 q-78 5 -173 10Z',rng.choice(['#cdba93','#d1c6a5','#dfcca5']),opacity=.20)
    for i in range(100):
        x=rng.randrange(12,472);y=rng.randrange(12,311)
        b+=line(f'M{x} {y}l{rng.randrange(2,15)} -1',rng.choice(['#978c6d','#d6c497']),.55,.26)
    return b
def shade(x,y,rx,ry):
    b=el(x,y,rx,ry,'#b9ae8d')
    for i in range(13):
        t=(i-6)/7;b+=line(f'M{x-rx*math.sqrt(max(.02,1-t*t))} {y+ry*t:.1f} q{rx*.7} 2 {1.92*rx*math.sqrt(max(.02,1-t*t))} 0','#a69d81',.85,.7)
    return b
def woodgrain(x,y,w,h,n=50,vertical=False):
    b=''
    for i in range(n):
        xx=rng.uniform(x,x+w);yy=rng.uniform(y,y+h);n=rng.randrange(8,34)
        d=f'M{xx:.2f} {yy:.2f}q-1 {n/2} 0 {n}' if vertical else f'M{xx:.2f} {yy:.2f}q{n/2} 2 {n} 0'
        b+=line(d,'#796e52',rng.uniform(.5,1.1),rng.uniform(.29,.63))
    return b
def sheet(x,y,s=1,a=0,glyphs=False,wet=False):
    d='M-91 -54 Q-53 -58 -25 -53 Q-7 -49 7 -53 L84 -51 L93 -38 L89 58 Q53 52 18 55 Q-12 58 -28 54 L-87 59 Q-84 12 -91 -54Z'
    b=path(d,u('paper'),SOFT,1.9)+path('M83 -51 l9 13 -13 -3Z','#d5c59f',SOFT,.9)
    b+=line('M-83 48 Q-47 44 -20 48 M28 46q29 -6 49 -3','#b4ab8b',1.1)
    if wet:
        for dx,dy,sz in [(-54,10,1),(22,7,.63),(-8,35,.62)]:
            b+=group(path('M-30 9 Q-33 1 -20 -3 Q-14 -14 3 -9 Q11 -15 19 -7 Q33 -4 29 5 Q16 10 5 9 Q-12 14 -30 9Z','#8ba69c',opacity=.57),dx,dy,sz)
        for dx,dy in [(-64,-29),(-66,-23),(71,14),(8,30)]:b+=el(dx,dy,2,1.2,'#849c90')
    if glyphs:
        for j in range(6):
            for k in range(4):
                if rng.random()<.15:continue
                xx=-55+j*19; yy=-34+k*16
                b+=line(f'M{xx},{yy} l3 0 m-2 0v4 m4 -3q3 2 0 4','#7a7c64',1.3,.8)
    return group(b,x,y,s,a)
def drops(x,y):
    return group(path('M0 -7 Q0 -2 4 3 Q7 11 0 12 Q-6 13 -5 6Z','#89aaa0','#6e8e82',1)+line('M-2 5l1 -4','#c9d6ba',.9),x,y)
def bolt(x,y,s=1,a=0):
    b=path('M-100 -10 L95 -14 L105 -5 L102 12 L-92 15 L-103 8Z',u('wood'),INK,2.6)+path('M-100 -10 L94 -14 L104 -5 L-96 0Z','#c6a474',INK,1.2)+woodgrain(-86,0,158,8,16)
    for bx in (-61,50):
        b+=path(f'M{bx-12} -28 L{bx+10} -28 L{bx+10} -14 L{bx+13} -10 L{bx+13} 18 L{bx+9} 23 L{bx+9} 34 L{bx-10} 34 L{bx-10} 21 L{bx-14} 17 L{bx-14} -11 L{bx-12} -16Z',u('metal'),INK,2)
        b+=path(f'M{bx-8} -10 L{bx+8} -11 L{bx+9} 13 L{bx-8} 15Z','#647b6c',INK,1)+el(bx,-22,2.5,2.5,'#5d6759')+el(bx,27,2,2,'#646d5c')
    return group(b,x,y,s,a)
def person(x,y,scale=1,robe='indigo',female=True,pose='carry'):
    b=path('M-21 31 L21 29 L28 96 Q0 106 -31 96Z' if female else 'M-23 31L20 29L28 64L24 93L10 96L4 64L-2 90L-11 100L-26 94L-25 65Z',u('indigo') if female else u('shirt'),INK,2)
    b+=path('M-27 91 L-3 91 L-5 106 L-32 108 L-33 103Z',DARK,INK,1.6)+path('M6 91 L26 88 L37 102 L29 106 L9 104Z',DARK,INK,1.6)
    b+=path('M-17 -40 Q-34 -36 -37 -15 L-31 10 L-25 39 Q-2 52 23 39 L26 11 L32 -18 Q30 -32 12 -37Z',u(robe),INK,2)
    b+=path('M-13 -39 L2 -18 L16 -37 L11 -43 L0 -30 L-7 -43Z','#ece6cf',SOFT,1.1)+line('M1 -19 L-5 5 M6 -18q12 4 17 2','#907661',1.6)
    b+=path('M-11 -58 L8 -58 L10 -40 L-2 -34 L-12 -42Z',u('skin'),SOFT,1.1)+path('M-17 -78 Q-14 -95 5 -94 Q22 -90 21 -72 L18 -57 Q13 -45 -1 -45 Q-15 -49 -18 -65Z',u('skin'),INK,1.6)
    if female:
        b+=el(-21,-65,10,8,'#50574c',INK,1.2)+path('M-20 -63 Q-24 -83 -13 -92 Q-2 -103 13 -94 Q27 -84 21 -68 Q17 -67 10 -82 Q2 -72 -12 -72 L-15 -62Z','#48524a',INK,1.8)
        b+=line('M-17 -78 Q-6 -94 6 -91 M-17 -73 Q-3 -77 6 -84','#7c8170',1)
    else:b+=path('M-17 -73 Q-22 -86 -12 -94 Q-2 -99 12 -92 L21 -84 L22 -74 Q16 -79 8 -81 Q-2 -75 -17 -73Z','#50564a',INK,1.5)
    b+=line('M-9 -65q4 -2 7 -1 M8 -66q4 -3 8 -2 M3 -65l2 7 -3 1 M-3 -53q5 1 9 -2',INK,1.1)
    if pose=='carry':
        b+=path('M-33 -13 Q-34 7 -22 17 L4 13 L3 1 L-16 -3 L-20 -17Z',u(robe),INK,1.5)+path('M0 0 Q7 -5 16 -3 Q24 -3 21 2 L16 3 Q22 4 18 8 L4 12Z',u('skin'),SOFT,1)
    else:b+=line('M-29 -13 L-21 22 M19 -12 L22 24',INK,1.4)
    b+=line('M-15 55L-21 86 M2 56L1 91 M13 51L18 84','#687971',1.2)
    return group(b,x,y,scale)
def hand(x,y,s=1,a=0,sleeve=True):
    b=path('M-72 13 Q-58 8 -46 -1 L-27 -24 Q-17 -37 -10 -32 Q-6 -28 -14 -15 L-19 -7 L8 -15 Q20 -18 21 -13 Q22 -9 16 -6 L1 0 L23 -7 Q34 -10 35 -5 Q37 -1 29 2 L8 9 L28 4 Q35 3 36 8 Q36 11 31 14 L13 20 L23 18 Q30 17 29 22 Q27 27 7 32 L-19 37 Q-38 41 -53 50 L-73 51Z',u('skin'),INK,2.1)
    for d in ['M-22 -6 Q-19 4 -15 7','M-28 25 Q-16 16 -8 17','M-43 10 Q-38 19 -41 31','M0 5 L9 2','M4 15 L12 12']:
        b+=line(d,'#ab8268',1.15)
    if sleeve:
        b+=path('M-126 13 L-74 3 L-49 -3 Q-35 16 -47 49 L-68 62 L-135 75Z',u('indigo'),INK,2)+path('M-72 6 L-50 -1 Q-35 16 -45 46 L-65 57 Q-57 28 -72 6Z','#bdc1a8',SOFT,1.3)
    return group(b,x,y,s,a)
def shoe(x,y,s=1,a=0,button=False):
    b=path('M-95 4 Q-82 4 -70 -13 Q-55 -32 -37 -27 Q-28 -27 -17 -16 Q-9 -10 7 -12 Q43 -15 63 -29 Q76 -39 86 -32 Q96 -22 99 4 Q100 17 86 28 Q43 52 -21 49 Q-68 49 -91 32 Q-112 18 -95 4Z',u('rust'),INK,2.8)
    b+=path('M-59 -11 Q-38 -35 -22 -13 Q-7 1 18 -7 Q51 -15 69 -29 Q81 -36 85 -21 Q68 -5 44 4 Q1 26 -36 18 Q-53 16 -59 -11Z','#635d47',INK,1.9)
    b+=path('M-61 -8 Q-50 -21 -41 -21 Q-22 -19 -19 -8 Q-12 -2 5 -3 Q-19 14 -39 9 Q-53 8 -61 -8Z','#b99a71')
    b+=path('M-100 17 Q-79 43 -23 43 Q49 44 96 13 L96 23 Q64 52 -18 56 Q-78 56 -98 33Z','#c2ad83',INK,2.1)
    b+=line('M-94 25 Q-61 50 -13 49 Q52 48 93 22','#edce99',1.5)
    for xx in range(-84,81,10):
        yy=34+13*math.sin(math.pi*(xx+90)/180);b+=line(f'M{xx} {yy}l5 1','#776650',1)
    b+=line('M-72 7 Q-85 14 -87 21 M-68 9 L-77 23 M68 -9q15 3 22 14 M63 -5q7 3 15 11','#9a6e52',1.5)
    if button:
        b+=el(31,-4,15,8,'#d1a354',INK,1.5)+el(31,-4,10,5,'#ddba71','#a48952',1)
        for xx in (27,34):b+=el(xx,-4,1.65,1.1,'#6b6246')
    return group(b,x,y,s,a)
def roof(x,y,w):
    b=path(f'M-4 18 Q{w*.22} 13 {w*.3} -12 Q{w*.53} -4 {w*.71} -15 Q{w*.74} 2 {w+4} 10 L{w+5} 17 Q{w*.45} 37 -5 25Z',u('indigo'),INK,1.5)
    for i in range(19):
        k=i/18;b+=line(f'M{w*(.28+.43*k)} {-10-3*k}Q{w*(.2+.62*k)} 4 {w*k} {22+6*math.sin(k*math.pi)-7*k}','#a4b1a0',.9)
    return group(b,x,y)
def wet_paper():
    b=path('M0 204 Q68 182 156 191 L480 222 L480 320 H0Z','#d1bd95')+woodgrain(0,226,460,71,80)
    b+=shade(266,228,154,23)
    for i in range(5):b+=sheet(267+i*1.6,184-i*4,1.35,-11,wet=i==4)
    b+=hand(145,178,.91,-10)+drops(355,237)+drops(381,215)
    b+=line('M47 220Q77 217 104 201','#7f9b91',4)+line('M38 226L77 213','#98b1a1',2)
    return b
def door_bolt():
    b=path('M44 44 L401 27 L431 267 L74 289Z',u('wood'),INK,2.1)
    for i in range(7):
        xx=49+i*51;b+=line(f'M{xx} {46-i*2} l28 240','#8d795b',1.7)
    b+=woodgrain(70,53,303,180,95,True)+bolt(235,150,1.31,-4)
    b+=sheet(351,233,.60,10,True)+group(path('M-40 3 L40 -7 L56 -4 L42 0 L-40 10Z',u('wood'),INK,1.4)+path('M-40 3 L-54 12 L-40 10Z','#6f6854'),384,255,.74,-29)
    return b
def lost_shoe():
    b=path('M0 238 L480 194 V320H0Z','#d3c49d')+woodgrain(18,246,425,62,60)+shade(248,236,143,19)
    b+=sheet(280,245,.72,8)+shoe(233,183,1.44,-12,True)
    b+=path('M62 272 Q143 265 190 281 Q155 277 163 288','none','#7e7d65',1.8)+path('M363 211 L416 158 L423 161 L369 218 L359 222Z','#aa8862',INK,1.4)
    return b
def alley():
    b=path('M25 89Q98 39 158 83 Q215 30 289 81 Q352 48 441 84 L453 215 H25Z','#bec4a9')
    b+=path('M46 157 L173 128 L219 171 L359 138 L449 165 L443 303 H27Z','#cec4a1')
    for x,y,w,h in [(26,131,142,57),(300,129,128,52),(94,106,102,48),(263,92,85,52),(190,104,62,32)]:
        b+=rect(x,y,w,h,'#d6c9a8',0,SOFT,1.2)+roof(x-8,y-13,w+16)
        b+=rect(x+w*.23,y+16,w*.21,h-16,'#98977c')+rect(x+w*.55,y+11,w*.23,19,'#a1ac90',0,SOFT,1)
        for t in range(3):b+=line(f'M{x+w*.55+t*8} {y+12}v17','#697e6b',1)
    b+=path('M0 259 L171 197 L215 201 L83 292Z','#b6ad90')+line('M32 266 L182 202 M420 233l-65 -30','#9a9378',1.4)
    b+=person(300,201,.39,'shirt',False)+person(326,198,.35,'indigo',True)+person(351,201,.33,'shirt',True)
    b+=person(127,215,.48,'indigo',False)+person(90,226,.51,'shirt',True)
    for x,y in [(130,156),(300,151),(357,156)]:b+=line(f'M{x} {y}q-9 -7 -15 -6 m11 0 q-8 -10 -7 -13','#8e9578',1.8)
    return b
def loader():
    b=path('M14 199 Q132 180 226 205 Q333 174 470 192 L480 278 Q265 293 9 269Z','#d7c7a4')
    b+=rect(305,43,76,152,u('wood'),1,SOFT,1.4)+woodgrain(309,55,59,91,17,True)+rect(383,43,23,180,'#a68c6a',0,INK,1.6)+path('M287 222 L413 203 L440 217 L318 241Z',u('wood'),SOFT,1.3)
    b+=shade(223,270,150,12)
    b+=person(301,174,.78,'rust',True)+sheet(290,165,.42,-13,wet=True)+hand(281,170,.32,-7)
    # Korean jige: paired long wooden rails and a crossing brace.
    b+=person(147,180,.83,'indigo',False,pose='stand')
    b+=path('M83 241 L115 77 L120 69 L121 84 L91 242Z',u('wood'),INK,1.6)+path('M111 248 L150 68 L155 60 L155 76 L118 249Z',u('wood'),INK,1.7)
    for x,y in [(107,135),(99,172)]:b+=line(f'M{x} {y} l33 4',SOFT,5)
    b+=path('M83 166 Q93 137 118 126 L132 127 L135 135 Q122 159 106 168Z','#c1ae82',SOFT,1.5)
    b+=line('M92 221 L100 267 M113 218 L101 265','#8b7655',3.2)+line('M100 267l-10 5',INK,1.4)
    return b
def sawdust():
    b=path('M51 31 L405 40 L446 165 L79 147Z','#bbab81')+woodgrain(69,49,313,74,33)+bolt(213,76,.62,4)
    b+=path('M29 161L409 132 L473 279 L60 290Z','#c1ac86')+sheet(252,209,1.45,-4,wet=True)
    for i in range(90):
        ang=rng.random()*6.28; rr=rng.uniform(2,75);x=246+math.cos(ang)*rr;y=183+math.sin(ang)*rr*.43
        b+=path(f'M{x:.0f} {y:.0f} q2 -2 4 0 l-1 2z',rng.choice(['#b3834e','#aa794b','#c59d66']))
    for x,y in [(195,111),(227,124),(217,143),(209,152),(240,151)]:b+=line(f'M{x} {y}l2 4','#a67948',1.7)
    return b
def laundry():
    b=path('M28 203 Q132 161 217 188 Q317 142 463 176 L456 279Q265 283 21 276Z','#c7c5a0')
    b+=roof(267,131,163)+rect(287,153,116,59,'#dacbad')+rect(312,171,26,40,'#9c9c7f')+path('M48 135 Q78 92 116 128 Q114 153 77 162Z','#a5ae8c')
    for x,y in [(77,55),(398,68)]:b+=path(f'M{x} {y}l9 -2 2 208 -9 2Z',u('wood'),INK,1.7)+woodgrain(x+3,y+12,3,131,8,True)
    b+=line('M83 79 Q217 129 400 84',INK,2.5)+line('M85 114 Q222 169 401 118','#827455',2.2)
    for x,y,a in [(135,96,-10),(271,107,8),(174,136,-7),(337,135,12)]:
        b+=group(path('M-3 -9L3 -10 L4 10 L0 6 L-4 10Z',u('wood'),SOFT,1.2)+line('M-3 -2L3 -2','#9d7c50',1.2),x,y,1,a)
    b+=path('M144 263 Q173 240 208 246 L219 263L210 273L150 278Z','#ae9771',SOFT,1.5)
    for x in range(154,209,7):b+=line(f'M{x} 252l-2 18','#d1ba91',1)
    return b
def peddler():
    b=path('M33 207 Q140 169 223 198 L439 191 L459 270 L40 280Z','#d4c59f')+person(353,151,.73,'shirt',True)
    b+=path('M68 194 L320 173 L395 200 L149 243Z',u('wood'),INK,2.2)+path('M149 243L394 201L393 214L148 256Z','#a08d68',INK,1.8)+line('M167 253l-5 29 M354 223l7 37',SOFT,5)
    b+=el(246,200,77,17,'#b89166',INK,1.8)
    for j in range(2):
        for i in range(5):
            x=210+i*16+j*5;y=187+8*j;b+=path(f'M{x} {y}q-8 5 -4 10 q8 5 15 1 q4 -6 -1 -10q-3 -3 -10 -1Z',u('paper'),SOFT,1.1)
    # A suspended beam balance with a rice pan and a hanging counterweight.
    b+=line('M72 87L253 53',INK,4)+line('M154 73L160 49Q166 39 171 46L166 68',SOFT,2.1)
    b+=line('M89 86L58 153 M89 86L117 154 M89 86L88 156',SOFT,1.45)
    b+=path('M50 151Q85 166 125 149Q115 177 83 175Q60 172 50 151Z',u('metal'),INK,2.1)
    b+=line('M223 59l4 35',SOFT,2.2)+path('M218 88q8 -10 15 -2L240 104Q226 111 215 105Z',u('metal'),INK,1.9)
    b+=path('M0 16 Q49 17 92 26 L130 29 Q138 35 129 48 L76 48 L0 64Z',u('indigo'),INK,1.5)+line('M9 24 Q76 27 108 37 M15 55L80 44','#92a79a',1.6)+hand(158,43,.50,-3)
    return b
def marked():
    b=shade(248,244,157,22)+sheet(231,164,1.65,-9,True)
    b+=line('M203 93 C189 109 181 118 174 134 L177 166 Q176 184 166 189 M185 130 Q211 127 225 126 M181 163l35 -6',RUST,3.1)
    b+=path('M298 231 Q303 221 309 224 Q314 228 308 234Q302 238 298 231Z','#f5e6be',SOFT,1.1)
    b+=path('M324 258L398 162L405 160L403 168L331 263Z',u('rust'),INK,1.6)+path('M324 258l7 5 -17 11Z',u('wood'),INK,1.2)+line('M314 274l5 -7','#925c4e',2)
    return b
def typeplate():
    b=shade(242,229,154,26)
    b+=path('M65 153L308 86L423 144L174 232Z',u('wood'),INK,2.5)+path('M174 232L423 144L423 158L175 249Z','#8d785a',INK,2)+path('M65 153L174 232L175 249L65 167Z','#aa8d69',INK,1.75)
    b+=path('M87 151L307 98L400 145L176 219Z','#878878',INK,2)
    for row in range(2):
        for i in range(7 if row==0 else 4):
            x=111+i*26+row*39;y=150-i*6.9+row*23
            b+=path(f'M{x},{y}l22 -5 15 8 -23 7Z','#b1bcaa',INK,1.2)+path(f'M{x+14},{y+10}l23 -7v11l-22 6Z','#607769',INK,1.2)+path(f'M{x},{y}l14 10 1 10 -15 -9Z','#7f9280',INK,1.2)
            b+=line(f'M{x+8},{y+1}l7 -2 4 3m-4 -3l-2 4m4 -1l5 -1','#506458',1.2)
    b+=group(path('M-12 -12L8 -17L21 -10L2 -4Z','#b4bda7',INK,1.2)+path('M-12 -12L2 -4L2 17L-12 9Z',u('metal'),INK,1.4)+path('M2 -4L21 -10L19 10L2 17Z','#687f72',INK,1.2),341,228,1.3)
    return b
def quantity():
    b=line('M24 80 Q198 92 453 48',SOFT,2.4)
    for x,y,a in [(103,86,8),(186,87,-3),(276,78,-13),(354,65,-11)]:
        b+=group(path('M-23 0 Q-8 1 20 -1L22 49Q9 53 -1 48L-25 49Z','#ddd8b7',SOFT,1.3)+line('M-14 5q11 11 19 4','#a5b29e',1.2)+rect(-8,-4,4,10,'#bc9f74'),x,y,1,a)
    b+=shade(250,248,151,22)
    for i in range(10):b+=path(f'M85 {211-i*3} L279 {161-i*3} L360 {210-i*3} L157 {272-i*3}Z',u('paper'),SOFT,1.05)
    b+=sheet(340,227,.64,19,True)
    return b
def needlecase():
    b=shade(239,242,159,22)+shoe(343,169,.70,-12)
    b+=path('M56 174Q96 110 191 96Q237 97 282 162L275 205Q199 246 110 232Q71 221 56 174Z',u('indigo'),INK,2.5)
    b+=path('M63 169Q108 124 189 114Q225 112 270 160L266 177Q186 209 106 202Z','#b4baa0',INK,1.5)
    for i in range(65):
        x=rng.uniform(82,263);y=rng.uniform(157,179)
        b+=line(f'M{x:.1f} {y:.1f}l3 1','#6c8d7a',.7)
    b+=path('M103 193Q163 185 240 152L259 177Q204 202 140 213Z','#a77060',INK,1.4)
    for x,y,a in [(121,189,-14),(145,184,-8),(178,175,8),(199,170,14)]:
        b+=group(line('M0 0L-2 -52','#657269',2.2)+el(-2,-53,2.1,3.2,'none','#607067',1),x,y,.85,a)
    b+=line('M221 202Q249 224 213 242Q188 255 182 240Q180 228 209 234Q230 240 267 222L332 190',RUST,2.2)
    b+=path('M313 175q17 -3 29 -12l11 6 -27 15Z','#c9b28b',INK,1)
    for i in range(5):b+=line(f'M{320+i*5} {177-i*2}l2 3',SOFT,1)
    return b
ART={
    'march-door--paper':(wet_paper,'파란 소매의 손이 물든 종이 묶음을 밀어 넣는 모습'),
    'march-door--bolt':(door_bolt,'나무 문짝에 끼워진 빗장과 귀퉁이의 수리 쪽지'),
    'march-door--shoe':(lost_shoe,'누런 단추가 들어 있는 작은 신발 한 짝과 연필'),
    'march-door--sound':(alley,'앞길과 뒷길로 갈라진 기와집 골목의 사람들'),
    'march-name--mark':(marked,'붉은 교정 표시와 작은 밥풀이 남은 종이'),
    'march-name--type':(typeplate,'금속 활자가 두 줄로 들어간 나무 활자판'),
    'march-name--quantity':(quantity,'책상 위에 포갠 종이와 줄에 널어 말리는 종이'),
    'march-name--needle':(needlecase,'바늘집의 바늘과 천 조각을 덧댄 아이 신발'),
    'march-door--loader':(loader,'문간의 종이 장수와 나무 지게를 세운 짐꾼'),
    'march-door--dust':(sawdust,'젖은 종이에 내려앉은 황토색 나뭇가루'),
    'march-door--wash':(laundry,'볕 드는 뒤뜰에 나란히 걸린 빈 빨랫줄과 집게'),
    'march-door--peddler':(peddler,'떡이 놓인 좌판에서 손으로 들어 올린 저울')}
def make(name,draw):
    rng.seed(121+sum(map(ord,name)));body=decor()+draw()
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><defs>{defs}</defs>{body}</svg>'
    with tempfile.TemporaryDirectory() as d:
        d=Path(d);(d/'illustration.svg').write_text(svg)
        subprocess.run(['inkscape',str(d/'illustration.svg'),'--export-width=720','--export-filename='+str(d/'plate.png')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        im=Image.open(d/'plate.png').convert('RGB').resize((480,320),Image.Resampling.LANCZOS)
    im=ImageEnhance.Color(im).enhance(1.20); im=ImageEnhance.Contrast(im).enhance(1.035)
    p=np.asarray(im).astype(float);y,x=np.mgrid[:320,:480];noise=np.random.default_rng(1219+ord(name[-1])).normal(0,1.8,(320,480))
    pigment=np.clip((218-p.mean(2))/90,0,1)
    grain=np.asarray(Image.fromarray(noise[::8,::8].astype('float32')).resize((480,320),Image.Resampling.BICUBIC))
    hatch=np.where((x+2*y)%7==0,-4.6,0)*pigment
    p+=(noise+grain*(.35+1.85*pigment)+hatch)[:,:,None]
    Image.fromarray(np.clip(p,0,255).astype('uint8')).save(DEST/(name+'.webp'),quality=91,method=6)
if __name__=='__main__':
    for key,(fn,_) in ART.items():make(key,fn)
    other=HERE/'cards-1929.py'
    if other.is_file():
        subprocess.run([sys.executable,str(other),str(DEST)],check=True)
