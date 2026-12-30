# css.py : where the holes are, as css for web/app/home2026/premiere.css (paste between "tvw holes" marks; done by itself)
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))+'/';F=D+'../../web/app/home2026/premiere.css'
def rules(v,pad=.35):
    o=[]
    for k,q in json.load(open(D+f'out/{v}.json')).items():
        x=[p[0] for p in q];y=[p[1] for p in q];x0,x1,y0,y1=min(x)-pad,max(x)+pad,min(y)-pad,max(y)+pad
        o.append(f'.tvw-{k} {{left:{x0:.2f}%;top:{y0:.2f}%;width:{x1-x0:.2f}%;height:{y1-y0:.2f}%}}')
    return o
css='/* tvw holes */\n'+'\n'.join(rules('wide'))+'\n@media(max-width:760px){\n'+'\n'.join(' '+r for r in rules('tall'))+'\n}\n/* tvw holes end */'
s=open(F).read();open(F,'w').write(re.sub(r'/\* tvw holes \*/.*?/\* tvw holes end \*/',lambda m:css,s,flags=re.S))
