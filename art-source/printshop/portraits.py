"""Draw the two fictional character plates for the case archive.
Run python portraits.py from this folder, or pass a destination after the filename.
"""
from pathlib import Path
import math
import random
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image
sys.dont_write_bytecode=True
from render import rect,dot,p,l,gr,op,gradient,rg,g

out=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[2]/'dist/assets'
out.mkdir(parents=True,exist_ok=True)
rng=random.Random(12019)
defs=gradient('plate',[(0,'#19383e'),(47,'#47645f'),(100,'#182f35')])+gradient('skin',[(0,'#e4ba8a'),(25,'#f3cfa0'),(64,'#e0b387'),(91,'#b88368'),(100,'#9f755f')])+gradient('skin2',[(0,'#ecc49c'),(28,'#e5bb96'),(68,'#d3a181'),(97,'#a37764')])+gradient('papercoat',[(0,'#c2c2a5'),(28,'#e3dcc0'),(59,'#c0bda2'),(100,'#777f72')])+gradient('hair',[(0,'#252e2d'),(34,'#3d4540'),(60,'#212d2e'),(100,'#16282b')])+gradient('jadecoat',[(0,'#98a79a'),(22,'#7d9890'),(70,'#4b716e'),(100,'#304e52')])+gradient('red',[(0,'#cd7c65'),(60,'#aa5749'),(100,'#85443f')])+gradient('folder',[(0,'#d3b888'),(50,'#b7a07b'),(100,'#8e846d')])+rg('aura',[(0,'#d4b583',.55),(60,'#9c9f7b',.29),(100,'#96a181',0)])
ink='#3b4540';thin='#8b725e'
def clipped(id,outline,content):
    return f'<defs><clipPath id="{id}">{p(outline,"white")}</clipPath></defs><g clip-path="url(#{id})">{content}</g>'
def etching(density=70,ang=0,col='#7d8573',opacity=.48):
    lines=''
    for _ in range(density):
        x=rng.randrange(70,506);y=rng.randrange(90,720);w=rng.uniform(3,18)
        lines+=p(f'M{x} {y} l{w} {w*(.72+ang)}','none',col,rng.uniform(.65,1.15),opacity*rng.uniform(.6,1))
    return lines
def base(id):
    b=rect(0,0,560,680,g('plate'))+dot(295,270,256,247,g('aura'))
    for i in range(370):
        t=rng.random()*math.pi*2;rr=rng.uniform(135,350);x=278+math.cos(t)*rr;y=310+math.sin(t)*rr
        ln=rng.uniform(5,21);b+=op(l(x,y,x+math.cos(t)*ln,y+math.sin(t)*ln,'#bfae86',rng.uniform(.5,1.6)),rng.uniform(.14,.42))
    # Border lines and registration marks echo a hand-pulled plate.
    for i in range(3):
        b+=p(f'M{18+i*4} {51-i*3}V{26+i*3}H{51-i*2} M{509+i*2} {26+i*3}H{542-i*4}V{51-i*3} M{18+i*4} {631+i*3}V{654-i*3}H{53-i*2} M{509+i*2} {654-i*3}H{542-i*4}V{631+i*3}','none','#ac9f79',1.15)
    return b
def braid(x,y,s,slant):
    b=''
    for i in range(8):
        yy=i*11;ww=14-i*.88;dx=math.sin(i*.91)*2.6+i*.4
        b+=gr(p(f'M{-ww*.66} 0 Q{-ww*1.35} 7 1 19 Q{ww*.97} 13 {ww} 3 Q3 8 {-ww*.66} 0Z',g('hair'),'#273531',1.3)+p(f'M{-ww*.58} 3 Q{-ww*.97} 8 0 14 M{ww*.69} 5 q-3 4 -6 5','none','#5b6154',1.4),dx,yy)
    b+=p('M-4 88 Q0 86 7 91 L8 96 L0 100 L-6 95Z',g('red'))+p('M1 97 Q-9 105 -8 119 L0 113 L2 117 L7 98Z',g('red'))
    return gr(b,x,y,s,slant)
def eye(x,y,scale=1,tall=1):
    # Single-lidded eyes. Narrow dark upper lash and a tiny reflected light.
    b=p('M-16 2 Q-5 -8 6 -5 Q12 -4 16 0 Q7 6 -2 6 Q-10 6 -16 2Z','#eddfba')+p('M-15 2 Q-4 -7 7 -4 Q12 -3 16 0','none','#3f4037',2.3)+dot(1,0,4.6,4.9,'#443e32')+dot(.8,.4,2.5,2.7,'#2a302b')+dot(2.2,-1.5,1.25,1.25,'#f3e0b7')+p('M-10 5 Q-1 8 9 4','none','#af866c',1.1)+p('M-13 -4 Q-4 -10 7 -8','none','#b78f73',1.0)
    return f'<g transform="translate({x} {y}) scale({scale} {scale*tall})">{b}</g>'
