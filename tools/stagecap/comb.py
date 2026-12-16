# cap.mjs 로 찍은 c_<스킬>_<단계>_<ms>.png 를 한 장(g_<스킬>.png)으로: 줄 = 단계 · 칸 = 시각
# python3 comb.py <스킬> 2,3,4,5 200,600,1200 [확대]
import sys; from PIL import Image
sk, sts, ts = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(',')
z = float(sys.argv[4]) if len(sys.argv)>4 else 1
ims=[[Image.open(f'c_{sk}_{s}_{t}.png') for t in ts] for s in sts]
w,h=ims[0][0].size; out=Image.new('RGB',(w*len(ts),h*len(sts)))
for i,r in enumerate(ims):
  for j,im in enumerate(r): out.paste(im,(j*w,i*h))
if z!=1: out=out.resize((int(out.width*z),int(out.height*z)),Image.NEAREST)
out.save(f'g_{sk}.png')
