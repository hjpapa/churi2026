"""Original Korean letterpress mystery backgrounds. Run from any directory:
python render.py [output-directory] (requires Inkscape, Pillow and NumPy).
All forms are drawn here; no externally sourced artwork or fonts.
"""
from pathlib import Path
import math
import random
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image,ImageFilter
R=random.Random()
W,H=1440,810
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'dist/assets'
OUT.mkdir(parents=True,exist_ok=True)
def rect(x,y,w,h,c,rad=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rad}" fill="{c}"/>'
def dot(x,y,rx,ry,c,stroke='',sw=1):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{stroke or "none"}" stroke-width="{sw}"/>'
def p(d,c,stroke='',sw=1,opacity=1):
    return f'<path d="{d}" fill="{c}" stroke="{stroke or "none"}" stroke-width="{sw}" opacity="{opacity}" stroke-linecap="round" stroke-linejoin="round"/>'
def l(x,y,x2,y2,c,sw=1):
    return p(f'M{x},{y}L{x2},{y2}','none',c,sw)
def gr(s,x,y,z=1,a=0):
    return f'<g transform="translate({x} {y}) rotate({a}) scale({z})">{s}</g>'
def op(s,o):
    return f'<g opacity="{o}">{s}</g>'
def gradient(n,stop,xy=('0%','0%','100%','100%')):
    return '<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s">%s</linearGradient>'%((n,*xy,''.join(f'<stop offset="{k}%" stop-color="{c}"/>' for k,c in stop)))
def rg(n,col):
    return '<radialGradient id="%s">%s</radialGradient>'%(n,''.join(f'<stop offset="{s}%" stop-color="{c}" stop-opacity="{a}"/>' for s,c,a in col))
def g(n):return f'url(#{n})'
defs=''.join([
gradient('wall',[(0,'#142f33'),(40,'#475953'),(100,'#172c30')]),
gradient('wood',[(0,'#b1875b'),(16,'#78583e'),(69,'#483a32'),(100,'#242c2b')]),
gradient('table',[(0,'#d3a16a'),(25,'#a67e55'),(100,'#504538')]),
gradient('iron',[(0,'#293b3a'),(19,'#64756b'),(28,'#364845'),(65,'#192c2d'),(80,'#253734'),(100,'#1a2526')]),
gradient('blackmetal',[(0,'#758275'),(17,'#3e514e'),(58,'#1a2a2b'),(90,'#243434'),(100,'#42534a')]),
gradient('brass',[(0,'#fbdea2'),(23,'#e5b36a'),(63,'#9e7849'),(100,'#5b4e39')]),
gradient('paper',[(0,'#f8e9bb'),(45,'#e6cba0'),(100,'#b29d7f')]),
gradient('sky',[(0,'#334b50'),(38,'#687a75'),(75,'#bdac86'),(100,'#dcc59c')],('0%','0%','40%','100%')),
gradient('dawn',[(0,'#535e67'),(28,'#8d8e85'),(62,'#e6bf92'),(90,'#f8d7a0'),(100,'#c99c77')],('10%','0%','70%','100%')),
gradient('roof',[(0,'#8c9683'),(25,'#65766b'),(65,'#435855'),(100,'#2b4546')]),
gradient('glass',[(0,'#cfb98a'),(30,'#9ea997'),(65,'#647d75'),(100,'#315351')]),
rg('light',[(0,'#f4d48c',.8),(38,'#eeb96a',.41),(100,'#d79d59',0)]),
rg('sun',[(0,'#fff1c2',.95),(24,'#ffdc9b',.7),(100,'#e5b27e',0)]),
rg('shade',[(0,'#152524',.7),(100,'#162827',0)]),
])
def hatching(x,y,w,h,count,colors):
    b=''
    for i in range(count):
        xx=R.uniform(x,x+w); yy=R.uniform(y,y+h)
        b+=p(f'M{xx:.1f},{yy:.1f} q{R.randrange(4,16)},1 {R.randrange(20,68)},{R.uniform(-2,2):.1f}','none',R.choice(colors),R.uniform(.5,1.45),R.uniform(.2,.6))
    return b
