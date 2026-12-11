"""Render four story plates with the printing-shop series' grain and inks.

Run python art-source/printshop/interludes.py [output-directory].
"""
import math
import random
import sys

sys.dont_write_bytecode = True
import render as scene
from render import dot, g, gr, gradient, l, op, p, rect, rg

rng = random.Random(318)
W, H = 1440, 810


def palette():
    return ''.join((
        gradient('kitchen', [(0,'#2c4140'),(45,'#716c54'),(82,'#9b8865'),(100,'#625840')]),
        gradient('pot', [(0,'#253839'),(17,'#616b5d'),(35,'#414a41'),(76,'#223233'),(96,'#575c4d')]),
        gradient('potinside', [(0,'#191e1c'),(60,'#5b4b39'),(100,'#9d8055')]),
        gradient('burnrice', [(0,'#ebcc83'),(50,'#c28e46'),(75,'#dfaa62'),(100,'#99632e')]),
        gradient('bowl', [(0,'#5c5d45'),(20,'#b8a471'),(43,'#cbb27c'),(68,'#877852'),(100,'#766b4c')]),
        gradient('hearth', [(0,'#bcab87'),(50,'#8b7c60'),(100,'#5d6154')]),
        gradient('curtain', [(0,'#6f3e3a'),(20,'#b37461'),(55,'#aa6754'),(82,'#8a514b'),(100,'#a76654')]),
        gradient('plumage', [(0,'#213a40'),(45,'#3d6566'),(76,'#2b484f'),(100,'#55536a')]),
        gradient('clothcream', [(0,'#f0dec0'),(48,'#deceb0'),(100,'#b5b29a')]),
        gradient('stagecloth', [(0,'#344947'),(48,'#647064'),(100,'#3c504a')]),
        gradient('woodfloor', [(0,'#6d6c5c'),(27,'#b0a382'),(80,'#cab38d'),(100,'#a18c70')]),
        gradient('sleeve', [(0,'#314e58'),(40,'#55747c'),(100,'#384e5b')]),
        gradient('notepaper', [(0,'#f5e3ba'),(65,'#e4cc9f'),(100,'#bda77d')]),
        gradient('doorwood', [(0,'#424d46'),(25,'#857455'),(49,'#78664e'),(76,'#4f5142'),(100,'#91805d')]),
        gradient('lampsky', [(0,'#526c78'),(40,'#8a9697'),(73,'#d1b29b'),(100,'#edd1a0')],('0%','0%','24%','100%')),
        gradient('glassedge', [(0,'#d9d7b5'),(8,'#6e847b'),(36,'#b5b8a0'),(62,'#e4d7ac'),(92,'#88988a'),(100,'#ddd1a6')]),
        rg('stovelight',[(0,'#ffdca1',.51),(62,'#e8bc80',.28),(100,'#cd9a67',0)]),
        rg('glowing',[(0,'#fff2ac',.73),(28,'#ffd886',.55),(55,'#e8a75c',.21),(100,'#d89659',0)]),
        gradient('sideveil',[(0,'#10292a'),(100,'#273832')],('0%','0%','100%','0%')),
    ))


def glass_window(x,y,w,h,light='#bfbaa0'):
    b=rect(-10,-10,w+20,h+20,'#514b3c')+rect(0,0,w,h,light)
    b+=p(f'M0 {h*.60} Q{w*.24} {h*.3} {w*.44} {h*.52} T{w} {h*.5} V{h} H0Z','#9fa68e')
    b+=op(scene.tiled_roof(-48,h*.61,w*.89),.88)+op(scene.tiled_roof(w*.65,h*.72,w*.63),.88)
    for xx in range(0,w+1,round(w/6)):
        b+=rect(xx-3,0,6,h,'#6c654d')
    for yy in [h*.26,h*.66,h*.76]: b+=rect(0,yy,w,4,'#6c654d')
    b+=l(-6,h+5,w+6,h+5,'#d0b991',2)
    return gr(b,x,y)


def table(y, upper, lower):
    b=p(f'M0 {y+20} L1167 {y-66} L1440 {y-35} V810 H0Z',upper)
    for k in range(8):
        yy=y+k*57; b+=l(0,yy+14,W,yy-93,lower,2)+l(0,yy+17,W,yy-90,'#bb9e74',.8)
    b+=scene.hatching(0,int(y),W,H-int(y),640,[lower,'#e0c08f','#b28a65'])
    return b