def face(older):
    # Three-quarter face; the right contour turns away from the lamp.
    facepath='M-78 -26 Q-70 -83 -34 -98 Q23 -118 61 -84 Q85 -61 84 -23 L80 18 Q78 56 58 82 Q42 105 11 118 Q-11 114 -37 98 Q-57 85 -69 55 Q-79 28 -78 -26Z'
    if not older:facepath='M-80 -27 Q-73 -85 -28 -96 Q26 -105 62 -78 Q86 -55 84 -15 L82 29 Q80 67 60 86 Q43 105 13 112 Q-16 107 -39 93 Q-65 77 -73 50 Q-80 23 -80 -27Z'
    b=p(facepath,g('skin2' if older else 'skin'),'#715e4e',2)
    b+=p('M67 -67 Q93 -35 76 27 Q70 45 65 71 Q55 96 21 112 Q41 104 55 89 Q66 72 66 49 Q75 30 71 15 Q80 -18 67 -67Z','#af8068',opacity=.43)
    b+=p('M-49 48 Q-32 33 -14 40 Q-21 52 -38 55Z','#d79778',opacity=.23)+p('M38 35 Q53 27 67 33 Q63 45 49 48Z','#c98a72',opacity=.27)
    b+=p('M-61 -7 Q-43 -17 -25 -13 Q-19 -12 -15 -9 Q-38 -14 -59 -4Z','#5b5243')+p('M23 -12 Q40 -23 59 -19 L65 -16 Q44 -18 25 -8Z','#5b5142')
    b+=eye(-37,8,1.06,1.0 if not older else .9)+eye(43,0,.88,.98 if not older else .93)
    b+=p('M7 10 Q6 24 13 34 Q18 39 12 43','none','#b38970',1.55)+p('M1 45 Q7 49 16 44 M20 40 q4 1 5 3','none','#996f5d',1.35)
    if older:
        b+=p('M-5 69 Q4 67 8 67 Q14 63 25 64 Q14 71 -1 72Z','#a36e60')+p('M-5 69 Q8 71 25 64','none','#7e5a4e',1.25)
    else:
        b+=p('M-7 66 Q4 65 8 65 Q13 61 25 61 Q17 70 4 71Z','#ad7460')+p('M-7 66 Q6 69 25 61','none','#845a4a',1.25)
    b+=p('M0 77 Q12 79 21 72','none','#c68f76',1.1)
    # Short intentional contour strokes along the jaw and temple.
    for i in range(9):b+=p(f'M{65+i*.7} {45+i*2} l-3 4','none','#987962',.8,.47)
    for i in range(5):b+=p(f'M{-67+i*2} {46+i*4} l3 2','none','#ad836a',.7,.53)
    return b
def head(older):
    b=''
    if older:
        b+=p('M-95 -19 Q-102 -108 -34 -128 Q44 -153 89 -93 Q108 -60 99 -4 Q93 41 113 73 Q86 92 66 80 Q63 58 50 26 L-62 41 Q-69 62 -63 82 Q-88 86 -107 74 Q-97 52 -95 -19Z',g('hair'),'#273330',3)
    else:
        b+=p('M-89 14 Q-102 -45 -70 -92 Q-43 -133 13 -128 Q66 -127 89 -77 Q107 -34 87 18 Q78 51 65 62 L-66 63Z',g('hair'),'#2e3b35',3)
        b+=braid(-81,42,1.08,10)+braid(82,36,.98,-14)
    b+=p('M-30 84 Q-19 126 -37 138 L5 140 L39 127 Q30 113 40 91Z',g('skin2' if older else 'skin'),'#90715c',1.7)+p('M-20 111 Q5 128 31 107 L30 122 Q5 140 -20 126Z','#a78068',opacity=.60)
    b+=p('M-74 14 Q-91 -4 -94 19 Q-93 42 -76 53 Q-66 53 -68 40Z',g('skin2' if older else 'skin'),'#977862',1.8)+p('M-86 18 Q-78 15 -75 31 Q-84 23 -81 35','none','#ae856e',1.5)
    b+=face(older)
    if older:
        front='M-92 19 Q-102 -36 -83 -77 Q-60 -131 8 -128 Q62 -130 89 -83 Q108 -50 92 -13 Q83 6 82 26 Q72 5 74 -16 Q67 -40 51 -61 Q16 -27 -18 -26 Q-9 -33 -2 -47 Q-32 -18 -58 -13 Q-46 -25 -43 -39 Q-64 -26 -68 -1 Q-73 11 -79 19Z'
    else:
        front='M-90 23 Q-102 -20 -81 -67 Q-59 -126 -3 -129 Q65 -138 89 -72 Q106 -28 83 19 Q80 -11 64 -28 Q34 -49 16 -88 Q-4 -56 -32 -44 Q-59 -33 -75 -4 L-75 18Z'
    b+=p(front,g('hair'),'#283631',2.5)
    if older:
        for i in range(12):
            b+=p(f'M{75-i*3.4} {-78-i*2.3} Q{40-i*2.5} {-101+i*2.0} {-3-i*4.8} {-43+i*1.4}','none','#707568',rng.uniform(.55,1.25),.66)
        for i in range(8):b+=p(f'M{77+i*1.6} {-79+i*4} Q{99+i} -18 {80+i*2} {13+i*4}','none','#627066',1,.65)
    else:
        for i in range(13):
            b+=p(f'M{15-i*.7} {-111-i*.77} Q{-10-i*1.4} {-93+i*1.4} {-39-i*2.8} {-51+i*1.7} Q{-72-i} {-35+i*1.7} {-75-i} {-14+i*2}','none','#758073',rng.uniform(.55,1.12),.65)
        for i in range(11):b+=p(f'M{21+i*1.6} {-116+i*.3} Q{34+i*1.6} {-72+i*.3} {68+i*1.4} {-46+i*1.1} Q{87+i} {-30+i*1.6} {82+i*.6} {-9+i*1.2}','none','#69796c',rng.uniform(.5,1.2),.65)
    return b