def beams():
    b=rect(0,0,W,H,g('wall'))
    for x in range(9,1450,174):
        b+=rect(x,0,28,563,g('wood'))+l(x+2,0,x+2,563,'#8b795c',2)
    b+=rect(0,71,W,19,g('wood'))+rect(0,350,W,18,g('wood'))
    for i in range(700):
        x=R.randrange(W);y=R.randrange(547)
        b+=l(x,y,x+R.randrange(2,13),y+R.uniform(-1.6,1.6),R.choice(['#56665a','#526259','#435851']),.6)
    return b
def mountain(x,y,w,h,c):
    pts=[]
    for i in range(31):
        t=i/30;v=(math.sin(t*math.pi)*.55+math.sin(t*math.pi*3.5)*.15+math.sin(t*math.pi*5)*.13+R.uniform(0,.11))
        pts.append(f'{x+t*w:.1f},{y-v*h:.1f}')
    return p('M'+'L'.join(pts)+f'L{x+w},{y+120}L{x},{y+120}Z',c)
def tiled_roof(x,y,w,z=1):
    h=w*.17;b=p(f'M{-w*.05},{h*.9} Q{w*.17},{h*.84} {w*.24},0 Q{w*.50},{h*.12} {w*.73},{-h*.10} Q{w*.77},{h*.51} {w*1.04},{h*.63} L{w*1.04},{h*.78} Q{w*.55},{h*1.29} {-w*.05},{h*1.03}Z',g('roof'),'#2e4645',1.7)
    for i in range(44):
        t=i/43
        xx=w*(.21+.55*t);ex=w*(-.046+1.08*t)
        edge=h*(.98+.15*math.sin(t*math.pi)-.3*t)
        b+=p(f'M{xx:.1f},{-h*.02:.1f} Q{(xx+ex)/2:.1f},{edge*.72:.1f} {ex:.1f},{edge:.1f}','none','#899687',1.5)
        b+=dot(ex,edge+1,w*.008,w*.0049,'#566a60','#a1a28c',.65)
    b+=p(f'M{w*.21},-1 Q{w*.46},{h*.08} {w*.73},{-h*.1} Q{w*.76},{-h*.12} {w*.77},{-h*.17}','none','#b1af93',3)
    return gr(b,x,y,z)
def lattice(x,y,w,h,columns=5,rows=3,lit=True):
    b=rect(x-9,y-9,w+18,h+18,'#493d30')
    b+=rect(x,y,w,h,g('glass') if lit else '#63756a')
    for i in range(1,columns):b+=rect(x+i*w/columns-2,y,4,h,'#544f3f')
    for i in range(1,rows):b+=rect(x,y+i*h/rows-2,w,4,'#544f3f')
    b+=l(x,y+h+3,x+w,y+h+3,'#a38e68',2)
    return b
def scenic_window(x,y,w,h):
    cid='window'+str(int(x));b=f'<defs><clipPath id="{cid}">{rect(0,0,w,h,"white")}</clipPath></defs>'
    inner=rect(0,0,w,h,g('sky'))+dot(w*.73,h*.3,27,27,'#eee1b2')
    inner+=mountain(-100,h*.71,w+180,h*.76,'#849389')+mountain(-50,h*.8,w+100,h*.55,'#6f8177')
    inner+=tiled_roof(-60,h*.52,w*.85)+tiled_roof(w*.49,h*.64,w*.8)+rect(0,h*.9,w,h*.2,'#687564')
    for i in range(28):
        xx=R.uniform(0,w);yy=R.uniform(0,h*.57);inner+=l(xx,yy,xx+10,yy-1,'#d5ccb1',.8)
    b+=f'<g clip-path="url(#{cid})">{inner}</g>'
    for i in range(5): b+=rect(i*w/4-5,0,9,h,'#514c3d')+l(i*w/4+4,0,i*w/4+4,h,'#ad9e7f',1)
    for i in (h*.19,h*.56,h*.69):b+=rect(0,i,w,5,'#5c5747')
    for py in (-16,h-1):b+=rect(-17,py,w+34,16,g('wood'))
    b+=rect(-15,-10,13,h+21,g('wood'))+rect(w+2,-10,13,h+21,g('wood'))
    return gr(b,x,y)