def steam(x,y):
    b=''
    for i,(dx,dy) in enumerate(((0,0),(37,-3),(81,7),(110,2))):
        b+=p(f'M{dx} {dy} C{dx-22} {dy-37} {dx+23} {dy-64} {dx+6} {dy-110} S{dx-3} {dy-162} {dx+15} {dy-180}','none','#f7deb0',8-i,.13)
        b+=p(f'M{dx+4} {dy-3} C{dx-16} {dy-48} {dx+30} {dy-73} {dx+14} {dy-115}','none','#f3e2bc',2.3,.29)
    return gr(b,x,y)


def rice_bits(x,y,s):
    # A sheet of crisp rice, broken into irregular warm-edged patches.
    path='M-71 5 C-64 -18 -48 -17 -43 -31 Q-18 -39 -11 -27 Q3 -37 21 -31 Q40 -42 48 -23 Q73 -16 70 -2 L55 16 Q33 19 20 29 L8 22 Q-11 33 -19 27 Q-40 36 -57 19Z'
    b=p(path,g('burnrice'),'#8b6139',1.6)
    for _ in range(115):
        a=rng.uniform(0,2*math.pi); r=math.sqrt(rng.random())
        xx=math.cos(a)*58*r; yy=math.sin(a)*24*r
        b+=gr(dot(0,0,rng.uniform(1.4,3.7),rng.uniform(.8,1.7),rng.choice(('#edc886','#e7b96f','#b17d42','#f2d691','#936538'))),xx,yy,1,rng.randint(-49,49))
    return gr(b,x,y,s)


def cast_iron():
    b=dot(0,130,198,34,g('shade'))
    b+=p('M-171 -10 Q-176 30 -149 103 Q-116 156 -15 157 Q112 163 154 110 Q185 59 173 -10Z',g('pot'),'#293833',4)
    for i in range(24):
        xx=-141+i*12; by=111+18*math.sin((i/23)*math.pi)
        b+=p(f'M{xx} 26 Q{xx+7} 74 {xx*.86} {by}','none',rng.choice(('#81816b','#92947c','#182c2b')),rng.uniform(.5,1.4),.35)
    b+=p('M-167 -18 Q-212 -34 -211 -2 Q-208 25 -174 21','none','#2a3632',13)+p('M-170 -18 Q-209 -30 -209 -2','none','#89907a',3)
    b+=p('M168 -18 Q203 -36 215 -13 Q224 7 180 23','none','#2c3831',14)+p('M172 -18 Q207 -33 214 -12','none','#838672',3)
    b+=dot(0,-10,178,46,'#596557','#172e2b',4)+dot(0,-12,162,35,g('potinside'),'#909581',2.4)
    b+=p('M-155 -6 C-96 6 74 16 153 -13 Q135 17 4 21 Q-143 19 -155 -6Z','#a89062')
    for _ in range(150):
        xx=rng.uniform(-145,145); yy=rng.uniform(0,13)*max(0,1-(xx/152)**2)+3
        b+=gr(dot(0,0,rng.uniform(2.3,4.8),rng.uniform(.6,1.7),rng.choice(('#d9b578','#b38a54','#e3c38a','#946b3e'))),xx,yy,1,rng.randint(-20,19))
    b+=p('M-162 -13 Q-116 -40 -56 -42','none','#aaac92',2)
    return gr(b,1015,430,1.05)


def metal_bowl():
    b=dot(7,78,149,21,g('shade'))
    b+=p('M-141 -1 Q-134 42 -89 67 Q-38 104 36 87 Q127 69 144 3Z',g('bowl'),'#615c44',2.5)
    b+=p('M-139 -2 Q-109 29 -17 35 Q85 37 143 3 M-132 13 Q-80 45 12 46 Q103 44 134 18','none','#c8b17c',2.1)
    b+=p('M-116 20 Q-100 49 -71 62 M-42 84 Q0 99 55 78','none','#d2bd89',2)
    b+=dot(0,0,143,32,'#ab9c70','#d0c297',2.5)+dot(0,1,133,25,'#887753','#757052',1.3)
    b+=dot(0,5,122,17,'#b69165')
    b+=rice_bits(-44,4,.53)+rice_bits(48,5,.37)
    b+=p('M-121 9 Q-56 32 28 24 Q88 23 129 10','none','#ede1b5',1.8)
    return gr(b,1125,629,.90,-7)


