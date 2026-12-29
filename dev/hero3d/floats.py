# The things the mascots ride (Blender/Cycles): swim ring, air mattress, paper plane. python floats.py '{"what":"ring","s":32,"r":900,"out":"ring.png"}'
import bpy,os,sys,math,time,json;bpy.ops.wm.read_factory_settings(use_empty=True)
import numpy as np
from mathutils import Vector
A=dict(s=48,r=900,what='ring',out='o.png');A.update(json.loads(sys.argv[1]))
s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=A['s'];c.use_denoising=True;c.max_bounces=8;c.use_adaptive_sampling=True;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=A.get('ex',0)
D=math.radians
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

AN=D(19)
def aim(w,h,sc,z=.0):
    cam.type='ORTHO';cam.ortho_scale=sc;co.location=(0,-12*math.cos(AN),12*math.sin(AN)+z);look(co,(0,0,z));s.render.resolution_x=int(w);s.render.resolution_y=int(h)
if A['what'] in('ring','ringmask'):
    R1,r1=1.0,.36;V=[];F=[];nu,nv=192,48;cols=[(.95,.16,.12),(.97,.95,.92)];ms=[pbr('a',cols[0],.15,0,1,Subsurface_Weight=.15),pbr('b',cols[1],.15,0,1,Subsurface_Weight=.15)]
    for i in range(nu):
        a=2*math.pi*i/nu;pin=1-.022*abs(math.cos(a*4))**14
        for k in range(nv): b=2*math.pi*k/nv;q=R1+r1*pin*math.cos(b);V.append((q*math.cos(a),q*math.sin(a),r1*pin*.86*math.sin(b)))
    for i in range(nu):
        for k in range(nv): F.append((i*nv+k,((i+1)%nu)*nv+k,((i+1)%nu)*nv+(k+1)%nv,i*nv+(k+1)%nv))
    me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);o=bpy.data.objects.new('r',me);s.collection.objects.link(o)
    if A['what']=='ringmask':
        for nm,c in(('w',(1,1,1,1)),('k',(0,0,0,1))): m=bpy.data.materials.new(nm);m.use_nodes=True;n,l=nt(m);e=n.new('ShaderNodeEmission');e.inputs[0].default_value=c;l(e.outputs[0],n['Material Output'].inputs[0]);me.materials.append(m)
        for p in me.polygons: p.material_index=0 if p.center.y<0 else 1
        s.view_settings.view_transform='Raw';c=s.cycles;c.samples=4
    else:
        for m in ms: me.materials.append(m)
        for p in me.polygons:
            a=math.atan2(p.center.y,p.center.x)+math.pi/8;p.material_index=int((a%(2*math.pi))/(math.pi/4))%2;p.use_smooth=True
    aim(A['r'],A['r']*.62,3.0)
if A['what']=='raft':
    cs=[(.99,.76,.10),(.97,.95,.92)];ms=[pbr('a%d'%i,c,.16,0,1,Subsurface_Weight=.15) for i,c in enumerate(cs)]
    for i in range(7):
        x=(i-3)*.40;bpy.ops.mesh.primitive_cylinder_add(radius=.23,depth=1.9,vertices=64,location=(x,0,0),rotation=(D(90),0,0));add(bpy.context.object,ms[i%2],root,.17,10);bpy.context.object.scale=(1,.80,1)
    bpy.ops.mesh.primitive_cylinder_add(radius=.23,depth=2.72,vertices=64,location=(0,.98,.10),rotation=(0,D(90),0));add(bpy.context.object,ms[0],root,.17,10)
    root.rotation_euler=(0,0,D(-9));aim(A['r'],A['r']*.52,3.5)
if A['what']=='plane':
    plane();root.rotation_euler=(D(30),D(13),D(28));co.location=(0,-13,2.3);look(co,(.05,0,.72));cam.lens=66;s.render.resolution_x=int(A['r']*1.25);s.render.resolution_y=A['r']
t=time.time();s.render.filepath=os.path.abspath(A['out']);bpy.ops.render.render(write_still=True);print('T',time.time()-t)