def desk(y):
    b=p(f'M0,{y+13} L1167,{y-69} 1440,{y-4} 1440,810 0,810Z',g('table'))
    for i in range(10):
        by=y+i*43;b+=l(0,by,1440,by-99,'#4c4437',2)+l(0,by+3,1440,by-96,'#aa8d68',1)
    b+=hatching(0,y,1440,810-y,440,['#c4a27b','#5c4c3a','#d5b084'])
    return b
def drawers(x,y,w,h,cols=4,rows=8):
    b=rect(-8,-10,w+19,h+22,'#393b32')+rect(-4,-4,w+9,h+8,g('wood'))
    cw=w/cols;ch=h/rows
    for j in range(rows):
        for i in range(cols):
            xx=i*cw+2;yy=j*ch+2
            b+=rect(xx,yy,cw-4,ch-4,R.choice(['#5d5040','#685844','#785e46','#654c39']),1)
            b+=l(xx+1,yy+1,xx+cw-7,yy+1,'#9c8260',1.2)
            b+=rect(xx+cw*.28,yy+ch*.35,cw*.32,ch*.29,'#302f29',1.2)
            b+=p(f'M{xx+cw*.35},{yy+ch*.45} q{cw*.07},{ch*.3} {cw*.14},0','none','#baa173',1.7)
            if R.random()<.8:b+=rect(xx+cw*.67,yy+ch*.28,cw*.14,ch*.28,'#ac9b75')
    return gr(b,x,y)
def proof(x,y,w,h,angle=0,dense=True):
    b=rect(3,4,w,h,'#4c4b3d')+rect(0,0,w,h,g('paper'))
    cols=max(4,round(w/11));rows=max(3,round(h/10))
    for j in range(cols):
        for k in range(rows):
            if R.random()<(.22 if dense else .58):continue
            xx=6+j*(w-14)/cols;yy=6+k*(h-12)/rows
            for n in range(R.randrange(2,4)):
                dx=R.uniform(0,3);dy=R.uniform(0,3);b+=l(xx+dx,yy+dy,xx+dx+R.choice([0,2.1,3.2]),yy+dy+R.choice([1,2.1,0]),'#626253',.7)
    return gr(b,x,y,1,angle)
def ray(x,y,a,bx,by):
    return p(f'M{x},{y} L{x+a},{y} L{bx+160},{by} L{bx-140},{by}Z','#f2ce8c',opacity=.085)
def globe_lamp(x,y,size=1):
    b=dot(0,38,192,156,g('light'))+l(0,-260,0,-22,'#2c3531',3)+rect(-9,-20,18,12,g('brass'),2)
    b+=p('M-7 -9 Q-18 -9 -28 3 L-46 16 Q-49 23 -44 24 L44 24 Q51 22 45 16 L29 4 Q15 -10 7 -9Z',g('iron'),'#3d4837',2)
    b+=dot(0,23,45,5,'#dbba79')+dot(0,25,30,3,'#fff0bd')+dot(0,29,8,6,'#ffecad')
    return gr(b,x,y,size)
def flywheel(x,y,rx,ry):
    b=''
    for z,c,sw in [(9,'#172a2b',10),(4,'#645f4b',10),(0,'#a18f65',5)]:
        b+=dot(x+z,y+4,rx,ry,'none',c,sw)
    for i in range(7):
        a=i*2*math.pi/7-.31;ax=math.cos(a);ay=math.sin(a)
        d=f'M{x+ax*6},{y+ay*8} Q{x+math.cos(a+.47)*rx*.5},{y+math.sin(a+.47)*ry*.5} {x+ax*rx*.95},{y+ay*ry*.95}'
        b+=p(d,'none','#253c38',10)+p(d,'none','#a0946f',3.1)
    b+=dot(x,y,13,20,g('brass'),'#263a32',2.2)+dot(x-1,y,5,9,'#34443a')
    return b
