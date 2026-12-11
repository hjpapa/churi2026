"""Render the present-day neighbourhood library workshop with the series' print texture.

Run python today.py [output_directory]. The image is an original story illustration.
"""
import math
import random
import sys
sys.dont_write_bytecode = True
from render import rect, dot, p, l, gr, op, gradient, rg, g, render, proof

rng = random.Random(19452026)
COLORS = ('#758e81', '#a65c48', '#cdad79', '#6f888f', '#d6c4a1', '#a99c77', '#586d68')


def shelves():
    blocks = ''
    for y in (76, 186):
        x = 28
        while x < 506:
            w = rng.randint(13, 28)
            h = rng.randint(49, 83)
            color = rng.choice(COLORS)
            blocks += rect(x, y + 82 - h, w, h, color, 2)
            blocks += rect(x+3,y+86-h,2,h-9,'#f6e2b9')
            if w > 18:
                blocks += rect(x+6,y+58,w-10,10,'#d9cfaf')
            x += w + rng.randint(1, 4)
        blocks += rect(9,y+83,515,12,'#79644f') + rect(9,y+84,515,3,'#d4b586')
    return blocks


def picture_window():
    art = rect(533,-12,907,374,g('dayglass'))
    for i in range(13):
        x = 522+i*79
        y = rng.randint(145,223)
        art += rect(x,y,52,324-y,'#a4ada1')+rect(x+2,y-4,48,5,'#bbc3b1')
        for h in range(y+12,302,23):
            for v in (8,25,39):
                art += rect(x+v,h,7,10,'#879b96')
    for x in (600,774,1080,1360):
        art += p(f'M{x} 332 q8 -53 -14 -95 m10 34 q-14 -20 -35 -28 m37 41 q16 -27 36 -40','none','#657f70',5)
        for i in range(46):
            art+=dot(x+rng.gauss(0,23),241+rng.gauss(0,11),rng.randrange(6,15),rng.randrange(3,10),rng.choice(('#8e9b68','#a6ac75','#7b947a','#a0a77b')))
    for x in (530,828,1127,1430):
        art+=rect(x,-3,11,346,'#586b60')+rect(x+11,-3,3,346,'#e6d0a3')
    art+=rect(530,337,910,16,'#768473')+rect(530,350,910,6,'#544f43')
    for x in range(554,1450,53):
        art+=p(f'M{x} 0 l-43 35','none','#f9ecc8',4,.14)
    return art


def sneaker():
    # Three-quarter side view. Ink and worn red repair thread carry the story.
    a=dot(17,42,189,24,'#73684e')
    a+=p('M-182 12 Q-174 -22 -119 -49 Q-84 -69 -57 -112 Q-42 -128 -22 -115 L3 -92 Q32 -70 59 -80 Q86 -90 111 -132 Q135 -145 144 -116 L156 -76 Q171 -60 177 -26 L183 2 Q171 24 122 30 L-114 42 Q-166 42 -182 26Z','#f2ecd7','#6e6f62',3)
    a+=p('M-182 12 Q-158 38 -95 27 L112 14 Q160 12 180 -6 L184 12 Q168 38 116 44 L-112 53 Q-163 54 -184 32Z','#ded6b8','#706d5d',2.8)
    a+=p('M-181 28 Q-152 51 -110 44 L117 32 Q158 29 178 15','none','#b49d72',2)
    for i in range(29):
        x=-136+10*i; y=47-(x+136)*.045
        a+=l(x,y-2,x+4,y+2,'#a79b81',1)
    a+=p('M-172 -10 Q-158 -35 -111 -51 Q-106 -22 -85 1 Q-127 15 -166 8Z','#e2dfcd','#a4a394',1.4)
    a+=p('M-98 -53 Q-63 -75 -49 -111 Q-31 -115 -19 -93 L14 -70 Q-6 -45 -45 -17 Q-82 -13 -98 -53Z','#e0dbca','#a3a294',1.4)
    a+=p('M-60 -27 Q-3 -67 26 -65 Q61 -61 94 -91 L111 -64 Q81 -35 48 -22 Q-2 -10 -36 5Z','#ced8cc','#a1ae9f',1.3)
    a+=p('M54 -76 Q93 -97 109 -130 Q129 -138 133 -122 Q117 -93 100 -77 Q82 -61 61 -59Z','#7f9890','#687d72',2)
    for i in range(5):
        x=-77+i*13; y=-47-i*9
        a+=dot(x,y,3.8,3.3,'#8e978b')+p(f'M{x-1} {y} q16 2 26 12','none','#fbf4e2',5)
    for i in range(52):
        x=rng.uniform(-152,-109);y=rng.uniform(-27,-9)
        a+=dot(x,y,1.2,1,'#adaf9f')
    a+=p('M-160 -9 q14 -8 22 -8 q11 -5 23 -9','none','#81765e',2)
    for i in range(4):
        x=-156+i*8; y=-10-i*3
        a+=p(f'M{x} {y-6} q-1 5 4 10','none','#a34e40',3.6)
    a+=p('M-123 -29 q6 4 9 10','none','#b64f40',3.8)
    return gr(a,1076,494,1.13,-8)


