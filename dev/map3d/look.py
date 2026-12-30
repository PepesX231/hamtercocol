# look.py wide|near : a picture of how the map could look (Blender). Real heights (relief.py, colour.py), beams and pictures of the students' works.
import bpy,sys,os,json,math,numpy as np,cv2
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))+'/';O=D+'out/';view=sys.argv[1];samples=int(sys.argv[2]) if len(sys.argv)>2 else 48
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.render.resolution_x=1600;sc.render.resolution_y=900;sc.view_settings.view_transform='Standard'
h=np.load(O+'h.npy');H,W=h.shape;S=10/H;m=cv2.resize(cv2.imread(O+'mask.png',0),(W,H),interpolation=cv2.INTER_AREA)/255.;hh=cv2.GaussianBlur(h,(0,0),2.0);z=np.where(m>.03,m*(.10+hh*.000135),-.03)
q=2;z=z[::q,::q];hn,wn=z.shape;ys,xs=np.mgrid[0:hn,0:wn];V=np.stack([(xs*q-W/2)*S,(H/2-ys*q)*S,z],-1).reshape(-1,3).astype('f4')
i=np.arange((hn-1)*wn).reshape(hn-1,wn)[:,:-1].ravel();F=np.stack([i,i+wn,i+wn+1,i+1],-1).astype('i4')
me=bpy.data.meshes.new('t');me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i4'));me.update();me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
uv=me.uv_layers.new(name='u');vi=F.ravel();uv.data.foreach_set('uv',np.stack([(vi%wn)*q/W,1-(vi//wn)*q/H],-1).astype('f4').ravel());o=bpy.data.objects.new('t',me);sc.collection.objects.link(o)
def node(name,f):
    k=bpy.data.materials.new(name);k.use_nodes=True;t=k.node_tree;t.nodes.clear();f(t);return k
def land(t):
    N=t.nodes.new;L=t.links.new;a=N('ShaderNodeTexImage');a.image=bpy.data.images.load(O+'col.png');g=N('ShaderNodeTexImage');g.image=bpy.data.images.load(O+'glow.png');g.image.colorspace_settings.name='Non-Color';b=N('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.85;b.inputs['Specular IOR Level'].default_value=.15;L(a.outputs[0],b.inputs['Base Color']);b.inputs['Emission Color'].default_value=(1,.23,.03,1);mu=N('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=1.5;L(g.outputs[0],mu.inputs[0]);L(mu.outputs[0],b.inputs['Emission Strength']);u=N('ShaderNodeOutputMaterial');L(b.outputs[0],u.inputs[0])
me.materials.append(node('land',land))
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.001));pl=bpy.context.object;pl.data.materials.append(node('sea',lambda t:(lambda b,u:(b.inputs['Base Color'].default_value.__setitem__(slice(0,4),(.80,.735,.64,1)),t.links.new(b.outputs[0],u.inputs[0])))(t.nodes.new('ShaderNodeBsdfDiffuse') if 0 else t.nodes.new('ShaderNodeBsdfPrincipled'),t.nodes.new('ShaderNodeOutputMaterial'))))
sun=bpy.data.lights.new('s','SUN');sun.energy=4.2;sun.angle=math.radians(1.6);sun.color=(1,.93,.82);so=bpy.data.objects.new('s',sun);sc.collection.objects.link(so)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');b.inputs[0].default_value=(.80,.87,1,1);b.inputs[1].default_value=.62
cen={json.loads(k)['code']:v for k,v in json.load(open(O+'centres.json')).items()}
def at(code):
    x,y=cen[code];return Vector(((x-W/2)*S,(H/2-y)*S,float(m[int(y),int(x)]*(.10+cv2.GaussianBlur(h,(0,0),6)[int(y),int(x)]*.000135))))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
def look(p,t,lens,f=None,ap=.05):
    co.location=p;d=Vector(t)-Vector(p);co.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.lens=lens
    if f is not None: cam.dof.use_dof=True;cam.dof.focus_distance=(Vector(f)-Vector(p)).length;cam.dof.aperture_fstop=ap
wide=view=='wide'
if wide: look((-8.4,-6.6,7.4),(.1,-.25,-.1),39);so.rotation_euler=(math.radians(72),0,math.radians(-70))
else: look(tuple(at('TH-50')+Vector((-2.0,-2.3,1.75))),tuple(at('TH-50')+Vector((.75,.05,.12))),32,at('TH-50'),.2);so.rotation_euler=(math.radians(72),0,math.radians(-60))
P=D+'../../map-app/projects/';pics=lambda d:{k:v for k,v in d.items() if os.path.exists(P+v+'/poster.jpg')};cards={'TH-50':'trust-me-im-an-engineer','TH-51':'potato-game','TH-10':'smartparkin','TH-90':'tripora','TH-80':'the-last-host','TH-72':'project-none-x','TH-11':'re-slash','TH-20':'giggles-map','TH-34':'vegapod','TH-71':'fog-fear-of-guilt','TH-42':'teto-relay','TH-27':'easytax','TH-82':'make-a-railway','TH-15':'floodlink'}
cards=pics(cards)
if wide: cards={k:cards[k] for k in('TH-50','TH-10','TH-34','TH-80','TH-90')}
def glow(col,st,grad):
    def f(t):
        N=t.nodes.new;L=t.links.new;e=N('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=st;tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');L(tc.outputs['Generated'],sp.inputs[0]);p=N('ShaderNodeMath');p.operation='SUBTRACT';p.inputs[0].default_value=1;L(sp.outputs[2],p.inputs[1]);q=N('ShaderNodeMath');q.operation='POWER';q.inputs[1].default_value=grad;L(p.outputs[0],q.inputs[0]);L(q.outputs[0],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);u=N('ShaderNodeOutputMaterial');L(mx.outputs[0],u.inputs[0])
    return node('g',f)
core,halo=glow((1,.50,.18),5,1.1),glow((1,.16,.02),2.2,2.6);ringm=node('r',lambda t:(lambda e,u:(e.inputs[0].default_value.__setitem__(slice(0,4),(1,.20,.03,1)),e.inputs[1].__setattr__('default_value',3.2),t.links.new(e.outputs[0],u.inputs[0])))(t.nodes.new('ShaderNodeEmission'),t.nodes.new('ShaderNodeOutputMaterial')))
k=1.35 if wide else .62
for c in json.load(open(O+'works.json')):
    p=at(c);hi=c in cards;L=(.62 if hi else .26)*k
    for r,mt in((.010*k,core),(.030*k,halo)):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=L,location=(p.x,p.y,p.z+L/2),end_fill_type='NOTHING');x=bpy.context.object;x.data.materials.append(mt);x.visible_shadow=False
    for R0 in((.05,.085) if hi else (.04,)):
        bpy.ops.mesh.primitive_torus_add(major_radius=R0*k,minor_radius=.0045*k,location=(p.x,p.y,p.z+.02));x=bpy.context.object;x.data.materials.append(ringm);x.visible_shadow=False
    if hi:
        im=bpy.data.images.load(P+cards[c]+'/poster.jpg');ar=im.size[0]/im.size[1];hgt=.40*k;ww=hgt*16/9;q_=(co.location-p).to_track_quat('Z','Y').to_euler();ctr=p+Vector((0,0,L+hgt*.55))
        for (a,b_,dz,mm) in((ww+.035*k,hgt+.035*k,-.004,None),(ww,hgt,0,im)):
            bpy.ops.mesh.primitive_plane_add(size=1,location=ctr);x=bpy.context.object;x.scale=(a,b_,1);x.rotation_euler=q_;x.visible_shadow=False;x.location=ctr+(co.location-ctr).normalized()*dz
            if mm is None: x.data.materials.append(node('wh',lambda t:(lambda e,u:(e.inputs[0].default_value.__setitem__(slice(0,4),(1,1,1,1)),t.links.new(e.outputs[0],u.inputs[0])))(t.nodes.new('ShaderNodeEmission'),t.nodes.new('ShaderNodeOutputMaterial'))))
            else:
                def pic(t):
                    N=t.nodes.new;L_=t.links.new;tx=N('ShaderNodeTexImage');tx.image=im;tx.extension='EXTEND';mp=N('ShaderNodeMapping');tc=N('ShaderNodeTexCoord');s=(16/9)/ar
                    if s<1: mp.inputs['Scale'].default_value=(s,1,1);mp.inputs['Location'].default_value=((1-s)/2,0,0)
                    else: mp.inputs['Scale'].default_value=(1,1/s,1);mp.inputs['Location'].default_value=(0,(1-1/s)/2,0)
                    e=N('ShaderNodeEmission');u=N('ShaderNodeOutputMaterial');L_(tc.outputs['UV'],mp.inputs[0]);L_(mp.outputs[0],tx.inputs[0]);L_(tx.outputs[0],e.inputs[0]);L_(e.outputs[0],u.inputs[0])
                x.data.materials.append(node('p',pic))
sc.cycles.transparent_max_bounces=24;sc.render.filepath=O+view+'.png';bpy.ops.render.render(write_still=True)