def press(x,y,z):
    # A manually powered platen press, seen from its operator's side.
    b=dot(4,141,205,44,g('shade'))
    b+=p('M-119 67 L-84 63 L-73 149 L-100 157 L-129 153Z',g('blackmetal'),'#253939',3)
    b+=p('M63 66 L104 61 L138 135 L126 143 L102 145 L86 115Z',g('blackmetal'),'#253939',3)
    b+=p('M-75 91 L76 82 L84 100 L-77 110Z',g('iron'),'#263b38',3)
    b+=p('M-112 82 C-134 61 -133 31 -121 12 L-93 -30 L-45 -118 Q-36 -138 -16 -141 L28 -138 Q52 -132 40 -100 L22 -57 L51 -31 L98 34 Q116 60 88 84 L-68 110 Q-95 110 -112 82Z',g('iron'),'#172b2a',4)
    b+=p('M-82 60 Q-107 54 -97 32 L-57 -40 Q-46 -55 -33 -39 L-4 -7 Q2 1 -11 9 L-43 17 L-54 50 Q-59 68 -82 60Z','#152c2d','#758170',2)
    b+=p('M-23 61 L-13 39 L26 17 L53 32 L70 59 L45 72 L-20 77Z','#172b2b','#788271',2)
    b+=p('M-105 51 Q-95 80 -72 83 L57 68','none','#9c9f81',2)
    for px,py in [(-102,61),(-63,-29),(-28,-109),(22,-104),(76,55),(-56,86),(32,76)]:
        b+=dot(px,py,5,5,g('brass'),'#213331',1.1)+l(px-2,py,px+2,py,'#6a634d',1)
    b+=p('M-46 -123 L4 -188 L54 -187 L82 -137 L58 -116 L15 -102Z',g('blackmetal'),'#233834',4)
    b+=p('M-9 -188 Q19 -212 63 -201 Q93 -196 79 -179 Q66 -167 19 -168 Q-18 -169 -9 -188Z',g('blackmetal'),'#a4a58f',3)
    for i in range(3):
        b+=p(f'M{-4+i*3} {-184+i*3} q48 13 76 -4','none','#65766c',1)
    b+=p('M-72 -66 L-70 -91 L40 -114 L53 -99 L50 -84Z',g('iron'),'#a4a78e',2.2)
    for i in range(3):
        b+=p(f'M{-64+i*2} {-86+i*6} L{39+i*2} {-106+i*6}','none','#233535',5)
    b+=p('M-60 -52 L51 -80 L98 -30 L-21 5Z','#77795e','#cdb88c',2.7)
    b+=p('M-37 -47 L46 -68 L77 -34 L-13 -10Z',g('paper'),'#bfae8a',1.2)
    for i in range(11):
        b+=l(-26+i*7,-43-i*1.72,-12+i*7,-23-i*1.73,'#918a70',1.2)
    b+=p('M-100 -43 L-51 -58 L-10 -3 L-67 15Z',g('wood'),'#302e27',3)+p('M-98 -44 L-65 9 L-14 -3','none','#cab387',2)
    b+=p('M-75 23 L-103 -54 L-111 -114','none','#243937',10)+p('M-76 21 L-102 -54 L-111 -114','none','#a5a485',2.6)
    b+=gr(rect(-5,-22,10,35,g('wood'),5),-113,-118,1,-9)
    b+=flywheel(93,16,50,83)+p('M92 17 L114 62 L132 60','none','#495449',7)+dot(136,60,10,5,'#a6814d')
    return gr(b,x,y,z)
