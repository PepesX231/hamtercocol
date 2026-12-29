# The opening scene of /next/home2026: three mascots, an old TV, sunflowers standing in the sea. Rendered with Blender's python module.
#   pip install bpy scikit-image scipy    (python 3.13)
#   python scene.py '{"s":9,"w":1980,"h":900,"out":"wide","frames":[0,96,1,96]}'
#   python scene.py '{"s":9,"w":720,"h":1384,"out":"tall","mode":"mob","frames":[0,96,1,96]}'
#   sh encode.sh          -> web/public/home26/world/{wide,tall}.{mp4,webp}
# One still: '{"out":"test.png","w":990,"h":450,"t":0}'. Frame 96 = frame 0, so the clip loops. SCREEN = corners of the TV picture (x, y from the
# bottom, 0..1): if the camera or the TV moves, copy them to .hh-clip in premiere.css.
import bpy,sys,os,math,time,json;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);bpy.ops.wm.read_factory_settings(use_empty=True)
from ham import *
A=dict(w=1280,h=720,s=24,out='s1.png',mode='desk',fuzz=0,N=170,fl=.034,jit=.33,rad=1);A.update(json.loads(sys.argv[1]) if len(sys.argv)>1 else {})
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=A['s'];s.cycles.use_denoising=True;s.cycles.denoising_input_passes=A.get('dn','RGB_ALBEDO');s.cycles.max_bounces=6;s.cycles.caustics_reflective=False;s.render.resolution_x=A['w'];s.render.resolution_y=A['h'];s.view_settings.view_transform=A.get('vt','Khronos PBR Neutral');s.view_settings.exposure=A.get('ex',-.12);s.render.use_persistent_data=True;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.04
mob=A['mode']=='mob';rng=np.random.default_rng(7)
def N(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,b in k.items(): setattr(n,a,b)
    return n
def ramp(m,stops):
    r=N(m,'ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p;x.color=(*c,1)
    return r
HOR=(1,.66,.40)
# sky: deep blue falling to a warm horizon
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];tc=N(w,'ShaderNodeTexCoord');sx=N(w,'ShaderNodeSeparateXYZ');r=ramp(w,[(0,HOR),(.055,(.86,.62,.56)),(.17,(.22,.45,.82)),(.42,(.03,.19,.62)),(1,(.015,.09,.42))])
L=w.node_tree.links.new;L(tc.outputs['Generated'],sx.inputs[0]);L(sx.outputs['Z'],r.inputs[0]);L(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
# water
wm=bpy.data.materials.new('water');wm.use_nodes=True;pn=wm.node_tree.nodes['Principled BSDF'];pn.inputs['Base Color'].default_value=(.02,.13,.26,1);pn.inputs['Roughness'].default_value=.045;pn.inputs['IOR'].default_value=1.6
L=wm.node_tree.links.new;geo=N(wm,'ShaderNodeNewGeometry');mp=N(wm,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(.55,1.3,1);n1=N(wm,'ShaderNodeTexNoise');n1.noise_dimensions='4D';n1.inputs['Scale'].default_value=1.1;n1.inputs['Detail'].default_value=3;bp=N(wm,'ShaderNodeBump');bp.inputs['Strength'].default_value=.10;bp.inputs['Distance'].default_value=.35
L(geo.outputs['Position'],mp.inputs[0]);L(mp.outputs[0],n1.inputs['Vector'])
def rings(cx,cy,r0,prev):
    d=N(wm,'ShaderNodeVectorMath',operation='DISTANCE');d.inputs[1].default_value=(cx,cy,0);L(geo.outputs['Position'],d.inputs[0]);k=N(wm,'ShaderNodeMath',operation='MULTIPLY');k.inputs[1].default_value=11;L(d.outputs['Value'],k.inputs[0]);q=N(wm,'ShaderNodeMath',operation='SINE');L(k.outputs[0],q.inputs[0]);mr=N(wm,'ShaderNodeMapRange');mr.inputs[1].default_value=r0;mr.inputs[2].default_value=r0+2.6;mr.inputs[3].default_value=.22;mr.inputs[4].default_value=0;L(d.outputs['Value'],mr.inputs[0]);z=N(wm,'ShaderNodeMath',operation='MULTIPLY_ADD');L(q.outputs[0],z.inputs[0]);L(mr.outputs[0],z.inputs[1]);L(prev,z.inputs[2]);return z.outputs[0]
hgt=rings(0,.2,1.6,n1.outputs[0]);hgt=rings(*((2.85,-.9) if A['mode']!='mob' else (1.12,-5.6)),.35,hgt);L(hgt,bp.inputs['Height']);L(bp.outputs[0],pn.inputs['Normal'])
cd=N(wm,'ShaderNodeCameraData');mr=N(wm,'ShaderNodeMapRange');mr.inputs[1].default_value=24;mr.inputs[2].default_value=95;mix=N(wm,'ShaderNodeMixShader');em=N(wm,'ShaderNodeEmission');em.inputs[0].default_value=(*HOR,1);L(cd.outputs['View Distance'],mr.inputs[0]);L(mr.outputs[0],mix.inputs[0]);L(pn.outputs[0],mix.inputs[1]);L(em.outputs[0],mix.inputs[2]);L(mix.outputs[0],wm.node_tree.nodes['Material Output'].inputs[0])
bpy.ops.mesh.primitive_plane_add(size=400);bpy.context.object.data.materials.append(wm)
# clouds resting on the horizon
cm=mat('cloud',(.97,.92,.90),.95,emit=(1,.80,.72),es=.16)
def cloud(x,y,z,k,seed):
    g=np.random.default_rng(seed);mb=bpy.data.metaballs.new('c');mb.resolution=.35;mb.render_resolution=.28;o=bpy.data.objects.new(f'cl{seed}',mb);s.collection.objects.link(o)
    for i in range(16):
        e=mb.elements.new();u=g.uniform(-1,1);e.co=(u*4.2,g.uniform(-.8,.8),abs(g.normal(0,1))*1.3*(1-abs(u))+.1);e.radius=g.uniform(1.0,2.0)*(1.15-abs(u)*.5)
    mb.materials.append(cm);o.location=(x,y,z);o.scale=(k,k,k)
for q in [(-23,42,.6,2.0,1),(25,50,.4,2.6,2),(3,70,.4,2.4,3),(-46,66,1,3,4),(-13,36,11.5,.75,5),(17,44,13,.9,6)]: cloud(*q)
# sunflowers
def petal_mesh(name,L_=1,W=.34,curl=.35):
    nu,nv=14,7;v=[];f=[]
    for i in range(nu):
        t=i/(nu-1);wd=W*math.sin(math.pi*min(1,t**.72*.97+.02))**.75*(1-.25*t)
        for j in range(nv):
            q=j/(nv-1)*2-1;v.append((q*wd,t*L_,curl*(t*t*.55)-.10*q*q*(1-t)+.02*math.cos(q*9)*math.sin(t*3)+.05*abs(q)))
    for i in range(nu-1):
        for j in range(nv-1): a=i*nv+j;f.append((a,a+1,a+nv+1,a+nv))
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.polygons.foreach_set('use_smooth',[True]*len(f));uv=me.uv_layers.new();[setattr(uv.data[l.index],'uv',(v[l.vertex_index][0]/W/2+.5,v[l.vertex_index][1]/L_)) for l in me.loops];return me
def pmat(name,a,b):
    m=mat(name,a,.5,sss=0);p=m.node_tree.nodes['Principled BSDF'];uv=N(m,'ShaderNodeUVMap');sp=N(m,'ShaderNodeSeparateXYZ');rr=ramp(m,[(0,b),(.55,a),(1,tuple(min(1,x*1.1) for x in a))]);l=m.node_tree.links.new;l(uv.outputs[0],sp.inputs[0]);l(sp.outputs['Y'],rr.inputs[0]);l(rr.outputs[0],p.inputs['Base Color']);tr=N(m,'ShaderNodeBsdfTranslucent');l(rr.outputs[0],tr.inputs[0]);mx=N(m,'ShaderNodeMixShader');mx.inputs[0].default_value=.42;l(p.outputs[0],mx.inputs[1]);l(tr.outputs[0],mx.inputs[2]);l(mx.outputs[0],m.node_tree.nodes['Material Output'].inputs[0]);return m
py=pmat('py',(1,.52,.01),(.85,.16,.0));po=pmat('po',(1,.27,.02),(.6,.05,.01));PM=[]
for i,(c,wd) in enumerate([(.3,.34),(.7,.30),(-.5,.36),(1.1,.32)]):
    for m in (py,po): me=petal_mesh(f'p{i}',1,wd,c);me.materials.append(m);PM.append(me)
stem=mat('stem',(.10,.27,.05),.6);seed=mat('seed',(.09,.035,.012),.6);seed2=mat('seed2',(.30,.12,.02),.6)
def flower(x,y,h,R,tilt=(.25,0),sd=0):
    g=np.random.default_rng(sd);root=bpy.data.objects.new('f',None);s.collection.objects.link(root);root.location=(x,y,h);root.rotation_euler=(math.radians(90)-tilt[0],0,tilt[1])
    for ring,(n,k,z) in enumerate([(17,1.0,0),(17,.93,.05),(15,.8,.11)]):
        for i in range(n):
            o=bpy.data.objects.new('pt',PM[(int(g.integers(0,3))*2)]);s.collection.objects.link(o);o.parent=root;a=2*math.pi*(i+ring*.5)/n+g.normal(0,.05);sc=R*k*g.uniform(.9,1.1);o.location=(-math.sin(a)*R*.38,math.cos(a)*R*.38,z*R);o.rotation_euler=(g.normal(.18-ring*-.12,.10),g.normal(0,.12),a);o.scale=(sc*.9,sc*.85,sc)
    ball((0,0,.03*R),(R*.50,R*.50,R*.17),seed2,root)
    V=[];F=[];nn=420
    ico=[(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1.3)];tri=[(0,2,4),(2,1,4),(1,3,4),(3,0,4)]
    for i in range(nn):
        rr=math.sqrt(i/nn)*R*.49;a=i*2.39996;z=.03*R+R*.17*math.sqrt(max(0,1-(rr/(R*.5))**2));b=len(V);q=R*.021
        for p in ico: V.append((rr*math.cos(a)+p[0]*q,rr*math.sin(a)+p[1]*q,z+p[2]*q*1.4))
        F+= [tuple(b+t for t in f) for f in tri]
    mesh('sd',V,F,seed,root,False)
    tube([(x,y+R*.05,h),(x*1.01,y+R*.35,h-R*.5),(x+g.normal(0,.2),y+R*.4,h*.5),(x+g.normal(0,.3),y+R*.3,-.5)],R*.055,stem,None)
    for q in (.38,.62):
        o=bpy.data.objects.new('lf',LF);s.collection.objects.link(o);sd_=1 if g.random()>.5 else -1;o.location=(x,y+R*.4,h*q);o.rotation_euler=(.5,.2*sd_,-sd_*1.3);o.scale=(R*1.5,)*3
LF=petal_mesh('lf',1,.42,-.4);LF.materials.append(stem)
FL=[(-6.6,3,4.9,1.45,(.15,.35),1),(7.4,5,6.0,1.6,(.12,-.35),2),(-10.5,12,6.6,1.6,(.1,.3),3),(5.6,15,4.0,1.35,(.1,-.1),4),(-4.6,20,4.1,1.5,(.1,.1),5),(14.8,16,7.6,1.8,(.1,-.3),6),(-15.8,15,5.2,1.7,(.1,.35),7),(-11.4,1.5,2.6,1.15,(.2,.5),9),(10.5,30,4.8,1.8,(.1,-.1),8)]
if mob: FL=[(-3.4,4,5.2,1.25,(.15,.3),1),(3.9,6,6.4,1.4,(.12,-.3),2),(-5.0,14,8.2,1.5,(.1,.3),3),(2.4,18,4.2,1.35,(.1,-.1),4),(6.6,20,8.8,1.7,(.1,-.3),6),(-2.5,26,4.4,1.5,(.1,.1),5)]
for f in FL: flower(*f)
# the set: a chunky old TV that plays the students' works
def box(sz,loc,m,bev=.2,par=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=sz;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=8;bpy.ops.object.shade_smooth();o.data.materials.append(m);o.parent=par;return o
tv=bpy.data.objects.new('tv',None);s.collection.objects.link(tv);cream=mat('cream',(.90,.10,.035),.32,coat=.5);dk=mat('dk',(.015,.013,.013),.3,coat=.6);chrome=mat('chrome',(.9,.85,.78),.18);chrome.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1;yl=mat('yl',(1,.55,.03),.35,coat=.4)
SW,SH=3.5,3.5*9/16;Z0=1.62
box((4.5,1.9,2.9),(0,.95,Z0-.05),cream,.42,tv);box((SW+.34,.3,SH+.34),(0,.02,Z0+.12),dk,.14,tv)
# curved glass with the picture
nu,nv=33,19;V=[];F=[];UV=[]
for j in range(nv):
    for i in range(nu):
        a=i/(nu-1)*2-1;b=j/(nv-1)*2-1;V.append((a*SW/2,-.135-.05*(1-a*a)*(1-b*b),Z0+.12+b*SH/2));UV.append((i/(nu-1),j/(nv-1)))
for j in range(nv-1):
    for i in range(nu-1): k=j*nu+i;F.append((k,k+1,k+nu+1,k+nu))
sm=bpy.data.materials.new('scr');sm.use_nodes=True;p=sm.node_tree.nodes['Principled BSDF'];im=N(sm,'ShaderNodeTexImage');im.image=bpy.data.images.load(HERE+'/screen.png');l=sm.node_tree.links.new;p.inputs['Base Color'].default_value=(0,0,0,1);p.inputs['Roughness'].default_value=.12;p.inputs['Coat Weight'].default_value=.0;p.inputs['Specular IOR Level'].default_value=.25;l(im.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=1.25
o=mesh('screen',V,F,sm,tv);u=o.data.uv_layers.new();[setattr(u.data[q.index],'uv',UV[q.vertex_index]) for q in o.data.loops]
for i,(x,m) in enumerate([(1.45,yl),(1.05,chrome)]):
    bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=.16,vertices=48,location=(x,-.05,Z0-1.22),rotation=(math.radians(90),0,0));q=bpy.context.object;q.modifiers.new('b','BEVEL').width=.03;bpy.ops.object.shade_auto_smooth();q.data.materials.append(m);q.parent=tv
for i in range(9): box((.05,.05,.2),(-1.5+i*.13,.0,Z0-1.22),dk,.02,tv)
for sx in (-1,1): 
    if not mob or 1: tube([(.9+.08*sx,1.1,3.0),(.9+.9*sx,1.2,4.35)],.028,chrome,tv);ball((.9+.9*sx,1.2,4.35),(.09,)*3,yl,tv)
tv.rotation_euler=(math.radians(-2),0,0);tv.location=(0,0,-.1)
# the crew
c=hamster('calico',N=A['N'],fuzz=A['fuzz'],flen=A['fl'],jit=A['jit'],rad=A['rad'],seed=1);c.scale=(.78,)*3;c.location=(-1.0,.55,3.05);c.rotation_euler=(math.radians(-3),math.radians(-5),math.radians(8))
p=hamster('peach',N=A['N'],fuzz=A['fuzz'],flen=A['fl'],jit=A['jit'],rad=A['rad'],seed=2);p.scale=(.86,)*3;p.location=(2.85,-.9,-.02);p.rotation_euler=(0,math.radians(3),math.radians(-16))
g=hamster('grey',N=A['N'],fuzz=A['fuzz'],flen=A['fl'],jit=A['jit'],rad=A['rad'],seed=3);g.scale=(.76,)*3;g.location=(3.3,.2,3.1);g.rotation_euler=(math.radians(-10),math.radians(24),math.radians(-12))
if mob: p.location=(1.12,-5.6,-.02);p.scale=(.52,)*3;g.location=(1.3,.1,4.0);g.scale=(.66,)*3;c.location=(-1.1,.55,3.05);c.scale=(.74,)*3
# petals in the wind, some right in front of the lens
CY=-15 if not mob else -17
X=8.4 if not mob else 2.7;FLY=[]
def chain(y,z,sc,K,amp,vert=None):
    f=(y-CY)/15;ph=rng.uniform(0,6.28,4);m=PM[int(rng.integers(0,8))];sp=rng.integers(1,4,3)*rng.choice([-1,1],3);u0=rng.random();q=sc*rng.uniform(.7,1.2)
    for k in range(K):
        o=bpy.data.objects.new('fp',m);s.collection.objects.link(o);o.scale=(q,q,q);FLY.append((o,k,K,y,z,f,amp,ph,sp,u0,vert))
if 'box' in A: s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_x,s.render.border_min_y,s.render.border_max_x,s.render.border_max_y=A['box']
def pose(t):
    T=2*math.pi
    for o,k,K,y,z,f,amp,ph,sp,u0,vert in FLY:
        u=((k+t)/K+u0)%1
        if vert is None: x=(-1.15+2.3*u)*X*f;zz=2.6+(z+amp*math.sin(T*u+ph[0])+.35*amp*math.sin(2*T*u+ph[1]))*f
        else: x=(vert+.10*X*math.sin(T*u+ph[0]))*f;zz=2.6+(6.8-10.5*u)*f*(1 if not mob else 1.5)
        o.location=(x,y+.3*math.sin(T*u+ph[2]),max(zz,-.6));o.rotation_euler=tuple(ph[i]+T*sp[i]*u*(K/4) if False else ph[i]+T*sp[i]*u for i in range(3))
    n1.inputs['W'].default_value=.45*math.sin(T*t);mp.inputs['Location'].default_value=(0,0,.45*math.cos(T*t))
    h=(2*t)%1;up=4*h*(1-h);sq=max(0,1-up*3.2);bx,by,bz=C0
    c.location=(bx,by,bz+.42*up);c.scale=(CS*(1+.05*sq),CS*(1+.05*sq),CS*(1-.09*sq+.03*up));c.rotation_euler=(math.radians(-3),math.radians(-4+5*math.sin(T*t)),math.radians(8))
    g.location=(G0[0]+.10*math.cos(T*t),G0[1],G0[2]+.20*math.sin(T*t));g.rotation_euler=(math.radians(-10+5*math.sin(T*t+1)),math.radians(20+13*math.sin(T*t+.6)),math.radians(-12))
    w2=math.sin(2*T*t);p.location=P0;p.scale=(PS*(1+.018*w2),PS*(1+.018*w2),PS*(1-.028*w2));p.rotation_euler=(0,math.radians(1+4*math.sin(T*t)),math.radians(-16))
hi=5.3 if not mob else 8.2
for i in range(11 if not mob else 7): chain(rng.uniform(2.6,13),rng.uniform(-1.6,hi*.72),.46,5,.6)
for i in range(3): chain(rng.uniform(-4,-1),hi*rng.uniform(.66,.85),.36,5,.35)
for vx,y in ([(-6.2,-11),(6.0,-11.6),(-5.1,-8.5),(5.6,-7.5)] if not mob else [(-2.35,-11.5),(-2.1,-7)]): chain(y,0,.34,3,0,vert=vx)
for i in range(12):   # petals resting on the water
    o=bpy.data.objects.new('wp',PM[int(rng.integers(0,8))]);s.collection.objects.link(o);x=rng.uniform(-6,6)*(X/6.9);o.location=(x,rng.uniform(-5,2) if abs(x)>2.6 else rng.uniform(-5,-2.5),.03);o.rotation_euler=(0,0,rng.uniform(0,6));o.scale=(.4,)*3
# light: low warm sun from behind-left, a big soft key in front
def area(loc,e,sz,col,tgt=(0,0,2)):
    from mathutils import Vector
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=sz;l.color=col;o=bpy.data.objects.new('a',l);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_glossy=False
area((-6,-11,6.5),2300,5,(1,.93,.85));area((8,-8,4),380,6,(.72,.84,1))
l=bpy.data.lights.new('sun','SUN');l.energy=5;l.angle=math.radians(3);l.color=(1,.68,.38);o=bpy.data.objects.new('sun',l);s.collection.objects.link(o);o.rotation_euler=(math.radians(-62),0,math.radians(38))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);co.location=(0,CY,2.0);co.rotation_euler=(math.radians(90),0,0);s.camera=co
if mob: cam.sensor_fit='HORIZONTAL';cam.lens=36*17/5.5;cam.shift_y=.315
else: cam.lens=36*15/17.7;cam.shift_y=.042
cam.dof.use_dof=True;cam.dof.focus_distance=-CY-.6;cam.dof.aperture_fstop=.32 if not mob else 1.1
C0,CS=tuple(c.location),c.scale[0];G0=tuple(g.location);P0,PS=tuple(p.location),p.scale[0]
O=HERE+'/out/'
if 'frames' in A:
    a,b,st,tot=A['frames']
    for i in sorted(range(a,b,st),key=lambda i:next(k for k,q in enumerate((8,4,2,1)) if i%q==0)):
        fn=O+A['out']+f'/{i:03d}.png'
        if os.path.exists(fn): continue
        t=time.time();pose(i/tot);s.render.filepath=fn;bpy.ops.render.render(write_still=True);print('F',i,round(time.time()-t,1),flush=True)
else: t=time.time();pose(A.get('t',.1));s.render.filepath=O+A['out'];bpy.ops.render.render(write_still=True);print('T',time.time()-t)
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update()
print('SCREEN',[tuple(round(q,4) for q in wv(s,co,tv.matrix_world@__import__('mathutils').Vector(v))[:2]) for v in (V[0],V[nu-1],V[-1],V[-nu])])
