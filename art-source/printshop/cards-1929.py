"""Twelve original watercolor-and-ink vignettes for the 1929 chapter.
Run python cards-1929.py [output-directory]. Requires Inkscape, NumPy, Pillow.
"""
from pathlib import Path
import math
import sys
import tempfile
import random
import subprocess
import numpy as np
from PIL import Image
R=random.Random()
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'dist/assets/cards'
OUT.mkdir(parents=True,exist_ok=True)
INK='#50483b';RUST='#a85640';TEAL='#557e74';PALE='#efe1c0';SLATE='#506768'
def d(path,c='none',s='none',sw=1):
    return f'<path d="{path}" fill="{c}" stroke="{s}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
def line(x1,y1,x2,y2,s=INK,w=1):
    return d(f'M{x1},{y1}L{x2},{y2}','none',s,w)
def oval(x,y,rx,ry,c,s='none',w=1):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{s}" stroke-width="{w}"/>'
def box(x,y,w,h,c,s='none',sw=1,r=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{s}" stroke-width="{sw}"/>'
def gp(s,x=0,y=0,z=1,a=0):
    return f'<g transform="translate({x} {y}) rotate({a}) scale({z})">{s}</g>'
def op(s,a):return f'<g opacity="{a}">{s}</g>'
def grad(id,*cs):
    return f'<linearGradient id="{id}" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">'+''.join(f'<stop offset="{i/(len(cs)-1)}" stop-color="{c}"/>' for i,c in enumerate(cs))+'</linearGradient>'
def g(n):return 'url(#'+n+')'
def rad(id,c,o):
    return f'<radialGradient id="{id}"><stop offset="0" stop-color="{c}" stop-opacity="{o}"/><stop offset="0.72" stop-color="{c}" stop-opacity="{o*.74}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
defs=grad('paper','#fff1c9','#ead6aa','#cfb986')+grad('antique','#dfc7a3','#ad8963','#785e44')+grad('teal','#a5b4a0','#739590','#486f6c')+grad('silk','#ca8c6c','#b36b52','#924f40')+grad('ink','#7a8171','#435b58','#354541')+grad('skin','#e6c49c','#d4ad85','#bd8f6f')+grad('glaze','#f9f1da','#d8dbc2','#97b5a5')+grad('wood','#d9b788','#b38b61','#93704f')+grad('sky','#bbc6b2','#e9d5ab','#e3c298')+rad('wash','#81998a',.56)+rad('rustwash','#bc9371',.59)+rad('light','#f2c787',.78)+rad('shade','#746b50',.39)
def wash(x,y,rx,ry,c='wash'):return oval(x,y,rx,ry,g(c))
def fibers(x,y,w,h,n,col):
    b=''
    for i in range(n):
        xx=R.randrange(x,x+w);yy=R.randrange(y,y+h); length=R.randrange(3,17)
        b+=op(d(f'M{xx} {yy} q{length*.5} -1 {length} -2','none',col,R.uniform(.35,.7)),R.uniform(.37,.60))
    return b
def ruled(x,y,w,h,fold=True,strokes=True):
    # Marks intentionally remain abstract, never written words or answers.
    b=d(f'M1 4 L{w*.18} 0 Q{w*.57} 3 {w-4} 1 L{w+2} {h*.57} L{w-2} {h} Q{w*.55} {h-3} 0 {h} L2 {h*.49}Z',g('paper'),'#9f8961',1.25)
    b+=d(f'M4 {h-6} Q{w*.35} {h-9} {w-6} {h-4}','none','#c5b48e',.8)
    if fold:b+=d(f'M{w*.56} 5 L{w*.54} {h*.55} L{w*.57} {h-4}','none','#bcaa87',1.1)
    if strokes:
        for k in range(4):
            yy=h*.30+k*h*.101
            for j in range(4):
                xx=w*.23+j*w*.11
                if R.random()>.25:b+=d(f'M{xx} {yy} q{w*.026} -1 {w*.06} -.6','none','#9b9579',1)
    return gp(b,x,y)
def pencil(x,y,s=1,a=0):
    b=d('M0 0 L102 -1 L102 5 L0 5 L-16 3Z',g('wood'),INK,1)+d('M-16 3 L0 0 L0 5Z','#ddc595')+d('M-16 3 l5 -1 v2Z','#373d36')+line(3,2,98,2,'#8c7855',.8)
    return gp(b,x,y,s,a)
def needle(x,y,s=1,a=0):
    b=d('M0 0 Q2 -3 4 0 L2 63 L.5 21Z','#b8bbae',INK,1)+oval(2,5,.8,2.7,'#636f64')
    return gp(b,x,y,s,a)
def spool(x,y,s=1,col=RUST,a=0):
    b=d('M-16 -17 L15 -17 L15 18 L-15 18Z',col,INK,1.5)
    for i in range(9):b+=d(f'M-14 {-13+i*3.4} Q0 {-9+i*3.4} 14 {-13+i*3.4}','none','#e1b28c',.8)
    b+=oval(0,-18,19,5,'#c9aa79',INK,1)+oval(0,-18,4,1.6,'#775e46')+d('M-18 15 Q0 21 18 15 L18 20 Q1 26 -18 20Z','#aa8b61',INK,1.1)
    return gp(b,x,y,s,a)
def envelope(x,y,s=1,a=0,wet=False):
    b=d('M-94 -56 Q-7 -52 94 -57 L98 51 Q6 54 -91 58Z',g('paper'),'#947e5e',1.8)
    b+=d('M-92 -54 L-11 10 Q-4 17 4 10 L93 -55 M-91 56 L-31 -2 M97 50 L32 0','none','#ac9972',1.4)
    b+=d('M-70 -33 l38 13 M65 28 l18 11 M-75 42 l11 -6','none','#cab88e',1.2)
    if wet:
        b+=op(d('M-83 8 Q-76 -3 -65 5 Q-52 11 -51 3 Q-41 5 -47 18 Q-51 27 -66 30 Q-83 30 -86 23Z','#698a8b'),.48)
        b+=op(d('M40 -42 Q48 -50 56 -39 Q61 -29 51 -24 Q36 -23 40 -42Z','#a7a790'),.55)
        b+=oval(49,-20,19,18,'none','#676954',2.4)+oval(49,-20,15,14,'none','#8d8c71',.9)
        for k in range(3):b+=d(f'M62 {-24+k*5} q7 -3 13 0 t13 0','none','#8b8a6d',1.1)
    return gp(b,x,y,s,a)
def window(x,y,w,h,patch=False):
    b=box(-7,-7,w+14,h+14,'#9b8260',INK,1.4)+box(0,0,w,h,g('sky'),'#806e55',1)
    b+=d(f'M0 {h*.66} q{w*.23} -30 {w*.48} -12 t{w*.52} -8 v{h*.6} H0Z','#90a495')
    b+=d(f'M0 {h*.79} q{w*.16} -19 {w*.37} -11 t{w*.63} -3 v{h*.33} H0Z','#688a7c')
    for i in range(1,4):b+=box(w*i/4-2,0,4,h,'#8c7859')
    for i in (h*.32,h*.65):b+=box(0,i,w,3,'#8c7859')
    if patch:
        b+=d(f'M{w*.52} 9 q{w*.16} 6 {w*.28} -3 l{w*.08} {h*.70} q-14 -9 -21 -5 q-13 8 -30 5Z',g('silk'),'#875a47',1.6)
        for i in range(4):b+=d(f'M{w*(.56+i*.054)} 10 q-1 23 5 {h*.63}','none','#c99071',1.2)
    return gp(b,x,y)
def machine(x,y,s=1):
    b=oval(-1,34,94,17,g('shade'))+d('M-87 18 L53 9 L85 22 L-58 37Z','#7b684e',INK,2)+d('M-87 19 L-58 34 L85 20 L85 31 L-58 45 L-88 28Z',g('wood'),INK,1.6)+d('M-78 17 L49 10 L70 19 L-56 31Z',g('ink'),INK,1.5)
    b+=d('M14 6 Q42 -8 32 -40 Q25 -57 6 -54 L-43 -49 L-47 -23 L-57 -21 L-62 -53 Q-65 -67 -42 -72 Q-10 -73 9 -73 Q29 -77 40 -65 Q51 -53 53 -37 L63 -6 Q69 0 73 6 L66 13 L15 18 Q10 16 14 6Z',g('ink'),INK,2.6)
    b+=d('M-54 -59 Q-26 -65 -8 -64 Q17 -65 28 -70 M23 8 Q42 3 49 -8','none','#d4b47c',1.6)+d('M-32 -58 q4 -6 12 0 q5 4 12 -3 q5 -3 9 0','none','#bdab76',1.1)
    b+=d('M-56 -34 v40 m-6 3 h14 M30 -79 v-14','none','#6e7467',2)+spool(30,-92,.31,'#995f4b')
    b+=oval(59,-51,15,23,'none',INK,5)+oval(60,-52,15,23,'none','#9a9986',1.6)
    for i in range(6):
        ang=i*math.pi/3;b+=line(59,-51,59+math.cos(ang)*14,-51+math.sin(ang)*21,'#64716a',1.9)
    return gp(b,x,y,s)
def boards():
    b=wash(246,239,242,74,'rustwash')
    for i in range(4):b+=op(d(f'M22 {236+i*22} Q240 {212+i*24} 452 {215+i*24}','none','#947b5b',.8),.55)
    return b+fibers(33,226,400,56,80,'#b0916c')
def tea(x,y,s=1,seed=False):
    b=oval(0,22,34,7,g('shade'))+d('M-29 -5 Q-24 18 -11 22 Q0 25 13 20 Q23 15 28 -5Z',g('glaze'),'#697b6b',1.6)+oval(0,-5,28,9,'#e2dfc4','#738779',1.5)+oval(-.3,-4,23,5.6,'#b88d54','#b19b74',.7)
    b+=d('M-24 1 Q-16 12 -8 14 M-22 3 Q-10 8 -2 7','none','#a6b9a1',.9)+oval(5,-4,6 if seed else 8,2.2 if seed else 3.8,'#86583b' if seed else '#8e4b38')
    return gp(b,x,y,s)
def shoes(x,y,z=1):
    shoe=d('M-20 -6 q4 -4 6 1 q5 10 17 3 l9 -5 q16 -5 17 3 q-1 9 -24 12 q-21 3 -25 -6Z','#6d7260',INK,1.1)+d('M-17 3 q21 8 43 -4','none','#b39b72',1.2)
    return gp(gp(shoe,12,7,.86,3)+gp(shoe,-6,-3,1,-10),x,y,z)
def person(x,y,s=1,flip=1,shade='#637b70',cap=False):
    # Local coordinates feet at y=0; characteristic jeogori and skirt silhouette.
    b=oval(0,1,17,3,'#aca384')+d('M-10 -15 L-10 -2 L-17 0 Q-20 3 -9 3 L-4 1 L-2 -12 M5 -13 L5 0 L9 2 L18 1 Q16 -1 11 -3 L12 -13Z','#565d53',INK,1)
    b+=d('M-10 -57 Q-13 -41 -22 -14 Q-6 -6 21 -13 Q15 -37 11 -55Z',shade,INK,1.5)
    b+=d('M-12 -83 Q-20 -78 -21 -61 L-15 -55 L-9 -66 L-10 -53 Q0 -47 12 -54 L11 -65 L18 -53 L23 -58 Q18 -72 14 -79 L5 -83Z','#ddd6b5',INK,1.45)
    b+=d('M-8 -80 L0 -68 L8 -80 M0 -68 L4 -61 L7 -63','none','#7d806e',1.2)
    b+=d('M-4 -90 L-5 -81 Q0 -74 5 -81 L5 -89Z',g('skin'),INK,.8)+oval(-.5,-94,8.9,11.2,g('skin'),INK,1)
    b+=d('M-10 -94 Q-12 -110 0 -108 Q11 -108 10 -95 L6 -96 L3 -102 Q-2 -95 -10 -93Z','#424d45',INK,1)+d('M8 -99 Q17 -89 9 -78 Q12 -88 6 -91Z','#465047')
    b+=d('M-6 -96 q2 -1 4 0 M2 -96 q2 -1 4 0','none','#514e40',.8)+oval(-3.3,-95,.65,.8,'#47483e')+oval(4,-95,.64,.76,'#47483e')+d('M0 -93 l.7 1.2 M-1 -89.6 q2 .7 3 -.5','none','#a17b62',.65)
    b+=d('M-7 -54 q-1 20 -9 39 M-2 -52 l-3 40 M7 -54 q2 17 7 39','none','#687a68',.7)+d('M-15 -65 q2 1 7 -1 M12 -66 l4 1 M-2 -67 l2 10 2 -5 4 4','none','#89917b',.8)
    if cap:b+=d('M-10 -103 Q-4 -111 5 -108 L10 -104 L15 -103 L8 -100 L-10 -101Z','#67766a',INK,1)
    return f'<g transform="translate({x} {y}) scale({s*flip} {s})">{b}</g>'
def hand(x,y,s=1,a=0,identifier=''):
    b=d('M-37 14 Q-24 1 -14 -4 Q-5 -10 2 -8 L21 -19 Q27 -23 29 -18 Q31 -15 27 -12 L12 -1 L29 -7 Q35 -8 34 -3 Q33 1 29 3 L14 7 L27 6 Q31 6 30 10 Q29 13 23 14 L10 16 Q14 19 9 22 Q-1 27 -12 26 L-25 35Z',g('skin'),'#94765d',1.4)+d('M-11 17 Q-9 10 2 7 M7 6 L21 0 M2 17 L16 12','none','#bb997a',1)
    b+=d('M-54 17 L-34 7 Q-31 20 -17 30 L-36 47Z',g('teal'),INK,1.6)+d('M-35 9 Q-31 19 -20 28','none','#c6c4a6',1.4)
    return gp(b,x,y,s,a)
def school(x,y,z=1):
    b=d('M0 40 L161 28 L183 36 L170 41 L4 55Z','#738675',INK,1.3)+d('M5 55 L171 41 L171 99 L5 110Z','#cdbd96','#8f876a',1.1)
    b+=d('M1 43 L18 22 L134 8 L159 27Z',g('teal'),'#647568',1.3)
    for i in range(8):
        xx=12+20*i; yy=57-1.5*i
        b+=box(xx,yy,13,24,'#80958a','#9f9573',1)+line(xx+6,yy,xx+6,yy+24,'#c1b48d',1)+line(xx,yy+10,xx+13,yy+10,'#b9ad8a',1)
    b+=d('M1 105 L173 94','none','#998365',3)
    return gp(b,x,y,z)
def autumn(x,y,z=1):
    b=d('M-5 63 Q-9 23 -4 2 L-32 -23 L-29 -27 L-5 -11 Q-9 -36 1 -54 L4 -51 Q-2 -33 3 -17 L29 -46 L32 -43 L12 -13 L3 1 Q0 32 4 60Z','#837453',INK,1.4)
    for i in range(48):
        a=R.uniform(math.pi,2*math.pi);rr=R.uniform(15,53)
        xx=math.cos(a)*rr;yy=-15+math.sin(a)*rr
        b+=gp(d('M-7 0 Q-3 -6 7 -2 Q6 4 -4 4Z',R.choice(['#ab9b64','#b49a64','#b0a16f','#a6a27b','#bc9867'])) ,xx,yy,R.uniform(.7,1.3),R.randrange(-45,45))
    return gp(b,x,y,z)
def titlewash():
    return box(0,0,480,320,'#f3e6c9')+wash(261,166,240,156,'wash')+wash(153,216,169,96,'rustwash')
def date():
    b=boards()+op(window(317,35,106,88),.42)+wash(213,162,160,107,'light')
    b+=envelope(158,181,.91,-14)+gp(ruled(0,0,185,125),150,97,1.1,-5)
    holes=''
    for i in range(3):holes+=oval(0,i*9,2.1,2.2,'#887b5b')+d(f'M-2 {1+i*9} q2 2 4 0','none','#fff0cb',.7)
    b+=gp(holes,184,147,1,-5)+needle(329,171,.77,42)
    b+=d('M327 175 q21 -21 37 -9 t22 -14','none','#ab624b',1.6)+spool(371,216,.78,'#a55846',12)
    return b
def room():
    b=op(window(51,38,120,112),.75)+boards()+d('M39 190 L333 147 L445 188 L125 235Z',g('wood'),'#927e5e',1.8)
    b+=d('M67 205 L67 265 M136 233 L129 289 M420 190 L424 245','none','#92785a',7)
    b+=d('M200 183 Q164 174 131 187 L123 196 Q158 210 171 224 L129 248 Q116 233 77 221 L85 205Z',g('silk'),'#8f6854',1.4)
    b+=machine(278,161,1.16)+spool(381,155,.51,TEAL,-4)+hand(167,181,.91,2)+d('M177 206 Q185 220 168 244','none','#d6a183',1.8)
    return b
def post():
    b=boards()+wash(258,182,195,102,'light')+gp(ruled(0,0,157,118),153,103,1.14,-11)
    b+=envelope(250,169,1.35,-8,True)
    # A brass postmark handle and a wet cloth remain by the envelope.
    b+=gp(oval(0,4,23,7,'#8d8267')+d('M-21 0 Q-18 -6 -7 -8 L-6 -21 Q-17 -28 -10 -38 Q1 -45 12 -37 Q18 -30 8 -21 L8 -8 Q20 -6 21 0Z',g('antique'),INK,1.6)+oval(0,1,21,4,'#777966',INK,.9),373,217,.86,9)
    for x,y,s in [(128,101,1),(119,125,.62),(143,244,.8)]:b+=gp(d('M0 -5 Q-6 0 -4 4 Q0 8 4 4 Q6 1 0 -5Z','#91a8a0','#6f8984',.8),x,y,s,18)
    return b
def yard():
    b=wash(240,134,235,100)+school(124,62,1.38)+d('M44 227 Q223 179 417 194 L452 251 Q247 291 38 267Z','#c7bb94')
    for i in range(220):
        x=R.randrange(49,425);y=R.randrange(205,265);b+=op(line(x,y,x+R.randrange(1,5),y-.4,'#a99472',.8),.5)
    b+=d('M65 222 L358 180 L414 186 L111 236Z','#aca881')+autumn(100,174,.94)
    leaf=d('M-10 0 Q-4 -7 9 -3 Q6 6 -7 5Z','#b18750','#8a784b',.8)+line(-10,4,8,-3,'#987c48',.6)
    b+=gp(leaf,312,140,1.1,46)+gp(leaf,263,238,.82,-14)+gp(leaf,271,251,.58,29)
    return b
def tomorrow():
    b=boards()+envelope(269,180,.95,6)+gp(ruled(0,0,227,136),96,100,1.05,-6)
    for off in (0,6,13):
        b+=d(f'M143 {140+off} q24 -4 53 -10 t44 -3','none','#777961',1)
    b+=d('M143 134 q45 13 91 7 M144 148 q44 -17 92 -22','none','#8e866e',1.6)
    b+=pencil(309,188,.92,-49)+oval(347,236,27,5,g('shade'))+d('M333 224 q8 -13 20 -11 l15 13 q-5 9 -20 11Z','#b99a78','#897762',1.4)
    for i in range(8):b+=line(154+i*11,184,160+i*11,184,'#9b977c',.8)
    return b
def floor():
    b=boards()+op(machine(328,79,.61),.58)+d('M179 109 L370 88 L408 100 L215 126Z',g('wood'),INK,1.4)
    b+=d('M219 125 L202 226 L220 229 L238 124 M361 108 L382 212 L393 211 L382 99','none','#586259',4)
    b+=d('M206 210 L371 186 L358 200 L227 222Z','#7d8069',INK,1.6)
    b+=d('M45 208 Q81 177 134 201 Q160 208 184 203 T260 233 Q296 245 311 225','none','#a65e47',2.6)
    b+=spool(276,221,1.14,'#a75c45',71)+spool(127,232,.67,TEAL,18)+hand(168,147,1.24,67)
    b+=fibers(164,236,227,36,25,'#8c7c67')
    return b
def redwindow():
    b=wash(235,149,221,131)+d('M71 73 L380 64 L409 244 L84 271Z','#d1bea0','#b6a484',1.3)
    b+=d('M83 75 L83 246 M368 68 L388 241 M87 245 L385 220','none','#9b8060',7)
    b+=window(151,88,169,113,True)+d('M74 68 L347 41 L406 59 L393 73 L83 92Z',g('teal'),'#677565',2)
    for i in range(21):b+=line(86+i*13,69-i*.72,83+i*14,84-i*.52,'#a1a38a',1.2)
    b+=d('M95 252 L392 224 M118 257 l23 -3','none','#a18b68',1.9)
    b+=spool(350,228,.54,'#b17863')+d('M57 198 q29 -18 66 3','none','#918962',1.5)
    return b
def route():
    b=boards()+wash(241,150,191,110)+d('M98 165 Q104 136 124 121 Q144 109 177 125 L241 154 L238 213 L159 251 L93 220Z',g('antique'),INK,2.5)
    b+=d('M96 157 Q132 121 151 127 L220 152 L222 179 Q184 204 151 212 L96 185Z','#ac8460',INK,2)
    b+=d('M110 147 Q114 93 152 72 Q199 52 214 84 L212 151','none','#705a47',7)+d('M110 144 Q114 96 153 75 Q200 57 210 85','none','#ba9870',2)
    b+=d('M140 199 l15 10 44 -16 -3 -10Z','#786342',INK,1.2)+box(160,198,10,9,'#c2a16c',INK,1)
    b+=envelope(287,179,1.06,-14)+d('M203 171 l44 14 -15 18 26 12 M293 121 l18 18 -9 11 8 20 M314 202 l25 -18 19 10','none','#ac9d7b',1.35)
    b+=hand(359,159,.9,146)+hand(228,225,.61,-30)
    return b
def corner():
    b=wash(238,141,240,108)+op(school(76,64,.91),.7)
    b+=d('M47 181 L256 158 L322 127 L414 137 L421 236 Q239 273 45 251Z','#c6b695')
    b+=d('M53 117 L219 105 L247 117 L250 172 L59 194Z','#d6c8a4','#9c9277',1.5)+d('M217 108 L310 91 L312 142 L250 173 L246 117Z','#c4b69a','#918972',1.5)
    b+=d('M48 120 L215 100 L238 103 L310 87 L316 91 L246 118 L53 134Z',g('teal'),'#6d7667',1.5)
    b+=person(314,167,.53,-1,TEAL,True)+person(293,176,.58,-1,'#8b8369')+person(272,180,.60,-1,TEAL)+person(246,188,.61,-1,'#9a7970',True)
    b+=person(170,238,1.12,1,'#64847a')+shoes(154,240,.3)
    b+=d('M160 239 q4 7 12 1 t12 2','none','#b89d78',1.3)
    return b
def friend():
    b=op(window(315,45,96,83),.69)+boards()+wash(209,123,153,91)
    # In a memory behind the sewing-room companions the students' hands meet.
    b+=op(person(136,146,.78,1,TEAL,True)+person(175,143,.79,-1,'#777a60')+person(215,140,.8,-1,TEAL),.72)
    b+=op(d('M149 101 q9 7 15 -3 M187 97 q7 4 16 -4','none','#947f62',2),.8)
    b+=person(108,255,1.22,1,'#6d8c80')+person(237,257,1.29,-1,'#9b7663')
    b+=d('M129 214 Q178 198 223 211 L229 224 Q177 236 127 227Z',g('wood'),INK,1.7)+line(136,228,132,248,'#837154',4)+line(216,224,221,244,'#837154',4)
    b+=tea(157,212,.42)+tea(195,210,.44,True)+machine(352,216,.64)
    return b
def thread():
    b=boards()+wash(240,169,193,96,'light')+gp(ruled(0,0,234,139,True,True),106,104,1,-6)+gp(ruled(0,0,206,123,False,False),129,116,1,-6)
    b+=d('M120 154 Q168 119 211 141 T293 132 Q321 122 326 136 Q337 153 309 157 Q279 159 280 177 Q285 197 321 190 Q353 187 369 207','none','#925a48',3.8)
    b+=d('M120 153 Q168 118 211 140 T293 131','none','#cc876b',1.2)
    for i in range(13):
        x=363+R.uniform(-6,6);y=206+R.uniform(-4,4);b+=d(f'M{x} {y} q4 5 {R.uniform(4,11)} {R.uniform(1,9)}','none','#efe2bc',1.25)
    b+=spool(99,204,.7,'#a86451',-14)+needle(345,123,1.02,41)
    return b
def cup():
    b=op(window(325,41,76,86),.57)+d('M47 161 L382 125 L431 147 L104 187Z','#ab8b65','#826f52',1.5)+boards()+shoes(342,161,.75)+shoes(397,151,.55)
    b+=d('M81 218 L294 178 L384 211 L158 261Z',g('wood'),'#8f7855',1.5)
    b+=d('M159 260 L385 211 L385 216 L160 267 L83 222 L82 218Z','#a48b63','#8b7556',1.1)
    b+=tea(202,204,1.36)+tea(291,201,1.06,True)
    for x in (195,286):
        b+=op(d(f'M{x} 192 q-10 -13 1 -22 t-1 -19','none','#fbf2d7',2.5),.8)
    return b
SCENES={'gwangju-scope':{'date':date,'room':room,'post':post,'yard':yard,'tomorrow':tomorrow,'floor':floor,'window':redwindow,'route':route},'gwangju-voice':{'corner':corner,'friend':friend,'thread':thread,'cup':cup}}
def paint(key,fn):
    R.seed(sum(ord(c)*(n+1) for n,c in enumerate(key)))
    body=titlewash()+fn()
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" width="480" height="320"><defs>{defs}</defs>{body}</svg>'
    with tempfile.TemporaryDirectory() as td:
        temp=Path(td); (temp/'a.svg').write_text(svg)
        subprocess.run(['inkscape',str(temp/'a.svg'),'--export-width=720','--export-filename='+str(temp/'a.png')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        base=Image.open(temp/'a.png').convert('RGB').resize((480,320),Image.Resampling.LANCZOS)
    rgb=np.asarray(base).astype(float);rng=np.random.default_rng(1929); grain=rng.normal(0,1.68,(320,480)) + np.where((np.arange(480)[None,:]+np.arange(320)[:,None]*2)%17==0,-1.02,0)
    rgb+=grain[:,:,None];Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(OUT/(key+'.webp'),quality=92,method=6)
if __name__=='__main__':
    for puzzle,scenes in SCENES.items():
        for card,fn in scenes.items():
            paint(puzzle+'--'+card,fn)