def typecase(x,y,s=1,angle=0):
    w=235;h=103;b=rect(0,0,w,h,g('wood'))+rect(4,4,w-8,h-8,'#363b33')
    for j in range(5):
        for i in range(13):
            px=8+i*17;py=8+j*18
            b+=rect(px,py,13,13,R.choice(['#544f40','#514f44','#636050']))
            for k in range(R.randrange(1,5)):
                xx=px+R.uniform(.5,9);yy=py+R.uniform(1,9);b+=rect(xx,yy,3,4,R.choice(['#928d75','#ada48b','#798072']))
    return gr(b,x,y,s,angle)
def red_thread():
    return p('M1168 546 C1094 580 1175 596 1088 604 S1023 579 985 601 C919 646 853 632 791 678 S664 692 601 716','none','#41382f',4)+p('M1168 542 C1094 576 1175 592 1088 600 S1023 575 985 597 C919 642 853 628 791 674 S664 688 601 712','none','#b14f44',3)+dot(1167,542,5,5,'#d3aa79')
def books(x,y,count,scale=1):
    b=''
    for i in range(count):
        hh=R.randrange(23,38);ww=R.randrange(107,172);xx=R.randint(-8,7)
        b+=rect(xx,y,ww,hh,'#343a32',2)+rect(xx+3,y+3,ww-8,hh-7,'#b6ad8a')+rect(xx+3,y+2,12,hh-5,R.choice(['#795c46','#576e61','#53675d']))
        for k in range(3):b+=l(xx+15,y+6+k*4,xx+ww-8,y+6+k*4,'#958d71',.7)
        y+=hh-2
    return gr(b,x,0,scale)
def title():
    b=beams()+scenic_window(645,53,439,294)+drawers(-45,172,614,316,5,9)+drawers(1148,87,293,357,3,10)
    b+=rect(0,405,1440,28,g('wood'))+desk(553)
    b+=ray(796,114,144,1017,626)+dot(1005,526,445,251,g('light'))
    b+=books(566,446,3,.92)+typecase(605,579,1.18,-5)+press(1065,440,1.32)
    b+=proof(895,619,224,116,4)+proof(942,626,185,113,-7)+proof(1215,600,165,108,6)
    b+=red_thread()+globe_lamp(1198,57,1.33)
    return b
def printshop():
    b=beams()+scenic_window(102,85,350,256)+drawers(1040,105,369,341,4,10)+rect(0,436,1440,25,g('wood'))+desk(560)
    b+=globe_lamp(750,67,1.12)+dot(722,491,481,284,g('light'))+press(801,419,1.42)
    b+=typecase(92,616,1.1,-6)+typecase(1089,558,1.03,5)+proof(387,605,195,132,-6)+proof(436,640,183,120,4)
    b+=p('M635 614 Q744 586 820 617 T959 609 Q1003 586 1056 581','none','#b2594c',3)
    return b