def kitchen():
    b=rect(0,0,W,H,g('kitchen'))+glass_window(732,31,415,227,'#c4c3a5')
    b+=rect(0,255,W,14,'#645a45')+rect(0,260,W,5,'#9b8d69')
    for x in (109,392,681,1189,1409): b+=rect(x,0,16,372,'#655f47')+l(x+2,0,x+2,365,'#928268',1.3)
    b+=dot(999,218,460,319,g('stovelight'))
    # Utensils hung over the earthen kitchen range.
    b+=rect(1217,129,231,14,g('wood'))
    for x,turn in ((1268,10),(1352,-13)):
        ladle=p('M-4 6 Q-2 67 -3 99 Q-22 105 -18 132 Q-9 151 7 144 Q23 139 18 119 Q16 104 4 99 L5 7Z','#8f805f','#514f3d',2)+dot(1,9,1.8,2.3,'#444b3c')
        b+=gr(ladle,x,135,1,turn)
    b+=p('M0 417 Q317 367 725 344 L1135 319 1440 361 V810 H0Z',g('hearth'))
    b+=p('M0 505 L1063 400 1440 421 V465 L0 610Z','#9b8d6b')
    for _ in range(660):
        x=rng.randint(0,1440);y=rng.randint(350,610)
        b+=op(dot(x,y,rng.uniform(.6,2),rng.uniform(.4,1.1),rng.choice(('#82745a','#d7c198','#796f55'))),.44)
    b+=dot(1010,487,200,43,'#554f3d')+dot(1010,490,183,28,'#333b31')+cast_iron()+steam(962,408)
    b+=table(590,'#8e7758','#5b5545')
    # Long carved rice paddle and baked rice on the table.
    paddle=p('M-2 -123 Q-6 -130 -10 -120 L-8 -30 Q-29 -9 -23 12 Q-16 37 0 36 Q23 29 24 9 Q20 -11 4 -27Z','#b3986d','#6a5c44',2)
    paddle+=p('M-7 -117 L-4 -29 M-16 10 Q-13 22 -5 27 M6 -15 Q19 11 8 23','none','#d4b98a',1.6)
    b+=gr(paddle,782,645,1.1,59)+rice_bits(736,703,.62)+metal_bowl()
    return b


def spool(x,y,s,col):
    b=dot(4,30,30,8,g('shade'))+p('M-19 -22 L19 -22 L18 22 Q0 32 -18 20Z',col,'#6e5b47',1.5)
    for i in range(12): b+=p(f'M-18 {-18+i*3.2} Q1 {-12+i*3.2} 18 {-18+i*3.2}','none',rng.choice(('#b99a72','#dcc08f','#897555')),1)
    b+=dot(0,-23,25,7,'#c5a479','#71614b',1.9)+dot(0,-23,5.5,2.5,'#6d5f48')+p('M-24 18 Q-1 27 24 18 L25 24 Q0 38 -25 24Z','#a88a60','#6e604a',1.5)
    return gr(b,x,y,s)


def stitched(path,col='#d5c3a1',width=1.6):
    return f'<path d="{path}" fill="none" stroke="{col}" stroke-width="{width}" stroke-dasharray="4 5" stroke-linecap="round"/>'


