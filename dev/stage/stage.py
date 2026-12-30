# stage.py [samples] : the Thailand Game Show block as an arena at night: the students' games on giant screens, light beams, a shining floor, a crowd of hamsters.
import bpy,sys,os,math,random
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))+'/';O=D+'out/';R=math.radians;random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=int(sys.argv[1]) if len(sys.argv)>1 else 40;sc.cycles.use_denoising=True;sc.cycles.transparent_max_bounces=40;sc.render.resolution_x=1600;sc.render.resolution_y=900;sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');b.inputs[0].default_value=(.010,.006,.022,1);b.inputs[1].default_value=1
def mat(f):
    k=bpy.data.materials.new('m');k.use_nodes=True;t=k.node_tree;t.nodes.clear();f(t,t.nodes.new,t.links.new);return k
def emit(c,s): return mat(lambda t,N,L:(lambda e,u:(e.inputs[0].default_value.__setitem__(slice(0,4),(*c,1)),e.inputs[1].__setattr__('default_value',s),L(e.outputs[0],u.inputs[0])))(N('ShaderNodeEmission'),N('ShaderNodeOutputMaterial')))
def solid(c,r,mt=0):
    def f(t,N,L): b=N('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=mt;u=N('ShaderNodeOutputMaterial');L(b.outputs[0],u.inputs[0])
    return mat(f)
def picture(path,s):
    def f(t,N,L): a=N('ShaderNodeTexImage');a.image=bpy.data.images.load(path);e=N('ShaderNodeEmission');e.inputs[1].default_value=s;u=N('ShaderNodeOutputMaterial');L(a.outputs[0],e.inputs[0]);L(e.outputs[0],u.inputs[0])
    return mat(f)
def plane(w_,h_,loc,rot,m):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=(w_,h_,1);o.data.materials.append(m);return o
def box(s,loc,rz,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,0,rz));o=bpy.context.object;o.scale=s;o.data.materials.append(m);return o
black=solid((.012,.011,.018),.35,.6)

def fl(t,N,L):
    b=N('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.010,.009,.018,1);b.inputs['Metallic'].default_value=.4;n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.6;n.inputs['Detail'].default_value=6;m=N('ShaderNodeMapRange');m.inputs[3].default_value=.05;m.inputs[4].default_value=.30;L(n.outputs[0],m.inputs[0]);L(m.outputs[0],b.inputs['Roughness']);u=N('ShaderNodeOutputMaterial');L(b.outputs[0],u.inputs[0])
plane(120,120,(0,0,0),(0,0,0),mat(fl))
def screen(name,w_,x,y,z,rz,s=1.25):
    h_=w_*9/16;d=Vector((math.sin(rz),-math.cos(rz),0));c=Vector((x,y,z+h_/2));plane(w_,h_,c+d*.06,(R(90),0,rz),picture(O+name+'.png',s));box((w_+.22,.10,h_+.22),c,rz,black);e=emit((1,.42,.08) if name.startswith('res') else (.55,.35,1),6)
screen('reslash-5',11.6,0,9,.95,0,1.2)
screen('lasthost-5',5.0,-8.35,7.2,1.6,R(28),1.1);screen('potato-9',5.0,8.35,7.2,1.6,R(-28),1.1)
# the stage
box((12.6,3.4,.5),(0,7.6,.25),0,black);st=emit((1,.36,.05),9)
box((12.6,.03,.05),(0,5.88,.47),0,st);pass
# lamps and their light
def beam(p,q,r,c,s):
    p,q=Vector(p),Vector(q);d=q-p;bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r,radius2=.05,depth=d.length,location=(p+q)/2,end_fill_type='NOTHING');o=bpy.context.object;o.rotation_euler=(-d).to_track_quat('Z','Y').to_euler();bpy.ops.object.shade_smooth()
    def f(t,N,L):
        e=N('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');L(tc.outputs['Generated'],sp.inputs[0]);pw=N('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=2.2;L(sp.outputs[2],pw.inputs[0]);lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;iv=N('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;L(lw.outputs[1],iv.inputs[1]);p2=N('ShaderNodeMath');p2.operation='POWER';p2.inputs[1].default_value=2.5;L(iv.outputs[0],p2.inputs[0]);mu=N('ShaderNodeMath');mu.operation='MULTIPLY';L(pw.outputs[0],mu.inputs[0]);L(p2.outputs[0],mu.inputs[1]);m3=N('ShaderNodeMath');m3.operation='MULTIPLY';m3.inputs[1].default_value=.42;L(mu.outputs[0],m3.inputs[0]);L(m3.outputs[0],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);u=N('ShaderNodeOutputMaterial');L(mx.outputs[0],u.inputs[0])
    o.data.materials.append(mat(f));o.visible_shadow=False;bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=p);bpy.context.object.data.materials.append(emit(tuple(min(1,.5+v*.6) for v in c),14))
V,OG,W_=(.42,.16,1),(1,.34,.06),(.85,.85,1)
for i in range(15):   # a fan of light from behind the big screen
    a=R(-78+i*156/14);c=(OG,V,W_)[(0 if i%4==0 else 2 if i%4==2 else 1)];beam((math.sin(a)*1.5,10.4,2.6),(math.sin(a)*19,10.4+random.uniform(0,2),2.6+math.cos(a)*15),.95+.35*(i%2),c,1.5)
for x,tx,c in((-9.5,-4.5,V),(-6.8,-9.5,OG),(6.8,9.5,OG),(9.5,4.5,V)): beam((x,5.6,10.6),(tx,2.6,0),1.5,c,.95)
for x in(-9,9): 
    l=bpy.data.lights.new('l','AREA');l.energy=260;l.size=3;l.color=(.45,.25,1);o=bpy.data.objects.new('l',l);o.location=(x,3,7);o.rotation_euler=(Vector((0,2,0))-o.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
# the crowd: the three mascots from behind the light, black with a lit edge
def ham(path):
    def f(t,N,L):
        a=N('ShaderNodeTexImage');a.image=bpy.data.images.load(path);e=N('ShaderNodeEmission');e.inputs[0].default_value=(.004,.003,.008,1);tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');L(a.outputs[1],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);u=N('ShaderNodeOutputMaterial');L(mx.outputs[0],u.inputs[0])
    return mat(f)
H=[(ham(D+'../../img/'+n+'.webp'),r) for n,r in(('ham-cheer-hd',555/771),('ham-jump',627/802),('ham-grad-hd',551/776))]
for row,(y,n,s) in enumerate(((-4.2,13,1.02),(-5.6,12,1.0),(-6.9,10,.98))):
    for i in range(n):
        m,r=random.choice(H);h_=s*random.uniform(.92,1.12);x=(i-(n-1)/2)*(1.22-row*.10)+random.uniform(-.15,.15);plane(h_*r*random.choice((1,-1)),h_,(x,y,h_*.5-.02+row*.02+random.uniform(0,.14)),(R(90),0,0),m)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.location=(0,-11.2,1.9);co.rotation_euler=(Vector((0,9,3.95))-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=30
sc.render.filepath=O+'stage.png';bpy.ops.render.render(write_still=True)