def archive():
    b=beams()+scenic_window(793,58,357,282)+drawers(-25,64,558,369,7,10)+rect(535,46,221,407,'#42483c')
    for j in range(4):
        for i in range(7):
            x=546+i*28; y=82+j*91; hh=R.randrange(42,70);b+=rect(x,y+64-hh,19,hh,R.choice(['#72634d','#69735f','#8d886a','#5f6458']))
            b+=rect(x+4,y+75-hh,10,21,'#b5af8b')
        b+=rect(537,148+91*j,222,7,g('wood'))
    b+=desk(467)+globe_lamp(847,62,1.36)+dot(839,469,423,295,g('light'))
    b+=books(95,383,4,1.05)+books(1126,402,5,.96)
    # Open sewn ledger with a cloth-bound spine and page edges.
    b+=p('M395 438 Q526 413 743 446 Q887 390 1073 391 L1163 605 Q947 610 784 668 Q561 615 370 648Z','#554839','#323c33',4)
    for n in range(5):
        b+=p(f'M{401+n} {429+n*2} Q536 407 743 441 Q892 389 1070 387 L{1151+n} {595+n*2} Q947 600 784 {653+n*2} Q566 607 {378+n} {636+n*2}Z','#c1b18b','#908869',1)
    b+=p('M401 428 Q561 394 744 438 L781 648 Q568 595 382 631Z',g('paper'))+p('M744 438 Q903 383 1071 386 L1149 593 Q931 597 781 648Z',g('paper'))
    for j in range(2):
        for i in range(27):
            t=i/26
            if not j:x=415+t*310;y=429+(-18*math.sin(t*math.pi))+22*t;dx=-12+t*38
            else:x=762+t*292;y=432-48*t-9*math.sin(t*math.pi);dx=27+45*t
            b+=l(x,y+10,x+dx,y+170,'#a89a78',.63)
            for k in range(15):
                if R.random()<.22:continue
                xx=x+dx*(k+1)/17;yy=y+16+k*10
                for m in range(3):
                    ox=R.randrange(4);oy=R.randrange(4);b+=l(xx+ox,yy+oy,xx+ox+R.choice([.6,2,3]),yy+oy+R.choice([0,1.5,2]),'#675f51',1)
    b+=p('M826 442 q19 -8 41 -9 M907 529 q18 -8 31 -8 M545 537 q17 4 28 6','none','#a55d4c',2)
    b+=p('M754 436 C768 502 768 605 783 654 Q781 690 807 714 L802 689','none','#9b473b',4)
    b+=proof(147,609,119,97,-11)+p('M1014 601 L1202 494 L1215 493 L1208 505 L1026 608Z',g('wood'),'#3d392f',2)+p('M1014 601 L1028 600 L1026 608 L1004 614Z','#4a4a40')
    return b
def house(x,y,w,z=1,warm=False):
    hi=w*.44
    b=rect(w*.08,0,w*.85,hi, '#a09e82' if warm else '#879589')
    b+=rect(w*.11,hi*.75,w*.77,hi*.25,'#727562')
    for i in range(6):
        xx=w*(.1+.153*i); b+=rect(xx,0,max(3,w*.014),hi+2,g('wood'))
    for i in range(3):
        b+=lattice(w*(.135+i*.245),hi*.21,w*.17,hi*.41,3,2,lit=warm)
    b+=tiled_roof(-w*.01,-w*.103,w)
    b+=l(w*.06,hi,w*.94,hi,'#51584b',4)
    return gr(b,x,y,z)
def student(x,y,z,color,direction=1,books_on=True):
    # Modest button-front jacket, high collar, school cap, cloth satchel.
    b=dot(0,2,19,4,'#666957')
    b+=p('M-10 -47 L2 -47 L2 -22 L-3 -2 L-13 -2 L-10 -27Z',color)+p('M-2 -48 L12 -48 L12 -26 L18 -4 L9 -2 L-1 -24Z',color)
    b+=p('M-14 -5 Q-18 -3 -20 0 L-3 0 L-2 -5Z','#2d3833')+p('M9 -7 Q16 -6 22 -2 L23 0 L8 0Z','#2d3833')
    b+=p('M-5 -89 L5 -89 L7 -81 L12 -80 L16 -65 L12 -44 Q0 -40 -14 -45 L-11 -64 L-14 -75Z',color)
    b+=p('M-8 -82 L0 -77 L7 -82 L7 -87 L-7 -88Z','#adac93')+p('M-3 -75 L-1 -44','none','#788279',.9)
    for i in range(4):b+=dot(-2,-70+i*6,.85,.85,'#abac8f')
    b+=p('M-11 -78 Q-17 -74 -21 -54 L-13 -50 L-4 -68','none',color,6)+p('M9 -76 Q17 -68 17 -53 L12 -48','none',color,5)
    b+=dot(0,-96,9,12,'#b89b79')+p('M-9 -96 Q-13 -107 -3 -110 Q8 -112 10 -99 L11 -95 L6 -97 L4 -102 Q-2 -96 -9 -96Z','#38413a')
    b+=p('M-13 -103 Q-8 -113 3 -112 Q10 -112 12 -105 L8 -102 L-9 -101Z',color)+p('M-6 -102 L15 -103 L10 -99 L-2 -99Z','#36413b')
    if books_on:
        b+=p('M-8 -82 Q1 -66 10 -50','none','#96886a',2)+rect(4,-57,15,15,'#71694e',2)+l(5,-51,18,-52,'#a89b77',1)
    return f'<g transform="translate({x} {y}) scale({z*direction} {z})">{b}</g>'