def magpie():
    # Oversized finger puppet: soft stuffed body, contrasting shoulder patch, long tail and a painted knee patch.
    b=p('M-69 40 Q-117 11 -217 -30 Q-247 -41 -245 -30 Q-208 30 -113 72 Q-213 47 -249 26 Q-266 18 -252 42 Q-197 105 -81 93Z',g('plumage'),'#293b3f',2.8)
    for i in range(5):
        b+=p(f'M-72 {62+i*4} Q-158 {43+i*5} {-235+i*4} {-22+i*12}','none',('#87948b','#778e83','#455e66','#84998e','#6f797b')[i],2)
    b+=p('M-118 22 Q-83 -28 -19 -44 Q8 -51 38 -83 Q60 -116 101 -108 Q142 -101 145 -58 Q145 -40 129 -23 Q139 30 93 73 Q44 108 -24 101 Q-89 101 -118 69Z',g('plumage'),'#293b3f',3.6)
    b+=p('M-115 61 Q-84 37 -44 47 Q-2 65 35 48 Q72 37 111 12 Q106 48 73 73 Q21 111 -49 97 Q-95 94 -112 76Z',g('clothcream'),'#5c685e',1.7)
    b+=p('M-75 13 Q-44 -31 26 -44 Q40 -31 39 -10 Q9 8 -27 27Z','#dcd9b9','#75857a',1.9)
    b+=p('M52 -53 Q67 -86 98 -87 Q129 -86 141 -60 L140 -39 Q111 -33 94 -14Z','#263e3f')
    b+=p('M138 -62 Q166 -65 194 -54 Q171 -44 139 -42Z','#494d41','#313b33',2)
    b+=p('M140 -41 Q165 -39 189 -51','none','#c0ab80',1.6)
    b+=dot(112,-69,12,12,'#c7ac79','#554f40',2)+dot(112,-69,8,8,'#243435')+dot(109.5,-72,2.6,2.3,'#f6e6bb')
    b+=p('M-106 30 Q-56 -31 9 -33 Q34 -30 44 -10 Q11 21 -43 49 L-95 60Z','#82918c','#506d68',2.3)
    b+=p('M-77 25 Q-45 -14 -1 -17 Q15 -20 25 -9 Q-14 15 -39 25 L-66 41Z','#afa995')
    b+=p('M-51 20 Q-58 11 -47 8 Q-43 1 -36 3 Q-24 -5 -14 1 Q-4 -2 -5 9 Q-9 15 -20 14 Q-30 24 -43 19Z','#c88d88')
    b+=stitched('M-98 34 Q-49 -24 6 -27 Q25 -26 36 -12 Q5 17 -44 41 L-86 54','#d6c7a4',2)
    b+=stitched('M-108 72 Q-72 88 -36 91 M57 -76 Q72 -107 105 -100 M-221 -20 Q-164 23 -116 46')
    # Small hanging feet stitched in dark wrapping yarn.
    b+=p('M-4 98 l-2 18 -8 9 m9 -8 6 10 m23 -32 2 15 10 6 m-10 -6 -5 9','none','#423f36',3.4)
    return gr(b,1074,401,1.16,-9)


def sewing_room():
    b=rect(0,0,W,H,g('stagecloth'))+glass_window(622,29,573,236,'#cabd9d')+rect(0,289,W,27,g('wood'))
    b+=p('M0 446 L777 367 1440 335 V810 H0Z','#798174')+scene.hatching(0,321,W,371,340,['#a7a78f','#718275'])
    # A length of cloth across a sewing table becomes a miniature theatre.
    b+=p('M335 148 Q707 94 1404 125','none','#554c39',15)+p('M335 144 Q706 91 1404 120','none','#a78a60',4)
    for x,rev in ((605,1),(1434,-1)):
        drape=p('M0 0 Q110 4 216 -1 Q184 120 113 204 Q128 285 155 337 Q109 357 41 358 Q36 260 30 193 Q8 82 0 0Z',g('curtain'),'#76564b',2)
        for j in range(6): drape+=p(f'M{17+j*32} -2 Q{25+j*28} 107 {67+j*7} 197 Q{57+j*12} 272 {52+j*17} 339','none',('#c08b72','#a86d59','#8b514b')[j%3],2.1,.75)
        drape+=p('M55 190 Q81 201 115 195','none','#c9b27c',8)+p('M112 196 q33 8 45 31 q-8 17 -11 29','none','#ad986d',2.8)
        b+=f'<g transform="translate({x} 116) scale({rev} 1)">{drape}</g>'
    b+=magpie()
    b+=p('M534 529 L1309 475 1485 518 1450 581 436 633Z',g('wood'),'#655c47',2)
    b+=p('M532 540 Q739 500 904 532 Q1119 547 1313 504 L1443 538 L1432 619 Q1242 666 1100 636 Q937 602 782 625 Q610 641 506 638Z',g('curtain'),'#83584a',2)
    b+=stitched('M510 623 Q660 630 784 610 Q954 587 1104 623 Q1252 651 1430 609','#dcc496',2)
    b+=table(673,'#aa8c68','#79684f')+spool(1115,664,1.46,'#9d634b')+spool(1239,681,1.05,'#788981')
    b+=p('M1130 684 C1061 691 1133 743 1024 738 S912 685 831 715','none','#b97260',3)
    return b