def coat(older):
    c='jadecoat' if older else 'papercoat'
    d='M201 323 Q229 310 243 293 L273 304 L305 297 Q322 313 337 317 L385 339 Q407 347 419 376 L451 459 Q466 503 493 571 L483 680 H45 Q41 615 65 551 L98 452 Q110 394 135 367 Q152 345 201 323Z'
    b=p(d,g(c),'#3e4d45',3.6)+clipped('coat',d,etching(1250,-1.7,'#435d52' if older else '#7d8577',.36))
    b+=p('M130 384 Q121 437 128 467 Q103 478 96 504 Q102 455 118 403Z','#546c5e',opacity=.41)
    b+=p('M201 324 L239 291 Q250 311 278 335 L254 360Z','#d6cfb2' if older else '#eeead0','#697c6e',1.7)
    b+=p('M277 332 Q297 315 310 294 L327 308 Q308 338 269 368 L262 386 L250 372Z','#e3dabc' if older else '#f1e9ce','#738172',1.8)
    b+=p('M232 311 L264 337 M252 366 Q251 374 249 385 M307 310 Q292 333 278 343','none','#99a18b',1.4)
    if not older:
        b+=p('M264 367 Q279 355 291 364 L294 371 Q279 374 264 371 Q259 379 247 380 L247 374Z','#8e6653','#776452',1)
        b+=p('M270 371 Q287 395 307 403 L299 411 Q283 405 266 376Z','#947363')+p('M264 371 Q258 395 263 408 L255 412 Q249 395 258 372Z','#9b7761')
    else:
        for i in range(3):b+=dot(267,388+i*29,3.8,4,'#746c52','#535e51',.9)+dot(266,387+i*29,1,1,'#e1c990')
    for dline in ['M143 390 Q156 434 163 446','M143 409 Q141 447 122 471','M357 347 Q373 376 368 411','M374 365 Q384 404 393 422','M101 544 Q118 524 146 519','M107 552 Q129 537 151 533','M338 572 Q331 609 353 659','M329 596 Q320 633 328 661','M204 568 Q213 614 202 671']:
        b+=p(dline,'none','#667968' if not older else '#4a675e',1.6,.8)
    return b