def branches(x,y,z,flip=1):
    b=''
    def twig(px,py,length,angle,width,depth):
        nonlocal b
        ex=px+math.cos(angle)*length;ey=py-math.sin(angle)*length
        b+=p(f'M{px:.1f} {py:.1f}Q{(px+ex)/2+8:.1f} {(py+ey)/2-4:.1f} {ex:.1f} {ey:.1f}','none','#455851',width)
        if depth:
            twig(ex,ey,length*R.uniform(.53,.72),angle+R.uniform(.14,.49),width*.63,depth-1)
            twig(ex,ey,length*R.uniform(.54,.72),angle-R.uniform(.2,.47),width*.62,depth-1)
        else:
            for i in range(3):
                b+=dot(ex+R.randrange(-6,7),ey+R.randrange(-3,5),1.8,1.1,'#8a8e73')
    twig(0,0,120,1.10,18,5)
    return f'<g transform="translate({x} {y}) scale({z*flip} {z})">{b}</g>'
def school():
    b=rect(0,0,W,H,g('sky'))+mountain(-40,379,1520,268,'#87978c')+mountain(-40,408,1550,183,'#7e9185')
    b+=house(939,342,509,.83)+house(1120,347,390,.84)
    # Early twentieth-century two-storey school block with covered timber corridor.
    b+=p('M92 242 L972 218 L1004 510 L99 559Z','#b1ae90')+p('M36 244 L67 213 L801 161 L972 204 L994 221Z',g('roof'),'#526258',2)
    for i in range(75):
        xx=66+i*10.1; yy=212-i*.69;b+=l(xx,yy,xx-15,yy+24,'#879282',1)
    for row in range(2):
        for i in range(11):
            xx=128+i*77; yy=258+104*row-i*2.0
            b+=lattice(xx,yy,56,64,3,3,True)
    b+=p('M55 359 L965 331 L1009 349 L80 396Z',g('roof'),'#546252',2)
    for i in range(12):
        x=88+78*i;y=389-i*3.5;b+=rect(x,y,7,155,'#6e684e')+l(x+7,y,x+7,y+148,'#b4a987',1.3)
    b+=p('M0 511 L944 466 L1440 470 L1440 810 L0 810Z','#9a9b81')+p('M0 574 L882 472 L1005 472 L521 810 H0Z','#b2a588')
    for i in range(990):
        x=R.randrange(1440);y=R.randrange(496,810);b+=l(x,y,x+R.uniform(2,11),y-1,R.choice(['#818671','#b9ae8d','#a8a189']),.7)
    b+=student(758,544,.59,'#435b57')+student(795,546,.61,'#485b55',-1)+student(447,591,1.10,'#3c514c',-1)+student(492,601,1.19,'#4c6258')+student(923,656,1.56,'#3a4949')+student(988,665,1.61,'#48594e',-1)
    b+=branches(111,561,1.77)+branches(1210,537,1.25,-1)+p('M0 580 Q199 536 334 547','none','#626f5c',4)
    b+=gr(proof(0,0,45,36,-5,False),885,583,1)+gr(proof(0,0,45,31,17,False),1071,630,1)
    return b