def pebble(x,y,rx,ry,color,angle=0):
    b=dot(3,4,rx*1.05,ry*.85,'#615c4c')
    b+=p(f'M{-rx} 0 Q{-rx*.94} {-ry*.77} {-rx*.46} {-ry*.92} Q{rx*.27} {-ry*1.18} {rx*.81} {-ry*.55} Q{rx*1.13} {-ry*.09} {rx*.94} {ry*.40} Q{rx*.67} {ry*.97} {rx*.1} {ry} Q{-rx*.80} {ry*1.1} {-rx} 0Z',color,'#53584c',1.9)
    b+=p(f'M{-rx*.75} {-ry*.25} q{rx*.24} {-ry*.58} {rx*.83} {-ry*.48}','none','#eee0bc',2.3,.63)
    b+=p(f'M{-rx*.40} {ry*.72} q{rx*.65} {ry*.24} {rx*1.15} {-ry*.30}','none','#596354',1.6,.55)
    for _ in range(7):
        px=rng.uniform(-rx*.6,rx*.6);py=rng.uniform(-ry*.5,ry*.5)
        b+=op(dot(px,py,1,.7,'#d0c8a9'),.65)
    return gr(b,x,y,1,angle)


def jacks():
    b=rect(0,0,W,H,g('woodfloor'))
    # Slanting planks and lattice light make the small, quiet game a world of its own.
    for x in range(-1300,1700,143):
        b+=l(x,-20,x+1070,825,'#5d6356',2.8)+l(x+5,-20,x+1075,825,'#d3b693',1.7)
    for _ in range(1450):
        x=rng.randrange(-30,1440);y=rng.randrange(810);length=rng.randint(8,79)
        b+=p(f'M{x} {y} q{length*.45:.1f} {length*.30:.1f} {length} {length*.77:.1f}','none',rng.choice(('#725f4c','#9b8062','#d1b18a','#e6caa5')),rng.uniform(.55,1.23),rng.uniform(.16,.37))
    for x in (590,790,982,1176):
        b+=p(f'M{x} 78 l149 -42 263 214 -160 50Z','#f9e4af',opacity=.31)
        b+=p(f'M{x+278} 311 l145 -45 120 99 -135 53Z','#f6deaa',opacity=.23)
    # Frayed blue wrist warmer entering the play space.
    s=p('M2 8 Q67 -13 220 6 Q280 25 379 15 L396 144 Q285 152 232 127 Q92 114 -3 133 Q-23 69 2 8Z',g('sleeve'),'#485b59',2.8)
    for i in range(16):
        s+=p(f'M3 {10+i*7} Q98 {i*7-8} 222 {4+i*7} Q311 {35+i*6} 383 {21+i*7}','none',rng.choice(('#698286','#4b666d','#557780')),1.5)
    s+=stitched('M16 8 Q6 62 22 122','#9bb2aa',2.8)+p('M20 7 Q4 52 19 119','none','#789a9b',4)
    for i in range(13):
        yy=16+i*8;s+=l(11+i%3,yy,22+i%3,yy+2,'#9bbaaf',1.5)
    b+=gr(s,1249,92,1.25,-16)
    # Folded paper arena, with a child’s sketch of her mother and the upturned lip.
    tray=p('M-226 -100 L188 -130 238 91 -185 147Z','#7a6c52')
    tray+=p('M-230 -110 L194 -139 239 78 -189 139Z',g('notepaper'),'#a49070',2.5)
    tray+=p('M-230 -110 l26 15 379 -26 19 -18Z','#e1cda8')+p('M194 -139 l-19 18 37 185 27 14Z','#bca47c')
    tray+=p('M-189 139 l18 -26 383 -49 27 14Z','#e9d1a6','#b39d78',1.2)+p('M-230 -110 l26 15 33 208 -18 26Z','#ccaf83','#ae9470',1)
    # The hasty pencil portrait leans forward with pursed lips.
    portrait=p('M-23 28 Q-48 2 -31 -28 Q-19 -46 -1 -45 Q11 -66 32 -48 Q42 -36 36 -20 Q48 -12 43 -2 L51 7 42 11 Q45 16 52 18 L43 21 Q49 31 33 33 Q25 49 10 45 L7 59','none','#776d54',2.3)
    portrait+=p('M-30 -18 Q-2 -20 17 -37 Q24 -20 37 -18 M-19 -32 Q-31 -49 -42 -37 Q-51 -19 -35 -16 M9 -3 q10 -9 20 -5 M26 -2 l5 2 M-17 25 q8 18 21 19 M-31 29 q-8 11 -11 19','none','#83775b',2)
    portrait+=p('M-47 62 Q-19 44 -7 41 M11 56 q24 3 39 15 M17 -61 q22 -11 30 -5','none','#948469',1.7)
    tray+=gr(portrait,4,-4,1.34,-7)
    b+=gr(tray,1010,512,1.13,-12)
    for args in [(841,459,25,18,'#717c77',-18),(894,557,24,20,'#bbac88',12),(1012,543,28,21,'#74847a',38),(1157,482,25,18,'#958d7a',-6),(1095,397,23,17,'#626e69',-14),(1193,603,29,23,'#c7bfa3',10)]:
        b+=pebble(*args)
    b+=p('M696 645 Q752 644 827 604','none','#b39877',1.4)+p('M700 650 Q733 649 768 638','none','#e5c896',1)
    return b


