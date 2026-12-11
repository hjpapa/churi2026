"""Generate the chapter 3 and 4 watercolor evidence vignettes.

Run with Python, Pillow, NumPy and Inkscape. Pass --output to override dist/assets/cards.
"""
import argparse
import math
import random
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
W, H = 480, 320
INK = '#493e38'
BROWN = '#956b52'
WOOD = '#aa7854'
GOLD = '#d4a951'
RED = '#b36150'
TEAL = '#749799'
SEA = '#456b73'
IVORY = '#f2e4bd'
PAPER = '#e6d6ab'
SKIN = '#dfaa85'
SHADE = '#b7876f'
HAIR = '#484842'


def path(d, fill='none', stroke=INK, sw=2.4):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'


def ellipse(x, y, rx, ry, fill, stroke='none', sw=1.7):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def rect(x, y, w, h, fill, stroke=INK, sw=2, r=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def group(g, x=0, y=0, scale=1, angle=0):
    return f'<g transform="translate({x} {y}) rotate({angle}) scale({scale})">{g}</g>'


def muted(g, opacity):
    return f'<g opacity="{opacity}">{g}</g>'


def lines(ds, col=INK, sw=1.55):
    return ''.join(path(d, 'none', col, sw) for d in ds)


def motif(x, y, radius=3, color='#efe2bb'):
    return ellipse(x, y, radius, radius*.82, color)


def wall(wallcolor, ground, horizon, version=0):
    s = rect(0, 0, 480, 320, wallcolor, 'none')
    s += path(f'M0 {horizon+4} Q188 {horizon-7} 480 {horizon} V320 H0Z',ground,'none')
    rng = random.Random(371+version)
    for i in range(48):
        x,y=rng.randint(-15,470),rng.randint(2,horizon-5)
        s+=muted(path(f'M{x} {y} q{rng.randint(6,23)} -3 {rng.randint(20,54)} 0','none','#958f79',rng.uniform(.5,1.3)),.34)
    for i in range(14):
        x,y=rng.randint(-50,410),rng.randint(horizon+4,315)
        s+=muted(path(f'M{x} {y} q30 -3 73 0','none','#725a48',.85),.39)
    return s


def window(w=140,h=104):
    s=rect(0,0,w,h,'#c8bea0',BROWN,3)+rect(6,6,w-12,h-12,'#9bafb0',BROWN,1.2)
    s+=path(f'M8 {h*.64} Q{w*.22} {h*.44} {w*.4} {h*.61} T{w-8} {h*.50} V{h-7} H8Z','#92a398','none')
    for t in [.25,.5,.75]:s+=rect(w*t-1.6,6,3.2,h-12,'#ba9d78',BROWN,.85)
    for t in [.37,.73]:s+=rect(6,h*t-1.6,w-12,3.2,'#c4ad86',BROWN,.75)
    return s+rect(-5,h-1,w+10,6,'#b89a73',BROWN,1.3)


def street():
    s=wall('#dcd2ae','#d4b88c',195,9)
    s+=ellipse(354,43,30,30,'#e6be75')
    s+=path('M0 103 Q65 51 117 88 T232 78 Q274 51 320 80 T480 65 V165 H0Z','#a6b4a6','none')
    for x,y,sc in [(-44,103,1.2),(56,128,.77),(147,116,1.04),(248,123,.83),(337,104,1.13),(425,119,.91)]:
        house=rect(4,6,95,64,'#d6c4a1','#777a67',1.25)
        house+=path('M-10 13 Q11 10 26 -7 L64 -8 Q82 5 110 8 L108 13 Q65 17 3 19Z','#768383','#667873',1.5)
        house+=rect(32,30,20,40,'#adac94','#757f73',1.1)+rect(71,29,15,19,'#a8b2a6','#757f73',1.1)
        for z in [33,38,44]:house+=path(f'M72 {z}h12','none','#78867d',.8)
        s+=group(house,x,y,sc)
    for x in [15,106,205,279,413]:
        s+=path(f'M{x} 198 q7 -7 16 0m-9 -2 l-2 -6','none','#9a956f',1.4)
    return s


def sunray(x,y,s=1):
    b=path('M-78 -118 L-23 -114 L105 113 L60 126Z','#f4cd70','none')
    b+=path('M-91 -112 L-82 -115 L59 127 L48 129Z','#f8e4a1','none')
    return muted(group(b,x,y,s),.48)


def bench():
    o=path('M-10 151 L490 137 L490 320 H-10Z','#b38c65','#786b55',2)
    o+=path('M-2 265 L485 246 M87 148 L79 260 M375 144 L368 252','none','#917052',1.4)
    for x,y in [(12,186),(116,276),(287,204),(372,164),(180,221),(14,295),(350,286)]:
        o+=path(f'M{x} {y} q15 -5 35 -2 t53 -2 m-56 6q8 -3 21 -2','none','#987759',1.15)
    return o


def paper(w=100,h=75,color=IVORY,marks=True,fold=False):
    s=path(f'M0 2 Q{w*.23} -2 {w*.51} 2 T{w} 1 L{w-1} {h} Q{w*.54} {h-2} 3 {h+2}Z',color,INK,1.7)
    if marks:
        for j in range(5):
            n=4+(j%2)
            for i in range(n):
                dx=10+i*(w-25)/n;dy=12+j*(h-16)/5
                if dx>w-14:continue
                s+=path(f'M{dx:.1f} {dy:.1f} q3 -2 5 .3 l-2 2.4 m4 -2.8 l4 .2','none','#8f8972',1.15)
    if fold:s+=path(f'M{w-16} 1 l15 14 -4 -14Z','#cfbd96',BROWN,1)
    return s


def notebook():
    s=path('M-91 -42 Q-44 -55 0 -32 Q40 -57 93 -46 L92 46 Q40 38 0 54 Q-45 37 -92 48Z','#788f8d',INK,2.2)
    s+=path('M-88 -45 Q-48 -54 0 -36 Q46 -57 88 -47 L87 39 Q44 33 0 48 Q-37 31 -89 41Z',IVORY,INK,1.7)
    s+=path('M0 -35 Q-3 0 0 48 M-83 35Q-41 29 -6 42 M6 41Q43 30 80 34','none','#aa987d',1.4)
    return s


def pencil(length=115):
    s=path(f'M0 -3.5 L{length-11} -3.5 L{length} 0 L{length-11} 3.5 H0Z','#a5774b',INK,1.5)
    s+=path(f'M5 -1.3 H{length-12} M{length-11} -3.4 l2.8 3.3 -2.8 3.3','none','#e2c18b',1.05)
    return s+path(f'M{length-3.6} -1.2 l3.5 1.2 -3.7 1.2Z',INK,'none')


def slab(w=110,h=58):
    s=path(f'M0 1 L{w-8} -6 L{w+10} {h-5} L9 {h+4}Z','#92745d',INK,2)
    s+=path(f'M5 3 L{w-11} -2 L{w+5} {h-7} L12 {h}Z','#c2a379',INK,1.2)
    for j in range(4):
        for i in range(7):
            x=10+i*(w-17)/7+j*2.7;y=6+j*(h-10)/4-i*.7
            s+=path(f'M{x} {y} l11 -.6 2 8 -10.5 1.1Z','#79786e','#655e54',.85)
            if (i+j)%4!=1:s+=path(f'M{x+2} {y+2}l5 -.4m-3 0 .7 4.2 m2 -3 l2 2.7','none','#c1baa1',.75)
    return s


def sheet_stack():
    s=''
    for i in range(6):
        col=['#bca270','#d3ba8d','#e6d2aa','#e1c69b','#f0e0b7','#d6bd92'][i]
        s+=group(paper(155,94,col,i==5,i==5),-76+(i%3)*2,19-i*4,1,[-5,-8,-4,-5,-7,-5][i])
    return s


def open_hand(older=False):
    # Palm faces the reader, with separate tapered fingers, palm creases and a cuff.
    q=path('M-27 53 Q-42 39 -42 20 Q-53 10 -61 -2 Q-70 -14 -62 -18 Q-55 -21 -43 -9 L-37 -3 L-42 -43 Q-43 -52 -37 -54 Q-31 -55 -28 -45 L-20 -15 L-24 -65 Q-23 -74 -17 -74 Q-11 -75 -9 -65 L-4 -20 L-3 -72 Q-2 -82 5 -82 Q12 -81 12 -71 L13 -21 L19 -60 Q21 -71 27 -69 Q34 -67 32 -55 L28 -4 Q31 25 19 43 L18 57Z',SKIN,INK,2.35)
    q+=lines(['M-34 6 Q-17 4 -9 21 Q-7 28 -10 41','M-23 -2 Q0 7 20 -5','M-25 31 Q-6 36 9 29','M-35 -30 l8 -2 M-19 -42 l8 -1 M-1 -45 l10 .5 M20 -38 l8 1'],'#ac7a65',1.45)
    if older:q+=lines(['M-40 0 l5 5 M-34 2l5 7 M-19 5l4 7 M-5 8l4 6 M2 5l6 1 M-20 40 q9 1 15 -3','M-35 -19 l7 -2 M-19 -30 l7 -2 M0 -29 l9 0 M18 -24 l8 1 M2 23q7 -4 13 -6'],'#9f7863',1.05)
    q+=path('M-32 49 Q-9 53 19 48 L25 66 L-38 69Z',IVORY,INK,1.7)
    q+=path('M-38 62 Q-12 68 23 58 L48 121 L-60 121Z',SEA if older else TEAL,INK,2)
    q+=lines(['M-29 69 l-10 34 M19 64l10 19 M-33 73q18 4 37 0'],'#aec0ab',1.6)
    return q


def hand_rest():
    s=path('M-76 0 L-45 -15 Q-19 -30 2 -26 L40 -23 Q54 -20 49 -15 Q46 -12 23 -13 L11 -14 L46 -9 Q57 -7 54 -2 Q50 2 38 -1 L7 -5 L38 2 Q49 5 44 10 Q40 14 29 10 L1 5 Q12 10 26 13 Q33 17 26 20 Q19 23 3 17 L-20 12 Q-36 18 -51 17 L-70 25Z',SKIN,INK,2)
    s+=lines(['M-38 -9 Q-22 -13 -13 -14','M-1 -22l16 3 M-1 -11l12 2 M-3 0l11 1','M-26 9q12 -1 17 -5'],'#a77761',1.25)
    return s+path('M-86 -7 l34 -9 10 34 -31 15Z',TEAL,INK,2)+path('M-54 -15 l8 -3 11 32 -9 4Z',IVORY,INK,1.4)


def figure(older=False,coat=TEAL,turn=1,pose='calm'):
    # Figure seated or standing behind a sill. A mitred collar, hair whorl and creased
    # sleeves keep small period silhouettes readable at card size.
    g = path('M-18 72 Q4 67 32 72 Q44 94 50 139 Q16 151 -31 140 Q-26 97 -18 72Z','#716e70' if older else '#797e7a',INK,2)
    g += lines(['M-13 79q-4 36 -11 53 M-7 84q0 28 -2 52 M24 82q0 24 12 49 M20 98l6 35'],'#a09a83',1.3)
    g += path('M-25 139q6 -3 16 1l4 7q-8 4 -25 1Z M20 141q9 -5 15 -3l11 6q-8 6 -26 5Z','#586160',INK,1.4)
    if older:g+=ellipse(26,-49,15,17,'#797972',INK,2)
    else:g+=path('M14 -34 Q42 -36 30 -3 L19 22 L8 17 Q23 -2 11 -21Z',HAIR,INK,1.7)
    g+=path('M-20 -14 Q-50 -8 -57 18 L-61 58 Q-42 77 -26 70 L-21 50 L-22 92 H46 L39 47 Q52 68 65 59 L62 27 Q55 0 24 -9Z',coat,INK,2.3)
    g+=path('M-14 -14 L2 -1 18 -16 L30 -6 L4 18 L-24 -6Z',IVORY,INK,1.55)
    g+=path('M6 17 q10 2 15 12 l-8 4 -11 -14 m-1 -2q-8 -1 -14 6 l-2 -5 12 -5Z',RED,INK,.9)
    for fx,fy in [(-43,10),(-39,13),(-41,20),(38,11),(40,19),(24,64),(19,70),(-11,65),(-9,72),(-46,33)]:
        g+=path(f'M{fx} {fy} l2 4 m2 -5 2 4','none','#587670',.7)
    g+=lines(['M-49 13 q1 18 9 25 M-46 41q9 -3 20 -4','M40 5 q-5 19 -1 34 M15 44q-5 18 -4 39','M-20 76 l-8 12 M42 75l4 11'],'#53675f',1.5)
    g+=path('M-17 -27 L-15 -13 Q-1 0 15 -14 L15 -33Z',SKIN,INK,1.65)
    g+=path('M-29 -57 Q-29 -85 -4 -88 Q28 -91 34 -58 Q34 -42 25 -26 Q17 -12 6 -13 Q-12 -12 -21 -25 Q-34 -30 -33 -43 Q-40 -55 -30 -57Z',SKIN,INK,1.95)
    g+=path('M-31 -43 Q-39 -63 -31 -79 Q-20 -99 7 -96 Q33 -96 38 -70 Q40 -54 33 -42 Q31 -56 22 -64 Q3 -63 -2 -76 Q-9 -63 -26 -56Z','#777b72' if older else HAIR,INK,1.95)
    g+=lines(['M-25 -72q7 -12 21 -14 M-18 -72q7 -10 15 -13 M2 -87q14 3 19 13 M15 -91q12 6 16 19'],'#a7a292' if older else '#787c6a',1.2)
    g+=lines(['M-21 -49q5 -3 10 -1 M5 -52q5 -3 12 -2','M-19 -44q4 -1 7 -1 M8 -46q5 -1 8 0','M-4 -44 l-4 10 5 1 M-8 -25q8 4 14 -2'],INK,1.55)
    g+=ellipse(-15,-44,1.4,2,INK)+ellipse(11,-46.5,1.4,2,INK)
    if older:g+=lines(['M-24 -42l5 2 M14 -41l6 -1 M-15 -37l4 2 M10 -32q4 2 4 5 M-13 -55l6 -1 M-3 -61q6 -2 12 -1'],'#98785f',.95)
    if pose=='raise':
        g+=path('M-53 31 Q-71 10 -73 -15 L-86 -11 Q-86 23 -63 51 Q-55 60 -46 51Z',coat,INK,2)
        g+=ellipse(-78,-18,8.1,10,SKIN,INK,1.3)
    elif pose=='join':
        g+=path('M-48 29 Q-29 40 -10 48L-13 60 Q-41 54 -54 47Z',coat,INK,1.7)+ellipse(-7,53,8,5,SKIN,INK,1.2)
        g+=path('M42 25 Q55 18 62 22 L78 38 L75 47 Q60 43 53 40 Q41 46 37 38Z',coat,INK,1.7)
        g+=path('M75 38q10 -3 15 0l9 6q2 5 -4 6l-14 -3 -7 -1Z',SKIN,INK,1.4)
    elif pose=='write':
        g+=path('M-51 35 Q-28 43 -9 51 L-11 63 Q-41 60 -57 51Z',coat,INK,2)+ellipse(-4,55,10,5,SKIN,INK,1.3)
    else:
        g+=path('M-52 39 Q-30 42 -13 50 L-16 60 Q-39 57 -55 52Z',coat,INK,1.5)+ellipse(-8,55,10,6,SKIN,INK,1.2)
    return f'<g transform="scale({turn} 1)">{g}</g>'


def chair():
    s=path('M-34 -56 L-30 4 M28 -55 L32 7','none',INK,8)
    s+=path('M-34 -56 L-30 4 M28 -55 L32 7','none',WOOD,4.5)
    s+=path('M-37 -63 Q-2 -70 32 -61 L32 -43 Q0 -39 -37 -45Z',WOOD,INK,2.4)
    s+=path('M-35 -23 L28 -24 L30 -17 L-33 -16Z','#bc956b',INK,1.7)
    s+=path('M-42 4 L20 -1 L42 9 L-18 18 L-43 12Z','#bd936d',INK,2)
    for a,b,c,d in [(-37,12,-40,59),(-17,17,-14,66),(36,11,33,46),(20,4,18,39)]:
        s+=path(f'M{a} {b}L{c} {d}','none',INK,6)+path(f'M{a} {b}L{c} {d}','none',WOOD,3.3)
    s+=path('M-37 40l22 7 47 -12 M-30 -55 Q-9 -59 16 -56','none',BROWN,1.4)
    return s


def door():
    s=rect(0,0,138,170,'#b9a480',BROWN,3)+rect(8,7,120,154,'#b4b9a0',BROWN,2)
    s+=path('M11 93 Q34 72 53 79 T129 52 V159 H9Z','#b4ab89','none')
    s+=path('M15 101 L57 71 L86 79 L117 57 L130 63 V71 L112 65 L86 88 L58 80 L18 108Z','#83918a','none')
    s+=path('M-17 164 L143 157 L151 170 L0 183Z','#b79874',INK,1.7)
    s+=path('M7 7 L48 17 L49 155 L7 164Z','#c7a982',BROWN,2)
    for j in range(3):s+=path(f'M{16+10*j} 13 l0 144','none','#a88c69',1)
    return s


def bowl(color,water=False):
    s=path('M-56 0 Q-54 34 -28 41 Q-11 49 17 45 Q48 39 55 0Z',color,INK,2.4)
    s+=ellipse(0,0,56,15,'#dfd9bc',INK,2)+ellipse(0,-.7,47,10,'#a5c3ba' if water else '#b79a72','#8f9d8f',1)
    s+=lines(['M-41 14q8 16 24 20','M-37 19q8 12 18 14','M-21 43q19 4 38 -1'],'#9f9077',1.3)
    return s


def cup():
    return path('M-22 0 Q-20 26 -5 30 Q7 33 18 21 L24 -1Z','#c3c5ad',INK,1.9)+ellipse(1,-1,23,7,IVORY,INK,1.4)+ellipse(1,-1,17,3.8,'#ac9667')+path('M-11 28 q6 6 16 2','none',BROWN,1.2)


def stove():
    b=path('M-30 39 L-38 73 M28 40 l9 31','none',INK,6)
    b+=path('M-35 -18 L36 -18 L40 30 Q34 52 -30 49 Q-39 43 -40 32Z','#667370',INK,2.5)
    b+=path('M-17 -18 L-14 -76 L19 -76 L18 -14Z','#6c7979',INK,2)
    b+=path('M-15 -50 L18 -50 M-14 -70h32','none','#c0b99c',1.6)
    b+=ellipse(0,-17,40,11,'#8b9586',INK,2)+ellipse(0,33,26,9,'#a97858',INK,1.2)
    b+=rect(-16,2,34,22,'#66584a',INK,1.5,3)
    for k in range(4):b+=path(f'M{-11+6*k} 18 q-4 -5 3 -12','none','#e7a660',2.4)
    return b


def bookcase(x,y,s=1):
    b=rect(0,0,127,87,'#aa906f','#7f715e',2)
    for r in range(2):
        for c in range(7):
            b+=rect(7+c*16,8+r*36,12,28,['#86968b','#9e8f78','#b5aa8e'][int((c+r)%3)],'#81745e',.8)
    b+=rect(-3,39,133,5,'#b39976','#7f715e',1)
    return group(b,x,y,s)


def background(style, n=0):
    if style=='out':return street()
    palettes={'room':('#d5c9a5','#bfa783'),'blue':('#c1c6b1','#bda682'),'rose':('#d6b8a2','#bd9c7e'),'gold':('#dbc79c','#b39b79')}
    a,b=palettes[style]
    return wall(a,b,134+n%3*13,n)


def knit(sleeve):
    return path('M-48 -4 q5 14 0 30 m8 -31q4 13 1 25 m6 -27q2 9 2 15','none',sleeve,1.05)


def binding():
    b=path('M16 17 C-3 6 4 -1 13 5 C24 13 9 28 1 15 C-1 7 8 8 17 17 C29 -3 44 -5 45 1 C45 11 25 19 16 17 C23 27 45 32 70 22','none',RED,3)
    return b+path('M9 6 Q0 12 8 17 M31 4q8 -5 11 -3','none','#dd9b74',.9)

def cabinet():
    b=path('M0 8 L163 0 L163 104 L1 116Z','#ad825e',INK,2.3)
    b+=path('M163 0 L179 10 L179 113 L163 104Z','#947251',INK,1.85)
    for i,(x,y,w,h) in enumerate([(8,16,146,38),(9,62,67,41),(83,57,71,41)]):
        b+=path(f'M{x} {y} l{w} -6 v{h} l-{w} 6Z','#c09970',INK,1.7)
        cx=x+w*.53;cy=y+h*.44
        b+=ellipse(cx-11,cy,3.6,4.4,GOLD,INK,1)+ellipse(cx+11,cy-1,3.6,4.4,GOLD,INK,1)
        b+=path(f'M{cx-11} {cy} q1 17 22 -1','none',INK,5)+path(f'M{cx-11} {cy}q1 15 22 -1','none',GOLD,2.5)
    return b


def first(group_id, card):
    if card=='shape':
        s=background('gold',12)+group(window(),318,14,.92)+bench()
        s+=group(slab(),22,187,.86,-8)+sunray(237,116,1.4)
        s+=ellipse(235,262,80,8,'#ab8c65')+group(open_hand(True),248,162,1.53,-8)
        s+=group(notebook(),413,259,.54,6)
    elif card=='where':
        s=background('blue',4)+group(window(),0,1,1.15)+bookcase(339,29,.91)+bench()
        s+=group(slab(),70,154,2.20,-4)
        s+=path('M141 146 L192 137 L240 192 L183 198Z','#f4d17d','#cfb16e',1)
        for x,y in [(151,155),(167,159),(174,175),(187,180),(167,165),(196,170)]:s+=path(f'M{x} {y}l8 -1 2 6 -7 .4Z','#c9ac73','#c1a368',.7)
        s+=group(pencil(72),319,235,1.14,-13)
    elif card=='weather':
        s=background('blue',17)+group(window(),296,-31,1.64)+bench()
        d=rect(0,0,118,135,IVORY,INK,2.4)+rect(0,0,118,22,RED,INK,1.5)
        for c in range(1,7):d+=path(f'M{10+14*c} 32 v85','none','#c6b293',.85)
        for r in range(6):d+=path(f'M10 {34+16*r} h97','none','#c6b293',.85)
        for c,r in [(1,0),(3,1),(2,2),(5,2),(2,3),(0,4),(4,4),(6,3)]:
            d+=path(f'M{15+14*c} {41+16*r}l3 -1 .5 5','none','#8c8069',1.7)
        d+=path('M60 80q8 -7 13 0 q-2 9 -14 5Z','none',RED,2)
        s+=group(d,55,30,1.08,-7)+group(bowl('#97a8a4',True),300,211,1.53)
        s+=lines(['M255 205 l20 -1 17 5 17 -6','M283 211l6 4 8 -1','M309 200l9 4 11 -3'],'#f0ead3',1.9)
    elif card=='drawer':
        s=background('rose',5)+bookcase(319,18,1.12)+bench()
        s+=group(cabinet(),69,108,1.68,-3)+group(slab(),64,248,.68,-6)
        s+=group(paper(76,49,IVORY,True,True),360,255,.94,8)
    elif card=='palm':
        s=background('blue',7)+bookcase(360,15,.76)+bench()+group(slab(),145,152,1.74,-6)
        s+=path('M212 151l42 -3 27 38 -48 5Z','#f3ce79','#d2ac62',.9)
        s+=group(open_hand(False),190,192,1.06,-43)
        for x,y in [(150,146),(141,151),(160,152),(121,177),(208,116),(224,109),(260,131)]:s+=motif(x,y,2.2)
    elif card=='slide':
        s=background('gold',8)+group(window(),10,8,1.10)+sunray(241,105,1.65)
        s+=group(cabinet(),126,137,1.27,-2)
        s+=path('M217 266l59 -4 29 21 -64 5Z','#f1d28a','none')
        s+=group(hand_rest(),425,179,.98,173)
    elif card=='clock':
        s=background('gold',3)+bookcase(345,70,1.11)+bench()
        q=path('M-50 -67 Q-60 -101 -19 -105 L-6 -117 Q2 -122 9 -109 Q58 -105 53 -64 L50 84 L33 98 L-33 98 L-49 83Z','#986c51',INK,2.4)
        q+=path('M-44 -58 Q-51 -95 -13 -95 L-3 -102 L7 -96 Q47 -98 46 -58Z','#c19869',INK,1.3)
        q+=ellipse(0,-45,40,41,IVORY,INK,2.2)+ellipse(0,-45,34,35,'none',BROWN,1.1)
        for i in range(12):
            a=2*math.pi*i/12
            q+=path(f'M{28*math.sin(a)} {-45+28*math.cos(a)}l{4*math.sin(a)} {4*math.cos(a)}','none',INK,1.8)
        q+=path('M-17 -59L0 -45L8 -66','none',INK,3.8)+ellipse(0,-45,3,3,GOLD,INK)
        q+=rect(-34,4,68,75,'#69766c',INK,1.4,12)+path('M-4 6 L4 56','none',GOLD,3.4)+ellipse(4,56,14,16,GOLD,INK,1.6)
        s+=group(q,173,151,1.04)
        s+=group(paper(85,50,IVORY,True,True),305,233,1.06,6)
        for j in range(4):s+=ellipse(337+j*.6,192-j*.25,19-j*3,9-j*1.5,'none','#806951',1.55)
    elif card=='heat':
        s=background('rose',10)+group(window(),298,18,.9)
        s+=group(stove(),183,174,1.48)+group(chair(),323,206,1.15,3)
        s+=lines(['M130 145q-12 -18 -2 -34t-3 -28','M113 152q-10 -13 -5 -24','M249 152q-5 -13 5 -27'], '#bd9a76',1.3)
    return s


def second(group_id,card):
    if card=='read':
        s=background('gold',16)+group(window(),324,5,1.03)
        s+=group(figure(True,'#899789'),154,130,.94)+group(figure(False,'#bb8677',-1),310,148,.83)
        s+=bench()+group(notebook(),232,218,1.33,-4)
        s+=group(paper(58,74,'#ead6aa',True,True),285,174,.77,7)
        s+=group(pencil(87),63,235,1,-14)
    elif card=='print':
        s=background('rose',18)+bookcase(335,12,1.12)+bench()
        s+=group(slab(),175,155,1.40,-7)
        s+=group(paper(148,76,IVORY,False,True),92,180,1.24,-3)
        s+=path('M-10 191 L44 187 L59 219 L-7 238Z',TEAL,INK,1.8)+group(hand_rest(),123,195,1.30,-10)
        # Manual inking brayer beside type.
        s+=group(path('M-45 -12 L29 -12 Q42 -9 38 5 L-41 14 Q-55 9 -45 -12Z','#556265',INK,2)+path('M-46 8q-3 28 43 27l4 20','none',INK,4)+rect(-5,46,10,32,WOOD,INK,1.3,4),363,188,1.09,-17)
    elif card=='blank':
        s=background('blue',14)+bench()+group(notebook(),220,181,1.63,-8)
        # Graphite stub inside a jointed bamboo extender.
        b=pencil(52)+path('M-76 -6 L7 -5 L8 5 L-76 7 Q-84 2 -76 -6Z','#b8a376',INK,1.8)
        for x in [-62,-29,-1]:b+=path(f'M{x} -5q4 5 0 11m4 -11q4 4 1 10','none','#846f4e',1.2)
        b+=path('M-77 0 l57 -1','none','#decc9c',1.2)
        s+=group(b,249,160,1.77,-19)
        s+=group(paper(59,38,IVORY,False),385,233,.73,10)
    elif card=='sound':
        s=background('blue',5)+group(window(),228,17,1.43)
        s+=sunray(234,102,1.07)+group(chair(),262,209,1.58,-5)
        press=path('M0 95H104V104H-6Z M12 95L13 4H26V82H89V95Z','#6f8179',INK,1.8)+rect(22,4,68,9,'#87928a',INK,1.6)+path('M66 12v37 M39 48h54v7H38Z','#90978b',INK,1.9)
        s+=muted(group(press,31,87,1.1),.63)
    return s


def third(group_id,card):
    if card=='joy':
        s=street()
        s+=group(figure(True,'#88978b',1,'join'),149,153,.94)+group(figure(False,'#b88070',-1,'join'),323,158,.91)
        s+=path('M228 191q8 -4 16 4l-3 5 -8 -3Z',SKIN,INK,1.45)
        # Folded homemade paper flag at lower left. Its decoration is hidden by the fold.
        s+=path('M60 255l100 -12 -32 33 -69 3Z',IVORY,INK,1.6)+path('M63 256l64 15 32 -28 M57 281l106 -40','none',BROWN,2.1)
    elif card=='chair':
        s=background('gold',19)+group(door(),233,10,1.55)
        s+=group(figure(True,'#85978b',1),138,173,1.08)+group(chair(),307,212,1.01,5)
        s+=path('M-3 270Q76 255 148 278 L167 320H-3Z','#bb977e',INK,1.4)
    elif card=='flag':
        s=street()+group(figure(False,'#85978e',1,'raise'),221,170,1.12)
        cloth=path('M-45 6 Q-26 2 1 -9 Q20 -4 40 -18 L56 -1 Q41 9 47 39 Q22 25 2 40 Q-11 48 -31 41 Q-48 36 -53 39 Q-40 21 -45 6Z',IVORY,INK,2.1)
        cloth+=lines(['M-42 9q19 4 35 -7 M-29 31q14 -14 25 -15 M3 37q21 -14 37 -10 M-43 6l-11 -13 -9 2','M39 -16q7 -9 13 -10l5 3'],'#ae987b',1.5)
        s+=group(cloth,188,98,1.29,-12)
        s+=path('M251 205 Q268 179 268 147 L277 132 L280 148 Q281 191 264 219Z','#85978e',INK,2.1)+ellipse(274,135,6,8,SKIN,INK,1.5)
        for x,y in [(243,67),(250,79),(228,61),(267,80),(248,56),(151,123),(146,132),(130,137)]:s+=motif(x,y,2)
    elif card=='gate':
        s=background('blue',2)
        for j in range(8):
            x=j*46-30
            s+=path(f'M{x} -8 L{x+44} -8 L{x+41} 261 L{x-3} 260Z',['#ad8c68','#b89a73','#a38363'][j%3],'#81664e',1.2)
            for k in [9,23]:s+=path(f'M{x+k} 38 q-3 30 1 59 t-1 56','none','#9d8061',.9)
        s+=path('M32 135 L244 115 L249 136 L40 158Z','#845f47',INK,2.3)
        for x,y in [(65,128),(201,116)]:s+=path(f'M{x} {y}q7 -5 14 -2l5 25 -15 3Z','#64726b',INK,1.6)
        s+=group(door(),362,48,.78)+group(bowl('#b9b69d',True),366,245,.69)+group(cup(),427,253,.78)
    elif card=='sing':
        s=street()
        s+=group(figure(True,'#91a08d',1,'join'),128,125,.72)+group(figure(False,'#be8d79',-1,'join'),253,133,.62)
        s+=path('M190 153q4 -2 10 4l-3 4 -8 -3Z',SKIN,INK,1.2)
        s+=path('M-8 226L468 183L490 214L-3 268Z','#b38b64',INK,2.1)
        s+=group(cup(),302,189,1.88)+group(cup(),375,184,1.08)
        for x,y in [(307,161),(332,146)]:s+=muted(path(f'M{x} {y}q-8 -11 -1 -20t-3 -16','none','#f4e8c8',2.4),.72)
    elif card=='steps':
        s=background('rose',4)+group(door(),280,-11,1.40)
        s+=group(figure(True,'#96a08e',-1),187,151,.88)
        s+=group(chair(),170,221,1.17,-2)
        s+=path('M137 291l26 -4 10 5 -23 4Z',IVORY,INK,1.3)+path('M142 293l20 -3','none','#a99273',1)
    elif card=='water':
        s=street()+group(figure(False,'#bc8977'),82,153,.64)
        tub=path('M-104 0 Q-93 53 -57 68 Q0 88 61 61 Q101 44 105 1Z','#819592',INK,2.3)+ellipse(0,0,106,35,'#bcc6b1',INK,2.4)+ellipse(0,-1,96,27,'#9bbfc0','#868d79',1.3)
        tub+=path('M-90 -2 Q-63 -14 -43 -10 T9 -17 Q-1 -9 -20 -9 Q-47 -1 -65 -1Z','#e6dfbe','none')
        tub+=ellipse(30,-10,10,6,'#f4d387')+path('M35 14l4 -21 30 3 -6 9 -26 -3','none','#6c8381',1.55)+path('M40 -7l27 3 -6 8 -24 -3Z',IVORY,'none')
        tub+=path('M-49 12q21 -4 42 1t63 0 M-27 17 q17 -1 27 1','none','#d8ddc5',1.55)
        s+=group(tub,267,195,1.40,-4)
    elif card=='singing':
        s=street()
        s+=group(figure(False,'#9c9d84'),165,157,1.10)
        # Tall woven fruit basket masks the doorway in the seller's line of sight.
        for i in range(12):
            x=44+i*14;y=129-round(21*math.sin(i*math.pi/11))
            s+=ellipse(x,y,15,13,['#c6a44f','#c28953','#c5a165'][i%3],INK,1.25)+path(f'M{x} {y-10}l2 -5','none',INK,1.2)
        b=path('M-71 -20 Q-78 19 -45 48 Q-7 66 49 44 Q71 24 72 -20Z','#ab8b5f',INK,2.3)+ellipse(0,-19,72,11,'none',BROWN,2.7)
        for j in range(6):b+=path(f'M{-70+j*2} {-12+j*9} Q0 {12+j*9} {71-j*2} {-12+j*8}','none','#786d50',1.2)
        for j in range(-6,7):b+=path(f'M{j*10} -11 q{-j} 34 {-j*2} {61-abs(j)*2}','none','#d3b77c',1.4)
        s+=group(b,116,157,1.19,-6)
        s+=group(door(),304,45,.81)
    return s


def fourth(group_id,card):
    if card=='past':
        s=background('gold',1)+bench()
        doc=paper(208,121,'#dfc69a',True,True)
        doc+=path('M146 55h47v20h-47Z','#e9d4ae','#b39d79',1)
        for x in [151,164,177]:doc+=path(f'M{x} 60h9v9h-9Z','none','#c0a984',.85)
        for x in [8,23,37]:doc+=ellipse(x,90,1.7,2,INK)+path(f'M{x} 90 q7 -4 12 -.5','none',RED,2)
        doc+=group(binding(),36,78,.78,4)
        s+=group(doc,89,116,1.32,-7)
        thim=path('M-12 4Q-15 -9 -6 -18Q13 -23 15 -6L15 6Z','#a5aaa0',INK,1.4)+ellipse(2,6,15,5,'#c2bd9f',INK,1.2)
        for xx,yy in [(-7,-6),(2,-9),(8,-4),(-3,0),(5,1)]:thim+=ellipse(xx,yy,1.1,1,'#777c6f')
        s+=group(thim,408,251,1.15,-13)+path('M31 256q20 -26 38 -5t37 -4','none',RED,1.8)
    elif card=='now':
        s=background('rose',13)+group(window(),293,-2,1.10)
        s+=group(figure(True,'#79928c',1,'write'),189,133,.97)+bench()
        s+=group(paper(122,66,IVORY,True,True),167,185,1.33,-2)
        s+=group(pencil(76),203,185,1.02,17)+group(hand_rest(),182,175,.65,18)
        # The mended shoe from the old manuscript, set next to the written consent.
        shoe=path('M-42 3 Q-28 -1 -19 -19 L-3 -15 Q9 -8 27 -14 L38 -19 L43 1 Q27 13 -17 13 Q-39 13 -42 3Z','#6f817c',INK,1.8)+path('M-41 6q30 13 81 -3 M-5 -13q13 15 22 13','none','#b6b99f',1.2)
        for i in range(4):shoe+=path(f'M{-8+i*4} {-8+i*.8}l2 -4','none','#d6ba86',1.2)
        s+=group(shoe,380,231,1.13,5)
    elif card=='cousin':
        s=street()+group(door(),265,36,.84)
        s+=group(figure(False,'#a1919a',1),173,126,.59)
        s+=path('M-4 228 L198 201 L286 169 L305 175 L221 216 L479 265 V321 H-4Z','#c2a788','none')
        s+=path('M-4 228L198 201 L286 169 M221 216L479 265','none','#9e8873',1.3)
        env=path('M-9 0 l137 -8 4 70 -136 7Z','#e5d6b0',INK,2)+path('M-8 0 l70 38 66 -46 M-4 68l51 -36 M132 61l-49 -31','none','#9f8b6b',1.4)
        s+=group(env,145,213,1.12,-9)+group(paper(77,53,IVORY,True,True),238,192,.82,-5)
    elif card=='paper':
        s=background('blue',2)+group(window(),328,-22,.98)+bench()
        s+=group(sheet_stack(),254,154,1.59,2)
        s+=group(binding(),53,226,1.12,16)
        for i in range(3):s+=group(pencil(30+i*7),372+i*8,217+i*4,.72,70)
    return s


CARDS = {
    'language-meaning': ('shape','where','weather','drawer','palm','slide','clock','heat'),
    'language-permission': ('read','print','blank','sound'),
    'freedom-wait': ('joy','chair','flag','gate','sing','steps','water','singing'),
    'freedom-thread': ('past','now','cousin','paper'),
}


def border():
    # Uneven registration and cloth-colored corner decoration identify the printed series.
    g = path('M13 41L14 15L58 13 M424 13L466 14L467 38 M13 278L13 306L51 306 M428 305L465 306L467 277','none','#f4e8ca',1.5)
    return muted(g,.76)


def texture(im,idx):
    arr=np.asarray(im.convert('RGB')).astype(np.float32)
    h,w,_=arr.shape;rng=np.random.default_rng(4600+idx)
    # Fine grain binds flat ink and wash; a lower-frequency stain shifts the paper tone.
    dry=np.asarray(Image.fromarray(rng.integers(0,255,(18,25),dtype=np.uint8)).resize((w,h),Image.Resampling.BICUBIC),dtype=np.float32)
    v=rng.normal(0,2.4,(h,w))+(dry-128)*.075
    y,x=np.mgrid[0:h,0:w]
    v-=3.3*((2*x/w-1)**4+(2*y/h-1)**4)
    arr+=v[:,:,None]*np.asarray([1,.91,.72])
    return Image.fromarray(np.clip(arr,0,255).astype(np.uint8))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',type=Path,default=ROOT/'dist/assets/cards')
    parser.add_argument('--contact',type=Path,help='Optional contact sheet JPEG')
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    functions=[first,second,third,fourth];items=[]
    for (gid,keys),draw in zip(CARDS.items(),functions):
        for key in keys:items.append((f'{gid}--{key}',draw(gid,key)+border()))
    # Short color gradients recall the pooled pigment and dry edges in a hand-painted block.
    import re
    colors=sorted(set(re.findall(r'fill="(#[0-9a-fA-F]{6})"', ''.join(picture for _,picture in items))))
    def shift(color, multiplier, add):
        v=[int(color[i:i+2],16) for i in (1,3,5)]
        return '#'+''.join(f'{int(min(255,max(0,k*multiplier+add))):02x}' for k in v)
    definitions=''
    for color in colors:
        definitions+=f'<linearGradient id="g{color[1:]}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="{shift(color,.99,9)}"/><stop offset=".52" stop-color="{color}"/><stop offset="1" stop-color="{shift(color,.91,2)}"/></linearGradient>'
    def colored(picture):
        return re.sub(r'fill="(#[0-9a-fA-F]{6})"',lambda m:f'fill="url(#g{m[1][1:]})"',picture)
    with tempfile.TemporaryDirectory() as work:
        work=Path(work);chunks=[]
        # Render 6 at a time. Each vignette gets its own SVG viewport and hard crop.
        for offset in range(0,len(items),6):
            block=items[offset:offset+6]; cells=''
            for j,(_,picture) in enumerate(block):
                x=j%3*W;y=j//3*H
                cells+=f'<g transform="translate({x} {y})"><g clip-path="url(#crop)">{colored(picture)}</g></g>'
            source=work/'batch.svg';target=work/'batch.png'
            source.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*3}" height="{H*2}"><defs><clipPath id="crop"><rect width="{W}" height="{H}"/></clipPath>{definitions}</defs>{cells}</svg>')
            subprocess.run(['inkscape',str(source),'--export-type=png',f'--export-filename={target}','--export-dpi=192'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            with Image.open(target) as sheet:
                for j,(name,_) in enumerate(block):
                    x=j%3*W*2;y=j//3*H*2
                    im=sheet.crop((x,y,x+W*2,y+H*2)).resize((W,H),Image.Resampling.LANCZOS)
                    im=texture(im,offset+j)
                    im.save(args.output/(name+'.webp'),quality=88,method=6)
                    chunks.append(im.resize((240,160),Image.Resampling.LANCZOS))
        if args.contact:
            from PIL import ImageDraw, ImageFont
            page=Image.new('RGB',(240*4,183*6),'#f0e8d1')
            draw=ImageDraw.Draw(page);font=ImageFont.load_default()
            for i,im in enumerate(chunks):
                x=i%4*240;y=i//4*183
                page.paste(im,(x,y));draw.text((x+7,y+163),items[i][0],fill='#463d35',font=font)
            page.save(args.contact,quality=90)


if __name__=='__main__':
    main()