def dawn():
    b=rect(0,0,W,H,g('dawn'))+dot(875,267,225,186,g('sun'))+dot(875,267,37,37,'#ffdfaa')
    b+=mountain(-90,423,1610,276,'#969783')+mountain(-25,440,1500,198,'#8a9180')+mountain(250,465,1300,139,'#84917e')
    b+=rect(0,441,W,369,'#9c9f88')+p('M824 420 L916 422 L1409 810 H12Z','#c5b89a')
    # Rooflines recede down either side of the narrow street.
    for i in reversed(range(6)):
        s=1-i*.12
        x=790-(1-i*.14)*772; y=440+i*2
        b+=house(x-44*s,y-91*s,405,s,True)
        b+=house(934+i*-11,y-83*s,481,s,True)
    b+=house(-176,368,584,1.35,False)+house(1080,350,490,1.31,True)
    for k in range(290):
        y=R.randrange(478,809);dist=(y-430)*1.87;x=R.uniform(862-dist,862+dist)
        b+=p(f'M{x:.1f} {y} l{R.randrange(4,18)} -1 6 1','none',R.choice(['#b7a98c','#a7a58b','#d1bd96']),1)
    b+=student(763,526,.60,'#53655b')+student(818,525,.56,'#6a7568',-1)+student(856,509,.42,'#637264')
    b+=student(1039,619,1.03,'#475950')+student(1104,649,1.25,'#5a6553',-1)
    # Broadsheets rising over the street catch the first sunlight.
    for xx,yy,ss,ang in [(616,342,.37,-27),(778,270,.31,21),(850,333,.22,-15),(986,200,.56,30),(1154,226,.43,-11),(1243,319,.28,29),(964,428,.29,-21),(643,431,.30,17)]:
        b+=gr(proof(0,0,79,49,0,False),xx,yy,ss,ang)
    b+=branches(-30,584,2.21)+branches(1429,551,1.65,-1)
    b+=dot(919,418,292,180,g('light'))
    return b
def atmosphere(name):
    b=''
    for i in range(175 if name not in ('school','dawn') else 45):
        x=R.randrange(W);y=R.randrange(H);v=R.uniform(.3,1.7)
        b+=op(dot(x,y,v,v*.83,'#f3d397'),R.uniform(.14,.54))
    return b
def render(name,fn):
    R.seed(2026+sum(ord(c) for c in name))
    body=fn()+atmosphere(name)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{body}</svg>'
    with tempfile.TemporaryDirectory() as td:
        tmp=Path(td);(tmp/'art.svg').write_text(svg)
        subprocess.run(['inkscape',str(tmp/'art.svg'),'--export-type=png','--export-filename='+str(tmp/'art.png')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        pixels=np.asarray(Image.open(tmp/'art.png').convert('RGB')).astype('float32')
    rng=np.random.default_rng(4848+ord(name[0])); y,x=np.mgrid[:H,:W]
    # Low-frequency fibers and slanted fine hatch create an aged, ink-on-paper
    # finish while maintaining contrast in the interactive screen's focal area.
    fibers=rng.normal(0,1,(H,65)).astype('float32')
    pulse=np.asarray(Image.fromarray(fibers).resize((W,H),Image.Resampling.BICUBIC))
    noise=rng.normal(0,1.6,(H,W))+.85*pulse
    fine=np.where((x+2*y)%9==0,-1.4,0)+np.where((2*x+y)%31==0,-1,0)
    deep=name in ('title-river','print','archive-historical')
    v=1-(.26 if deep else .18)*((x-W*.53)/(W*.68))**2-.15*((y-H*.48)/(H*.66))**2
    if name=='title-river':
        t=np.clip((x-95)/740,0,1);v*=.55+.45*(t*t*(3-2*t))
    px=pixels*v[:,:,None]+(noise+fine)[:,:,None]
    Image.fromarray(np.clip(px,0,255).astype('uint8')).save(OUT/(name+'.webp'),quality=93,method=6)
    print(name,flush=True)
if __name__=='__main__':
    for key,fn in [('title-river',title),('print',printshop),('school',school),('archive-historical',archive),('dawn',dawn)]:
        render(key,fn)