def oil_lamp():
    b=dot(17,113,115,23,g('shade'))+dot(-5,-73,196,198,g('glowing'))
    # A small foot and reservoir support the burner, gallery and chimney.
    b+=dot(0,100,67,16,'#4d4e40','#595a49',2)
    b+=p('M-65 96 Q-55 87 -23 82 L-16 54 H16 L24 82 Q47 85 65 95 Q60 114 -3 114 Q-51 114 -65 99Z',g('brass'),'#6b6043',2.4)
    b+=dot(0,97,57,11,'none','#c3b17e',2)+p('M-19 72 Q-4 77 21 72 M-22 79 Q-1 85 25 77','none','#bfaa75',1.7)
    b+=p('M-53 6 Q-67 12 -67 33 Q-66 53 -41 65 Q1 78 40 63 Q66 50 70 31 Q73 10 50 6Z',g('glassedge'),'#677668',2.7)
    b+=p('M-62 27 Q-37 35 0 36 Q44 37 65 23 Q62 51 39 60 C17 71 -23 68 -43 60 Q-59 52 -62 27Z','#a89768')
    for i in range(11):
        x=-52+i*10
        b+=p(f'M{x} 13 Q{x*1.15} 43 {x*.62} 60','none','#e1d7b2',1.7,.71)
    b+=dot(0,8,52,12,'#928058','#5b5c44',1.6)+p('M-47 -6 H45 L50 7 Q0 23 -49 7Z',g('brass'),'#695f44',1.8)
    b+=rect(-38,-18,76,13,g('brass'),3)+dot(0,-17,38,7,'#8e8056','#b2a77c',1.1)
    b+=p('M33 -3 l24 -9','none','#887852',5)+dot(63,-15,9,8,'#ae9561','#655f46',1.6)
    for i in range(18):
        x=-43+i*5
        b+=p(f'M{x} -4 l1.9 7.5','none','#584f3b',1.5)
    # Clear glass with a narrow neck and warm edge at the flame.
    chimney='M-31 -197 Q-41 -202 -45 -197 Q-44 -159 -37 -134 Q-36 -121 -53 -96 Q-75 -63 -52 -27 Q-45 -17 -34 -13 Q0 -5 35 -13 Q65 -28 63 -60 Q63 -83 45 -108 Q34 -123 39 -146 Q44 -167 45 -198 Q41 -203 30 -198Z'
    b+=p(chimney,'#d7d9ba','#cdd3bb',2.5,.46)+p('M-40 -190 Q-39 -148 -32 -132 Q-33 -116 -47 -90 Q-61 -66 -51 -46','none','#f0e8c1',3,.8)
    b+=p('M36 -189 Q34 -154 29 -137 Q27 -120 44 -94 Q53 -79 55 -66 M43 -35 q11 -15 10 -29','none','#eee2bd',2.4,.86)
    b+=dot(0,-197,45,7,'#8b9688','#d7d7bb',2)+dot(0,-198,39,4.5,'#64766e')
    b+=dot(0,-39,36,42,g('glowing'))+p('M-3 -14 Q-22 -26 -12 -47 Q-6 -58 -4 -74 Q1 -64 3 -48 Q16 -34 8 -24 Q4 -16 -3 -14Z','#ffe5a1','#e4bd72',1.3)
    b+=p('M-4 -18 Q-10 -27 -5 -39 Q0 -45 0 -54 Q10 -33 3 -21Z','#fffae0')
    b+=l(-12,-12,11,-12,'#5f5943',3)+p('M-50 -88 q-9 23 -2 41 M47 -68 q7 15 -2 30','none','#fdf0b8',2,.65)
    return gr(b,1018,535,1.56)