def recording_device():
    a=rect(2,7,100,164,'#584e41',14)+rect(0,0,99,159,'#36494b',14)+rect(5,4,89,151,'#a3a49a',11)+rect(8,7,83,145,'#293c3d',9)
    a+=rect(12,24,75,94,'#789c96',3)+rect(30,10,39,5,'#172a29',2)
    for i in range(27):
        h=5+abs(math.sin(i*2.3))*(9+15*math.sin(i*.45)**2)
        a+=l(15+i*2.6,67-h/2,15+i*2.6,67+h/2,'#eff0cc',1.5)
    a+=l(14,68,83,68,'#c5d6b9',.7)+dot(48,135,8,8,'#b65a4c')+dot(48,135,13,13,'none','#82988c',1)
    a+=rect(44,94,3,9,'#4c655f',1)+rect(50,94,3,9,'#4c655f',1)
    return gr(a,1209,562,.84,13)


def mended_book():
    a=p('M0 9 Q110 -8 191 8 Q254 -5 361 -1 L358 134 Q265 129 185 146 Q89 135 -8 154Z','#745948','#655541',3)
    for i in range(5):
        a+=p(f'M-4 {137+i*2} Q89 {119+i*2} 185 {136+i*2} Q268 {118+i*2} 357 {123+i*2}','none','#d2c09c',2)
    a+=p('M-1 3 Q99 -15 186 5 L185 137 Q99 123 -4 143Z','#eddfbf','#b2a487',2)
    a+=p('M186 5 Q265 -11 363 -7 L358 124 Q254 117 185 137Z','#f5e8c9','#b2a487',2)
    a+=p('M186 5 Q181 79 185 137','none','#a79470',2)
    for x in (22,216):
        for i in range(12):
            xx=x+i*11;yy=20+int(5*math.sin(i/5))
            for k in range(rng.randrange(12,19)):
                a+=l(xx,yy+k*5,xx+rng.choice((1,3)),yy+k*5+2.5,'#81765d',.9)
    for yy in (23,49,75,102,125):
        a+=p(f'M175 {yy}q9 8 20 -3','none','#9a4842',2.8)
    a+=p('M188 124 C238 169 268 140 277 148 S309 166 334 160','none','#b44e48',3)
    return gr(a,622,584,1.25,-6)


def workshop():
    b=rect(0,0,1440,810,'#b9b29a')+rect(0,0,520,326,'#52635a')+shelves()+picture_window()
    b+=rect(0,322,540,21,'#6c6e5c')+rect(0,344,1440,180,'#ccbfa3')
    for x in range(-80,1450,170):
        b+=p(f'M{x} 351 l92 0 -112 140 -92 0Z','#f9e6b6',opacity=.34)
    # Low contemporary shelving, library return cart and a modern worktable.
    b+=rect(38,362,442,117,'#a08c68',5)+rect(50,371,414,87,'#667567',4)
    for i in range(27):
        b+=rect(58+i*14,388+(i%3)*7,11,64-(i%3)*7,rng.choice(COLORS),2)
    b+=p('M0 495 L1086 370 L1440 421 V810 H0Z',g('modernTable'))
    for k in range(13):
        y=492+39*k;b+=l(0,y,1440,y-155,'#b4976c',1)
    for i in range(680):
        x=rng.randrange(1440);y=rng.randrange(470,810)
        b+=p(f'M{x} {y}q16 -2 42 -3','none',rng.choice(('#d2af7a','#ab8e6b','#ebcca0')),rng.uniform(.6,1.4),.38)
    b+=p('M800 396 L1047 382 706 810 461 810Z','#fff1c3',opacity=.21)
    b+=proof(384,456,151,91,5,False)+sneaker()+mended_book()+recording_device()
    b+=gr(rect(0,0,113,8,'#bc7951',2)+p('M113 0l15 4-15 4Z','#ebd6ac')+p('M123 2l5 2-5 2Z','#475352'),1110,722,1.12,-18)
    return b


if __name__ == '__main__':
    import render as scene
    scene.defs+=gradient('dayglass',[(0,'#b9d7cd'),(59,'#dae0b9'),(100,'#edcb9e')])+gradient('modernTable',[(0,'#edc99a'),(48,'#cea77e'),(100,'#a28462')])
    render('today', workshop)
