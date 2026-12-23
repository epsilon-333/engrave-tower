import sys; sys.path.insert(0,'/home/user/engrave-tower/tools')
from mobgrid import *
from PIL import Image
# 자세: i 서기 0/1 · r 걷기 0..3 · w 준비 · s 치기
F=['i0','i1','r0','r1','r2','r3','w','s']
def legs(c,x,y,f,g,dx,step=2):      # 두 다리: 걷기면 앞뒤로 한 발씩 뗀다
    a,b={'r0':((-step,0),(step,0)),'r1':((0,0),(0,-1)),'r2':((step,0),(-step,0)),'r3':((0,-1),(0,0)),'s':((-1,0),(2,0)),'w':((-1,0),(1,0))}.get(f,((0,0),(0,0)))
    c.part(g,x+a[0],y+a[1],False); c.part(g,x+dx+b[0],y+b[1],False)
def bob(f): return {'i1':1,'r1':-1,'r3':-1,'w':1,'s':1}.get(f,0)
def lean(f): return {'w':-2,'s':3}.get(f,0)

def goblin(f):
    c=Cv(pal=dict(a='2f6b3a',b='56a03e',c='8ccb4e',y='ffe04a',w='fdf7ed',d='5a3222',e='8f5a30',f='c08a4a',r='c8402c',s='7c8a9a',t='c8d4dc'))
    b,l=bob(f),lean(f); X,Y=22+l,22+b
    legs(c,21+l//2,35,f,'aa\naa\naa\naab',5)
    c.part('.aeeeeee.\n.deeeeee.\n.dfffyff.\n.deeeeee.\n..dee.ee.',X-2,Y+9)
    if f=='s': c.part('bbbbb\nbbbbb',X+5,Y+10)
    elif f=='w': c.part('bb\nbb\nbb',X-4,Y+8)
    else: c.part('bb\nbb\nbb\ncc',X+(-3),Y+10)
    # 칼
    if f=='s': c.part('f.......\nfttttttt\nfsssssss\nf.......',X+10,Y+9)
    elif f=='w': c.part('.tt....\ntts....\n.tts...\n..tts..\n...tts.\n....tsf\n.....ff',X-10,Y+2)
    else: c.part('.t\nts\nts\nts\nts\nff\n.e',X+8,Y+5); c.part('bb\nbb',X+8,Y+11)
    c.part('''
...rrrrrrr...
..rrrrrrrrr..
bb.bbbbbbbb.b
abbbbbbbbbbbb
.abbyybbyybb.
..abyy#by#b..
..abbbbbbbb..
..aabwbbwbb..
...aabbbbb...'''.replace('yy#by#','y#bby#'),X-4,Y)
    return c.out()

def skel(f):
    c=Cv(pal=dict(a='b8a890',b='f4ecd8',r='e04030',i='6e7c8c',j='a4b4c0',k='465260',o='a05a30',d='6c2430',e='a83a3c',s='8896a4',t='d8e2e8'))
    b,l=bob(f),lean(f); X,Y=22+l,17+b
    legs(c,22+l//2,34,f,'b\nb\nb\nb\nbb',4)
    c.part('.bbbbbb.\n##bbbb##\n.bb#bb#b\n##bbbb##\n.ab#bb#b\n###bb###\n.abbbbbb\n.eeeeee.\n..de.ee.',X-1,Y+10)
    if f=='s': c.part('bbbbbb',X+6,Y+12); c.part('o........\nottttttt.\nosssssssj\no........',X+12,Y+11)
    elif f=='w': c.part('b\nb\nb\nb',X-3,Y+8); c.part('tt.....\ntst....\n.tst...\n..tst..\n...tst.\n....tso\n.....oo',X-10,Y+1)
    else: c.part('b\nb\nb\nb',X-2,Y+11); c.part('b\nb\nb',X+8,Y+11); c.part('.t.\n.ts\n.ts\n.ts\n.ts\n.ts\n.ts\nooo\n.o.',X+9,Y+5)
    c.part('''
...jjjjjj...
..ijjjjjjj..
.iiiiiiiiii.
.kkkkkkkkkk.
.abbbbbbbbb.
.ab###bb###.
.ab#r#bb#r#.
.abbbb#bbbb.
.aabbbbbbb..
..a#b#b#b...'''.replace('.kkkkkkkkkk.','.ikkkkkkkkk.'),X-3,Y)
    return c.out()

def orc(f):
    c=Cv(pal=dict(a='3c5a2c',b='6c943c',c='98bc50',w='fdf7ed',r='f04838',h='3a2420',d='4c2c20',e='7c4a2c',f='b07840',i='5c6874',j='a0aeb8',k='dce6ea',m='b83828'))
    b,l=bob(f),lean(f); X,Y=20+l,15+b
    legs(c,20+l//2,33,f,'dee\ndee\ndee\ndee\ndddd',7)
    c.part('.abbbbbbbb.\nabbbbbbbbbb\nabfbbbbbbbb\nabbfbbbbbbb\nabbbfbbbbb.\n.eeeeffeee.\n.dmmmmmmme.\n..mm.mm.m..',X-1,Y+11)
    ax='.jjj.\nijjjk\nijjjk\nijjjk\n.fjj.\n.f...\n.f...\n.f...\n.f...\n.f...\n.f...'
    if f=='s': c.part('bbbbbb\nbbbbbc\nabbbbb',X+8,Y+12); c.part('........iii.\n.......jjjjj\neffffffjjjjj\n.......jjjjj\n.......kkkkk\n........kkk.',X+13,Y+11)
    elif f=='w': c.part('bbb\nbbb\nbbb\nabb',X-4,Y+9); c.part('.jjj......\njjjjj.....\nkjjjjj....\nkkjjjf....\n.kkjf.f...\n..k....f..\n........f.\n.........f',X-13,Y+2)
    else: c.part('bb\nbb\nbb\nbb\nab',X-3,Y+13); c.part(ax,X+11,Y+4); c.part('bbb\nbcb\nabb',X+9,Y+14)
    c.part('''
....hh......
...hhhh.....
.bbbbbbbbbb.
.abbbbbbbbb.
.abhhhbbhhb.
bab#r#bb#r#.
aabbbbbbbbb.
.aabbbbbbbb.
.abw##.##wb.
.aawbbbbbwb.
..aabbbbbb..'''.replace('##.##','#####').replace('#####w','###w').replace('abw###wb','abw####wb'),X-1,Y)
    return c.out()

def golem(f):
    c=Cv(pal=dict(a='4c4650',b='7c7680',c='aaa6a8',d='d4d2cc',g='4c8a3c',h='84bc48',o='ff9a2c',y='ffe070'))
    b,l=bob(f),lean(f); X,Y=18+l,8+b
    legs(c,18+l//2,28,f,'abbbb\nabbbb\nabbbb\nabbbb\nabbbb\nabbbb\naabbb\naaaaa',9)
    c.part('.bbbbbbbbbbbbb.\nabbbbbbbbbbbbbb\nabbbb##o##bbbbb\nabbb##oyo##bbbb\nabbbb##o##bbbbb\naabbbb###bbbbb.\n.aabbbbbbbbbb..\n..aaabbbbbb....',X-1,Y+13)
    arm='.hhhhh.\nghhhccc\nabbcccc\nabbbbbb\naabbbbb\n.abbbb.\n.abbbb.\nabbbbcc\nabbbbcc\nabbbbbb\nabbbbbb\naabbbbb\n.aaaaa.'
    if f=='s':
        c.part(arm,X-8,Y+9); c.part('.cccccccc..cccc.\nbbbbbbbbbbccccccc\nabbbbbbbbbbbbbbbb\naabbbbbbbbbbbbbbb\n.aaaaaaaa.abbbbbb\n...........aaaaa.',X+11,Y+12)
    elif f=='w': c.part(arm,X-8,Y+10); c.part('.ccccc.\nbbbcccc\nabbbbcc\nabbbbbb\naabbbbb\n.abbbb.\n.abbbb.\n.abbbb.\nabbbbbb\nabbbbbb\n.aaaaa.',X+13,Y-3)
    else: c.part(arm,X-8,Y+9); c.part(arm.replace('h','c').replace('g','b'),X+15,Y+9)
    c.part('''
..hhhhh......
.ghhhhhccccc.
.gbhbbbbbbccc
abbbbbbbbbbbb
abb###bb###bb
abb#yybb#yybb
abbbbbbbbbbbb
aabb######bb.
.aabbbbbbbb..'''.replace('#yy','oyy').replace('###bb###','###bb###'),X+1,Y+4)
    return c.out()

def raptor(f):
    c=Cv(pal=dict(a='1f5c40',b='38985a',c='74c868',t='e8d8a0',s='184838',r='f05a30',o='ffa040',w='fdf7ed',y='ffd83c',m='8c2030'))
    b,l=bob(f),lean(f); X,Y=16+l,19+b
    legs(c,11+l//2,30,f,'bbb.\nabb.\nabb.\n.ab.\n.ab.\n.ttt',5,3)
    c.part('''
s................
bs..............
bbs....s..s..s.....
abbbb.bsbbsbbsbb..
.abbbbbsbbsbbsbbbb
..aabbbbbbbbbbbbbb
....aabbbbbbbbbbbb
......aattttttttt.
........attttttt..'''.replace('bs......','bs......'),X-12,Y+3)
    c.part('bb.\n.bt\n..t',X+5,Y+11)
    hy=Y-6+(3 if f=='s' else 0); hxx=X+4+(4 if f=='s' else -1 if f=='w' else 0)
    c.part('.bbb\nabbb\nabbb\nabbb\nabbb\nabtt\nabtt',hxx-1,hy+6,False)
    if f in('w','s'):
        c.part('''
.rr...........
rroo.bbbb.....
.rrobbbbbbbb..
..rabb##bbbbbb
...abby#bbbbbb
...abbbbbbbbbb
...abb#w#w#w#w
...abbmmmmmm..
...abbbw#w#w#.
....tttttttt..'''.replace('#w#w#w#w','w.w.w.w.').replace('bw#w#w#.','bw.w.w..').replace('.mmmmmm','mmmmmmm'),hxx-2,hy)
    else:
        c.part('''
.rr...........
rroo.bbbb.....
.rrobbbbbbbb..
..rabb##bbbbbb
...abby#bbbb#b
...abbbbbbbbbb
...abb########
....ttttttttt.''',hxx-2,hy)
    return c.out()

def slime(f):
    c=Cv(pal=dict(a='1c6c54',b='34ac5c',c='78dc68',d='d8f890',w='fdf7ed',g='4c8a3c',r='f0584c',t='f4e8c8'))
    base={'i0':(18,13),'i1':(20,12),'r0':(20,11),'r1':(16,16),'r2':(16,15),'r3':(20,11),'w':(22,9),'s':(16,17)}[f]; up={'r1':4,'r2':2,'s':3}.get(f,0); w,h=base; x0=24-w//2+(4 if f=='s' else 0); y0=39-h-up; q={}
    for j in range(h):
        cut=max(0,[3,2,1][j] if j<3 else 0) if j<3 else 0
        if j==h-1: cut=1
        for i in range(cut,w-cut):
            q[x0+i,y0+j]='a' if i<cut+2+(j>h-4) or j>=h-2 else 'c' if j<2 and i>w*.4 else 'b'
    c.put(q,False); ex=x0+w-9; ey=y0+max(3,h//2-2); c.part('##..##\n##..##\n##..##',ex,ey,False); c.part('w...w',ex,ey,False)
    if f in('w','s'): c.part('######\n#w##w#',ex,ey+4,False)
    else: c.part('##',ex+2,ey+4,False)
    c.part('dd\nd.',x0+4,y0+2,False); c.part('..rrrr..\n.rtrrtr.\nrrrrrrrr\n..tttt..\n...tt...',x0+w//2-6,y0-4)
    return c.out()
M=[goblin,skel,orc,golem,raptor,slime]
if __name__=='__main__':
    import json,os; import monstyle
    from PIL import ImageDraw,ImageFont
    R='/home/user/engrave-tower/public/assets/custom/'
    pl=[p for _,p in monstyle.players()]; Z=4; W,H=64,50; im=Image.new('RGBA',(W*6+30,H*len(M)),(104,128,92,255))
    for j,(m,o) in enumerate(zip(M,['Goblin','Skeleton','OrcRaider','RockGolem','Raptor','MossSlime'])):
        y=j*H; q=pl[j%len(pl)]; q=q.crop(q.getbbox()); im.alpha_composite(q,(6,y+42-q.height))
        d=json.load(open(f'/home/user/engrave-tower/tools/sprites/m3_{o}.json'))[f'u_m3{o}']; s=Image.open(R+f'm3_{o}.png').convert('RGBA').crop((0,0,d['w'],d['h'])); s=s.crop(s.getbbox()); im.alpha_composite(s,(34,y+42-s.height))
        for i,f in enumerate(['i0','r0','r1','w','s']): g=m(f); im.alpha_composite(g,(86+i*W,y+2),(0,0,64,48)) if 86+i*W+64<=im.width else im.alpha_composite(g.crop((0,0,im.width-86-i*W,48)),(86+i*W,y+2))
    im.resize((im.width*Z,im.height*Z),0).convert('RGB').save('/tmp/six.png')
    # 움직임 GIF
    seq=['i0','i0','i1','i1','r0','r1','r2','r3','r0','r1','r2','r3','w','w','w','s','s','i0']; fr=[]
    for f in seq:
        g=Image.new('RGBA',(64*3,96),(104,128,92,255))
        for j,m in enumerate(M): g.alpha_composite(m(f),(j%3*64,j//3*48))
        fr.append(g.resize((64*3*4,96*4),0).convert('RGB').quantize(128,dither=0))
    fr[0].save('/tmp/six.gif',save_all=True,append_images=fr[1:],duration=130,loop=0)