def threshold():
    b=rect(0,0,W,H,'#354946')
    b+=rect(453,-15,876,472,g('lampsky'))+dot(935,314,254,115,g('sun'))
    b+=scene.mountain(321,307,978,140,'#929e92')+scene.mountain(409,343,949,116,'#778b83')
    b+=scene.tiled_roof(383,252,467)+scene.tiled_roof(874,254,407)
    b+=p('M479 362 Q718 339 933 360 Q1098 362 1279 338 L1304 415 459 454Z','#798879')
    for i in range(130):
        x=rng.randint(463,1256);y=rng.randint(363,405)
        b+=p(f'M{x} {y} l{rng.randint(4,13)} -1','none',rng.choice(('#98a28e','#afac8b','#777f6f')),1,.7)
    b+=rect(0,0,430,463,'#354946')+rect(1325,0,115,390,'#364b47')
    b+=rect(407,-6,64,498,g('doorwood'))+rect(455,0,7,460,'#b6a381')
    # Floor and the frame with different children's height marks.
    b+=p('M0 474 L1440 362 V810 H0Z','#8c7b60')
    for k in range(9):
        yy=471+k*58;b+=l(0,yy,W,yy-99,'#5b5c4d',2.4)+l(0,yy+3,W,yy-96,'#b09976',1.2)
    b+=scene.hatching(0,436,1440,374,740,['#7e6d54','#aa9070','#d2b58a'])
    b+=p('M438 426 L1271 360 1408 390 428 468Z',g('doorwood'),'#65644e',1.8)
    b+=rect(1194,-12,141,438,g('doorwood'))+rect(1201,-12,11,435,'#a08a66')+rect(1318,-12,12,432,'#596152')
    for i in range(66):
        x=rng.randint(1213,1315);y=rng.randint(0,395)
        b+=p(f'M{x} {y}q5 21 1 {rng.randint(22,65)}','none',rng.choice(('#9a8261','#64614f','#8e7b60')),rng.uniform(.6,1.7),.7)
    for n,(x,y,le) in enumerate(((1221,291,37),(1219,239,48),(1217,190,55))):
        b+=p(f'M{x} {y} q14 -1 {le} -3','none','#464b40',2.4)
        b+=p(f'M{x+le+6} {y-5}q3 -3 6 -2m-9 5 7 -1','none','#5e5d4a',1.3)
    b+=op(dot(1233,129,9,5,'#645c48'),.65)+l(1226,126,1232,123,'#b8a17e',1)
    # The lamp sits on a low writing table at dusk.
    b+=p('M517 672 L1069 550 1386 575 1440 689 1440 811 0 811Z',g('table'),'#655943',2)
    b+=scene.hatching(594,667,825,140,290,['#ae8a5e','#d0ae7d','#866f56'])
    b+=oil_lamp()
    # A wet folded cloth and shallow wash basin, separate from the glass lamp.
    b+=dot(1258,698,110,21,g('shade'))
    water=p('M-92 -5 Q-81 35 -42 48 Q17 64 67 36 Q85 25 92 -5Z',g('bowl'),'#5a5e4d',2.4)
    water+=dot(0,-6,93,22,'#cbbb8c','#72735a',2.1)+dot(0,-5,84,15,'#8e9a83')+p('M-59 -8 q27 -8 52 -4 m10 10 q25 1 48 -6','none','#e0d9b0',2)
    b+=gr(water,1281,651,.95)
    rag=p('M-91 -12 Q-56 -34 -10 -29 Q29 -36 61 -19 L78 1 Q35 32 -32 35 Q-69 20 -91 -12Z',g('clothcream'),'#898a70',1.8)
    rag+=p('M-87 -11 Q-44 -13 -24 9 Q23 9 59 -14 M-62 -6 Q-29 0 -28 26 M-26 29 Q35 30 71 5','none','#a3a286',2)
    rag+=stitched('M-71 -15 Q-52 6 -31 25 Q22 23 62 3','#888a74',1.3)
    b+=gr(rag,1192,703,.90,7)
    return b


if __name__ == '__main__':
    scene.defs += palette()
    for year, painter in [(1919,kitchen),(1929,sewing_room),(1942,jacks),(1945,threshold)]:
        rng.seed(year)
        scene.render(f'interlude-{year}',painter)
