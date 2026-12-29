import bpy,sys,math,time,json;sys.path.insert(0,'.');bpy.ops.wm.read_factory_settings(use_empty=True)
import numpy as np
from mathutils import Vector
A=dict(s=48,r=900,what='clock',out='o.png');A.update(json.loads(sys.argv[1]))
s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=A['s'];c.use_denoising=True;c.max_bounces=8;c.use_adaptive_sampling=True;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=A.get('ex',0)
R='../../';D=math.radians
def nt(m): return m.node_tree.nodes,m.node_tree.links.new
def pbr(name,col,rough=.5,metal=0,coat=0,noise=None,bump=0,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;n,l=nt(m);p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.06
    for a,b in k.items(): p.inputs[a.replace('_',' ')].default_value=b
    if noise:
        tc=n.new('ShaderNodeTexCoord');t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=noise[0];t.inputs['Detail'].default_value=8;l(tc.outputs['Object'],t.inputs['Vector']);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=noise[1];r.inputs[4].default_value=noise[2];l(t.outputs[0],r.inputs[0]);l(r.outputs[0],p.inputs['Roughness'])
        if bump: b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01;l(t.outputs[0],b.inputs['Height']);l(b.outputs[0],p.inputs['Normal'])
    return m
def add(o,m,par=None,bev=0,seg=4,smooth=True):
    if smooth: bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.shade_smooth_by_angle(angle=D(40))
    if bev: b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.harden_normals=False
    o.data.materials.append(m)
    if par: o.parent=par
    return o
def cyl(r,d,loc,m,rot=(90,0,0),par=None,bev=.01,v=128): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=v,location=loc,rotation=[D(a) for a in rot]);return add(bpy.context.object,m,par,bev)
def lathe(prof,m,par=None,n=160,axis='y'):
    V=[];F=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,h in prof: V.append((r*math.cos(a),h,r*math.sin(a)) if axis=='y' else (r*math.cos(a),r*math.sin(a),h))
    for i in range(n):
        for j in range(k-1): a=i*k+j;b=((i+1)%n)*k+j;F.append((a,a+1,b+1,b) if axis!='y' else (a,b,b+1,a+1))
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('l',me);s.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');add(o,m,par);return o
def tube(pts,r,m,par=None,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=10;c.use_fill_caps=True;q=c.splines.new('NURBS');q.points.add(len(pts)-1)
    for i,p in enumerate(pts): q.points[i].co=(*p,1)
    q.use_endpoint_u=True;q.order_u=4;q.resolution_u=16;q.use_cyclic_u=cyc;c.materials.append(m);o=bpy.data.objects.new('t',c);s.collection.objects.link(o);o.parent=par;return o
def card(img,h,loc,par=None,rot=(90,0,0),flip=False,shade=.10):
    """a flat drawing standing in the 3D scene: keeps its own colours, takes a little of the light and casts a real shadow"""
    im=bpy.data.images.load(__import__('os').path.abspath(img));W=h*im.size[0]/im.size[1];me=bpy.data.meshes.new('c');me.from_pydata([(-W/2,0,0),(W/2,0,0),(W/2,h,0),(-W/2,h,0)],[],[(0,1,2,3)]);u=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]): u.data[i].uv=((1-q[0]) if flip else q[0],q[1])
    o=bpy.data.objects.new('card',me);s.collection.objects.link(o);o.location=loc;o.rotation_euler=[D(a) for a in rot];o.parent=par
    m=bpy.data.materials.new('c');m.use_nodes=True;n,l=nt(m);t=n.new('ShaderNodeTexImage');t.image=im;t.interpolation='Cubic';e=n.new('ShaderNodeEmission');e.inputs[1].default_value=A.get('em',.97);d=n.new('ShaderNodeBsdfDiffuse');x=n.new('ShaderNodeMixShader');x.inputs[0].default_value=shade;tr=n.new('ShaderNodeBsdfTransparent');y=n.new('ShaderNodeMixShader');g=n.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=-1
    l(t.outputs[0],e.inputs[0]);l(t.outputs[0],d.inputs[0]);l(e.outputs[0],x.inputs[1]);l(d.outputs[0],x.inputs[2]);l(t.outputs[1],y.inputs[0]);l(tr.outputs[0],y.inputs[1]);l(x.outputs[0],y.inputs[2]);l(y.outputs[0],n['Material Output'].inputs[0]);me.materials.append(m);return o