def hand_sorts():
    b=''
    # Forearm and four folded fingers support a nicked piece of metal type.
    b+=p('M112 481 Q109 455 121 439 Q134 421 148 416 L175 413 L197 405 Q209 397 219 400 Q228 404 223 413 L210 425 L233 418 Q245 414 251 423 Q253 430 246 438 L235 447 Q240 452 231 461 L214 474 Q196 490 174 492 Q162 495 154 504 L132 516Z',g('skin'),'#8d715b',2.1)
    b+=p('M147 418 Q158 403 169 397 L188 389 Q200 382 208 387 Q213 394 201 402 L185 411','none','#886e59',2.3)+p('M147 421 Q146 404 159 397 L184 382 Q191 378 198 381 Q204 386 195 395 L175 410Z',g('skin'),'#8d715b',1.55)
    for d in ['M191 420 Q206 416 219 409','M188 439 Q205 436 230 427','M192 455 Q209 451 235 440','M198 467 Q213 462 224 455','M159 476 Q149 462 154 454','M138 442 Q150 433 159 430']:
        b+=p(d,'none','#b28a70',1.45)
    for xx,yy,a in [(193,387,-24),(214,405,-22),(239,425,-9),(231,442,-20)]:
        b+=gr(p('M-5 0 Q-5 -5 2 -4 Q7 -3 7 -1 Q1 4 -5 2Z','#585951',opacity=.81),xx,yy,1,a)
    b+=p('M175 411 L178 381 L192 371 L207 378 L202 408 L190 416Z','#677268','#414d45',1.6)+p('M178 381 L192 371 L207 378 L191 388Z','#bac0ac','#4e6053',1.2)+p('M181 382 L192 375 L201 379 L192 384Z','#59665b')+p('M187 380 L194 377 M191 377 l3 4','none','#c2bda2',.95)+p('M190 389 L187 411','none','#acaf99',1.2)
    b+=p('M85 507 Q103 493 121 463 Q132 482 157 498 L142 526 Q128 540 120 568 Q101 596 73 578 Q45 553 85 507Z',g('papercoat'),'#6a7868',2.5)+p('M114 471 Q131 491 152 501 L146 512 Q125 503 109 483Z','#e2dcc0','#929b81',1.4)
    return b
def folder_hand():
    b=p('M189 465 L370 408 L441 604 L256 667Z',g('folder'),'#685f4a',3)
    b+=p('M191 455 L364 404 L371 411 L193 471Z','#ded1ac','#7d7761',1.2)+p('M188 462 L367 410 L430 596 L247 654Z',g('folder'),'#776e55',1.8)
    b+=p('M201 488 Q299 451 375 441 M200 491 Q285 462 375 444','none','#a45245',2.9)
    b+=dot(287,465,7,7,'#ab8260','#766948',1.5)+p('M290 466 Q306 446 313 453 Q315 462 290 466 Q274 465 271 457 Q269 452 274 454 Q282 457 290 466 L311 478 M290 466 Q282 478 278 488','none','#9e5548',2.5)
    b+=p('M386 532 Q378 511 358 503 L340 491 Q330 485 325 491 Q319 498 329 507 L345 520 L317 513 Q308 511 305 517 Q300 523 313 528 L335 538 L303 528 Q294 527 293 533 Q290 539 304 545 L331 557 Q306 549 302 548 Q292 547 295 554 Q302 563 329 576 Q347 584 361 581 Q381 578 392 563Z',g('skin2'),'#8a715e',1.9)
    for d in ['M341 512 q14 7 18 14','M312 525 q7 4 17 5','M303 540 q11 6 22 9','M337 570 q14 6 24 5']:
        b+=p(d,'none','#af8772',1.2)
    b+=p('M383 524 Q400 524 410 543 L437 581 Q442 607 416 620 Q389 632 374 612 L357 582 Q379 565 383 524Z',g('jadecoat'),'#50645a',2.8)+p('M379 535 Q385 535 392 539 Q392 568 368 589 L361 580 Q379 563 379 535Z','#99a695','#64796b',1.4)
    return b
def compose(name):
    older=name=='dajeong'
    b=base(name)
    b+=coat(older)
    # Neck and its descending collar are interleaved with the front braid.
    b+=gr(head(older),276,212,.95 if older else .92,-3 if older else 1)
    b+=p('M202 325 L237 294 Q245 313 275 336 L256 353Z','#d2d2b7' if older else '#e6e3c6','#8a9882',1.3)
    b+=p('M275 337 L306 295 L320 307 Q303 330 268 361 L262 367 L254 356Z','#e2d9ba' if older else '#f0e8cd','#91a08b',1.4)
    b+=folder_hand() if older else hand_sorts()
    return b
for name in ('eunseo','dajeong'):
    rng.seed(12019 if name=='eunseo' else 1945)
    body=compose(name)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="560" height="680" viewBox="0 0 560 680"><defs>{defs}</defs>{body}</svg>'
    with tempfile.TemporaryDirectory() as td:
        q=Path(td);(q/'plate.svg').write_text(svg)
        subprocess.run(['inkscape',str(q/'plate.svg'),'--export-width=700','--export-filename='+str(q/'plate.png')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        px=np.asarray(Image.open(q/'plate.png').convert('RGB')).astype(float)
    h,w=px.shape[:2];y,x=np.mgrid[:h,:w];noise=np.random.default_rng(1123).normal(0,2,(h,w));sh=1-.17*((x-w*.50)/(w*.63))**2-.13*((y-h*.45)/(h*.7))**2
    px=px*sh[:,:,None]+(noise+np.where((x+2*y)%11==0,-1.1,0))[:,:,None]
    Image.fromarray(np.clip(px,0,255).astype('uint8')).save(out/(name+'.webp'),quality=94,method=6)