def look(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
# sky light: blue above, bright haze at the horizon, a white cloud glow; sun from the upper left
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n,l=w.node_tree.nodes,w.node_tree.links.new
e=n.new('ShaderNodeTexEnvironment');im=bpy.data.images.new('env',1024,512,float_buffer=True);yy,xx=np.mgrid[0:512,0:1024];el=(yy/511-.5)*180;az=xx/1023*360
def g(a,b,t): return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
top=g((.80,.90,1.0),(.06,.22,.62),np.clip(el/65,0,1)**.55);gr=g((.62,.74,.86),(.22,.36,.52),np.clip(-el/50,0,1)**.6);E=np.where(el[...,None]>0,top,gr)
rg=np.random.default_rng(4)
for i in range(70):   # bright clouds for the metal and the glass to reflect
    a,b,q=rg.uniform(0,360),abs(rg.normal(4,9)),rg.uniform(5,15);d=np.exp(-(((az-a+180)%360-180)/q/1.5)**2-((el-b)/q*1.6)**2);E+=d[...,None]*np.array([.75,.70,.66])*(el[...,None]>-1)
P=np.ones((512,1024,4),'f4');P[...,:3]=E;im.pixels.foreach_set(P.ravel());im.update();e.image=im;l(e.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=.80
L=bpy.data.lights.new('sun','SUN');L.energy=3.3;L.angle=D(1.2);L.color=(1,.90,.76);so=bpy.data.objects.new('sun',L);s.collection.objects.link(so);so.location=(-6,-6.5,8);look(so,(0,0,0))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co
root=bpy.data.objects.new('root',None);s.collection.objects.link(root)
def clock():
    brass=pbr('brass',(.83,.50,.17),.2,1,noise=(6,.10,.32),bump=.04);dark=pbr('dark',(.02,.02,.022),.35,.6);teal=pbr('enamel',(.80,.055,.03),.22,0,1,noise=(40,.16,.24),bump=.015);steel=pbr('steel',(.8,.8,.82),.16,1)
    # case, bezel, dial
    lathe([(0,.62),(.80,.62),(.95,.56),(1.04,.42),(1.07,.2),(1.07,-.18),(1.04,-.27),(1.0,-.30)],teal,root)
    lathe([(1.0,-.27),(1.06,-.27),(1.105,-.31),(1.12,-.38),(1.10,-.44),(1.04,-.47),(.985,-.45),(.955,-.38),(.94,-.27)],brass,root)
    from PIL import Image as I,ImageDraw as Dr,ImageFont as Fo,ImageFilter
    q=1600;f=I.new('RGB',(q,q),(247,240,226));d=Dr.Draw(f);import glob;ft=glob.glob('../../**/*lex*Bold*.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/*Serif*Bold*.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True);F=Fo.truetype(ft[0],190) if ft else Fo.load_default(190)
    for i in range(60):
        a=D(i*6);r1=745;r0=700 if i%5 else 660;d.line([(q/2+math.sin(a)*r0,q/2-math.cos(a)*r0),(q/2+math.sin(a)*r1,q/2-math.cos(a)*r1)],fill=(34,28,24),width=7 if i%5 else 20)
    for i in range(1,13): a=D(i*30);d.text((q/2+math.sin(a)*545,q/2-math.cos(a)*545),str(i),font=F,fill=(34,28,24),anchor='mm')
    f.save('dial.png')
    bpy.ops.mesh.primitive_circle_add(vertices=128,radius=.96,fill_type='NGON',location=(0,-.26,0),rotation=(D(90),0,0));o=bpy.context.object;o.parent=root;u=o.data.uv_layers.active or o.data.uv_layers.new()
    for lp in o.data.loops: v=o.data.vertices[lp.vertex_index].co;u.data[lp.index].uv=(v.x/1.92+.5,v.y/1.92+.5)
    m=pbr('dial',(1,1,1),.55);n,l=nt(m);t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(__import__('os').path.abspath('dial.png'));l(t.outputs[0],n['Principled BSDF'].inputs['Base Color']);o.data.materials.append(m)
    def hand(a,L,wd,y,m,tail=.16):
        a=D(a);X=Vector((math.sin(a),0,math.cos(a)));N=Vector((math.cos(a),0,-math.sin(a)));P=[(-tail,wd*.6),(0,wd),(L*.62,wd*1.25),(L,0.004)];V=[]
        for z in (0,-.018): V+=[tuple(X*p+N*q+Vector((0,y+z,0))) for p,q in P]+[tuple(X*p-N*q+Vector((0,y+z,0))) for p,q in P[::-1]]
        k=8;Fc=[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)];me=bpy.data.meshes.new('h');me.from_pydata(V,[],Fc);o=bpy.data.objects.new('h',me);s.collection.objects.link(o);o.data.materials.append(m);o.parent=root
    hand(-31,.50,.036,-.30,dark);hand(-30+6*0,.0,.01,-.29,dark);hand(-12,.74,.026,-.325,dark);hand(118,.80,.008,-.35,pbr('red',(.85,.03,.02),.3,0,.5),.22);cyl(.05,.12,(0,-.33,0),brass,par=root)
    # glass
    gm=bpy.data.materials.new('glass');gm.use_nodes=True;n,l=nt(gm);n.remove(n['Principled BSDF']);gs=n.new('ShaderNodeBsdfGlossy');gs.inputs['Roughness'].default_value=.02;tr=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader');fr=n.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.5;l(fr.outputs[0],mx.inputs[0]);l(tr.outputs[0],mx.inputs[1]);l(gs.outputs[0],mx.inputs[2]);l(mx.outputs[0],n['Material Output'].inputs[0])
    lathe([(.965*math.sin(t),-.40-.085*math.cos(t)) for t in np.linspace(.001,math.pi/2,24)],gm,root).visible_shadow=False
    # twin bells, hammer, handle, feet
    for sx in (-1,1):
        b=bpy.data.objects.new('bell',None);s.collection.objects.link(b);b.parent=root;b.location=(sx*.60,.14,1.02);b.rotation_euler=(0,D(sx*31),0)
        lathe([(.0,.40)]+[(.44*math.sin(t),.02+.38*math.cos(t)) for t in np.linspace(.05,math.pi/2,28)]+[(.455,-.02),(.465,-.055),(.45,-.07),(.43,-.05)]+[(.41*math.sin(t),.0+.35*math.cos(t)) for t in np.linspace(math.pi/2,.05,20)],brass,b,axis='z')
        cyl(.03,.5,(0,0,-.1),steel,(0,0,0),b);bpy.ops.mesh.primitive_uv_sphere_add(radius=.062,location=(0,0,.42),segments=48,ring_count=24);add(bpy.context.object,brass,b)
        a=D(sx*28);tube([(math.sin(a)*1.0,.12,-math.cos(a)*1.0),(math.sin(a)*1.2,.12,-math.cos(a)*1.2),(math.sin(a)*1.34,.12,-math.cos(a)*1.34)],.055,brass,root);bpy.ops.mesh.primitive_uv_sphere_add(radius=.095,location=(math.sin(a)*1.38,.12,-math.cos(a)*1.38),segments=48,ring_count=24);add(bpy.context.object,brass,root)
    cyl(.022,.34,(0,.14,1.22),steel,(0,0,0),root);cyl(.075,.20,(0,.14,1.40),brass,(0,90,0),root,.02)
    tube([(-.50,.14,1.36),(-.50,.14,1.62),(-.30,.14,1.84),(0,.14,1.88),(.30,.14,1.84),(.50,.14,1.62),(.50,.14,1.36)],.042,brass,root)
def plane():
    # one sheet, folded: portfolio page printed on it
    pap=pbr('paper',(.95,.94,.91),.75,noise=(60,.65,.85),bump=.10,Subsurface_Weight=.0);n,l=nt(pap);p=n['Principled BSDF']
    tl=n.new('ShaderNodeBsdfTranslucent');tl.inputs[0].default_value=(.95,.90,.80,1);mx=n.new('ShaderNodeMixShader');mx.inputs[0].default_value=.22;l(p.outputs[0],mx.inputs[1]);l(tl.outputs[0],mx.inputs[2]);l(mx.outputs[0],n['Material Output'].inputs[0])
    def quad(pts,sub=10):
        a,b,c,d=[Vector(q) for q in pts];V=[];F=[]
        for i in range(sub+1):
            for j in range(sub+1): u,v=i/sub,j/sub;q=a.lerp(b,u).lerp(d.lerp(c,u),v);q.z+=.035*math.sin(u*2.6+v*2)*v;V.append(q)
        for i in range(sub):
            for j in range(sub): k=i*(sub+1)+j;F.append((k,k+1,k+sub+2,k+sub+1))
        me=bpy.data.meshes.new('q');me.from_pydata(V,[],F);o=bpy.data.objects.new('q',me);s.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');add(o,pap,root,smooth=True);z=o.modifiers.new('s','SOLIDIFY');z.thickness=.012;return o
    N=(-2.3,0,.06);T=1.9
    for sy in (-1,1):
        quad([N,(T,sy*.07,.16),(T,sy*1.30,.36),(-2.24,sy*.02,.07)])                     # wing
        quad([N,(T,sy*.07,.16),(T,0,-.55),(-2.28,0,.0)])                                # keel
        quad([(-2.25,sy*.012,.075),(1.2,sy*.12,.185),(1.55,sy*.62,.265),(-2.2,sy*.03,.082)])  # folded-over flap
if A['what']=='clock':
    clock();root.rotation_euler=(D(5),D(-7),D(25));card(R+'img/ham-cheer-hd.webp',1.85,(-.03,.10,1.70),root,(90,0,-25))
    co.location=(0,-11,1.35);look(co,(0,0,.98));cam.lens=74;s.render.resolution_x=A['r'];s.render.resolution_y=int(A['r']*1.42)
if A['what']=='plane':
    plane();root.rotation_euler=(D(30),D(13),D(28));h=card(R+'img/ham-jump.webp',2.2,(.55,.0,-.12),root,(60,0,-24))
    co.location=(0,-13,2.3);look(co,(.05,0,.72));cam.lens=66;s.render.resolution_x=int(A['r']*1.25);s.render.resolution_y=A['r']
t=time.time();s.render.filepath=__import__('os').getcwd()+'/'+A['out'];bpy.ops.render.render(write_still=True);print('T',time.time()-t)
