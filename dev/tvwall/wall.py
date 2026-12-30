# wall.py wide|tall base|spill|look [samples] [scale%] : the wall of old televisions of Thailand Game Show (Blender, bpy).
#   base  = the room with the screens of the five games cut out (the page puts the real clips behind the holes)
#   spill = only the light the big screen throws on the room, in white (the page tints it with the colour of the game)
#   look  = everything in one picture, to judge it. Also writes out/<view>.json: the corners of every hole, in % of the picture.
import bpy,sys,os,math,random,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as view3
D=os.path.dirname(os.path.abspath(__file__))+'/';O=D+'out/';A=D+'../../img/';R=math.radians;random.seed(7);view,PASS=sys.argv[1:3];wide=view=='wide'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=int(sys.argv[3]) if len(sys.argv)>3 else 48;sc.cycles.use_denoising=True;sc.view_settings.view_transform='Standard';sc.render.film_transparent=PASS=='base';sc.cycles.max_bounces=6
sc.render.resolution_x,sc.render.resolution_y=(2560,1360) if wide else (1200,1920);sc.render.resolution_percentage=int(sys.argv[4]) if len(sys.argv)>4 else 100;spill=PASS=='spill'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');b.inputs[0].default_value=(.16,.12,.30,1);b.inputs[1].default_value=0 if spill else .16
def mat(f):
    k=bpy.data.materials.new('m');k.use_nodes=True;t=k.node_tree;t.nodes.clear();f(t,t.nodes.new,t.links.new);return k
def solid(c,r=.45,m=0,coat=.0,bump=0):
    def f(t,N,L):
        b=N('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
        if bump: n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=38;n.inputs['Detail'].default_value=5;x=N('ShaderNodeBump');x.inputs['Strength'].default_value=bump;x.inputs['Distance'].default_value=.02;L(n.outputs[0],x.inputs['Height']);L(x.outputs[0],b.inputs['Normal']);g=N('ShaderNodeMapRange');g.inputs[3].default_value=r-.1;g.inputs[4].default_value=r+.18;L(n.outputs[0],g.inputs[0]);L(g.outputs[0],b.inputs['Roughness'])
        u=N('ShaderNodeOutputMaterial');L(b.outputs[0],u.inputs[0])
    return mat(f)
def wood(t,N,L):
    c=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,5,9);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.4;n.inputs['Detail'].default_value=8;r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.045,.016,.007,1);r.color_ramp.elements[1].color=(.27,.11,.045,1);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72
    b=N('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.38;b.inputs['Coat Weight'].default_value=.35;u=N('ShaderNodeOutputMaterial');L(c.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);L(b.outputs[0],u.inputs[0])
def emit(c,s):
    def f(t,N,L): e=N('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;u=N('ShaderNodeOutputMaterial');L(e.outputs[0],u.inputs[0])
    return mat(f)
def screen(pic,s,hole): # hole: the eye looks through it, the room still gets its light
    def f(t,N,L):
        e=N('ShaderNodeEmission');e.inputs[1].default_value=s;u=N('ShaderNodeOutputMaterial')
        if pic: a=N('ShaderNodeTexImage');a.image=bpy.data.images.load(pic,check_existing=True);L(a.outputs[0],e.inputs[0])
        else: e.inputs[0].default_value=(1,1,1,1) if spill else (.62,.70,1,1)
        if hole: h=N('ShaderNodeHoldout');lp=N('ShaderNodeLightPath');m=N('ShaderNodeMixShader');L(lp.outputs['Is Camera Ray'],m.inputs[0]);L(e.outputs[0],m.inputs[1]);L(h.outputs[0],m.inputs[2]);L(m.outputs[0],u.inputs[0])
        else: L(e.outputs[0],u.inputs[0])
    return mat(f)
def static(seed,tint,s): # a channel with nothing on it: soft rolling bands and snow
    def f(t,N,L):
        c=N('ShaderNodeTexCoord');n=N('ShaderNodeTexWhiteNoise');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(110,82,1);sn=N('ShaderNodeVectorMath');sn.operation='FLOOR';w1=N('ShaderNodeTexWave');w1.bands_direction='Y';w1.inputs['Scale'].default_value=1.1;w1.inputs['Distortion'].default_value=1.5;w1.inputs['Phase Offset'].default_value=seed
        L(c.outputs['UV'],mp.inputs[0]);L(mp.outputs[0],sn.inputs[0]);L(sn.outputs[0],n.inputs[0]);L(c.outputs['UV'],w1.inputs[0]);m=N('ShaderNodeMath');m.operation='MULTIPLY_ADD';L(n.outputs[0],m.inputs[0]);m.inputs[1].default_value=.55;L(w1.outputs['Fac'],m.inputs[2]);k=N('ShaderNodeMath');k.operation='MULTIPLY';k.inputs[1].default_value=s;L(m.outputs[0],k.inputs[0]);e=N('ShaderNodeEmission');e.inputs[0].default_value=(*tint,1);L(k.outputs[0],e.inputs[1]);u=N('ShaderNodeOutputMaterial');L(e.outputs[0],u.inputs[0])
    return mat(f)
dark=solid((.012,.011,.015),.42,.1);black=solid((.006,.006,.008),.22);chrome=solid((.62,.60,.58),.22,1);glass=solid((.010,.012,.016),.07,0,1)
paint={'orange':solid((.74,.135,.012),.34,0,.6,.05),'cream':solid((.60,.47,.29),.46,0,.2,.08),'teal':solid((.02,.22,.23),.38,0,.4,.06),'red':solid((.42,.022,.018),.36,0,.5,.06),'grey':solid((.085,.085,.10),.5,.1,.1,.10),'black':solid((.018,.017,.022),.42,.1,.3,.08),'plum':solid((.13,.035,.17),.4,0,.4,.06),'wood':mat(wood)}
def rr(w,h,r,n=9): # a rounded rectangle
    return [(sx*(w/2-r)+r*math.cos(a0+i*math.pi/2/n),sy*(h/2-r)+r*math.sin(a0+i*math.pi/2/n)) for sx,sy,a0 in((1,1,0),(-1,1,math.pi/2),(-1,-1,math.pi),(1,-1,1.5*math.pi)) for i in range(n+1)]
def ring(outer,inner,thick,bevel,m,par,y): # a flat frame with a hole, standing up, facing the reader
    c=bpy.data.curves.new('r','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=thick;c.bevel_depth=bevel;c.bevel_resolution=3
    for p in [outer]+([inner] if inner else []):
        s=c.splines.new('POLY');s.points.add(len(p)-1);s.use_cyclic_u=True
        for q,v in zip(s.points,p): q.co=(*v,0,1)
    o=bpy.data.objects.new('r',c);sc.collection.objects.link(o);o.data.materials.append(m);o.parent=par;o.rotation_euler=(R(90),0,0);o.location=(0,y,0);return o
def cube(s,loc,m,par,bev=.05,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.location=loc;o.parent=par;o.data.materials.append(m)
    if bev: k=o.modifiers.new('b','BEVEL');k.width=bev;k.segments=seg;bpy.ops.object.shade_smooth()
    return o
def cyl(r,d,loc,rot,m,par,bev=.01):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=40);o=bpy.context.object;o.location=loc;o.rotation_euler=rot;o.parent=par;o.data.materials.append(m)
    if bev: k=o.modifiers.new('b','BEVEL');k.width=bev;k.segments=3
    bpy.ops.object.shade_smooth();return o
def bulge(w,h,r,deep,m,par,y): # the curved glass
    n=26;V=[];F=[];U=[]
    P=[]
    for k in range(n+1):
        t=k/n
        for p in rr(w,h,r): P.append((p[0]*t,p[1]*t))
    c=len(rr(w,h,r));f=lambda x,z:y-deep*(1-(2*x/w)**2)*(1-(2*z/h)**2)
    V=[(x,f(x,z),z) for x,z in P];U=[(x/w+.5,z/h+.5) for x,z in P];F=[(k*c+i,k*c+(i+1)%c,(k+1)*c+(i+1)%c,(k+1)*c+i) for k in range(n) for i in range(c)]
    me=bpy.data.meshes.new('g');me.from_pydata(V,[],F);uv=me.uv_layers.new();[uv.data[i].__setattr__('uv',U[me.loops[i].vertex_index]) for i in range(len(me.loops))];me.polygons.foreach_set('use_smooth',[True]*len(F));o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);o.data.materials.append(m);o.parent=par
holes={}
def tv(x,z,w,ratio=1.4,col='grey',rz=0,y=0,side=.0,roll=0,show='off',ant=0,feet=0,name=None):
    """x middle, z bottom, w width of the case; side = width of the panel with the knobs (0: knobs under the glass)"""
    e=bpy.data.objects.new('tv',None);sc.collection.objects.link(e);p=.07*w**.6 # rim
    low=.0 if side else .13*w**.7;sw=w-2*p-side;sh=sw/ratio;h=sh+2*p+low;dep=min(2.4,w*.55);e.location=(x,y,z+h/2+feet);e.rotation_euler=(0,R(roll),R(rz));sx=-side/2;sz=low/2;m=paint[col]
    cube((w,dep,h),(0,dep/2,0),m,e,.07*w**.4,5);cube((w*.8,dep*.5,h*.8),(0,dep*1.15,0),dark,e,.1)
    r=.13*min(sw,sh);o=ring(rr(sw+.16*p*2,sh+.16*p*2,r*1.05),rr(sw-p*.5,sh-p*.5,r),.018*w**.5,.022*w**.5,black,e,-.015);o.location.x=sx;o.location.z=sz
    q=bpy.data.objects.new('q',None);sc.collection.objects.link(q);q.parent=e;q.location=(sx,-.012,sz)
    if name: mt=screen(None,1.0 if spill and name=='main' else 0,True) if name=='main' else screen(None,0 if spill else .22,True)
    elif show=='off' or spill: mt=glass
    elif show.startswith('snow'): mt=static(random.random()*6,{'b':(.30,.42,1),'p':(.85,.30,1),'c':(.25,.9,1),'w':(.75,.8,1)}[show[4]],.25)
    else: mt=screen(O+show+'.png',.5,False)
    if name and PASS=='look': mt=screen(O+f's-{name}.png' if name!='main' else O+'s-main.png',1.15 if name=='main' else .85,False)
    bulge(sw-p*.3,sh-p*.3,r,.035*w**.6,mt,q,0)
    if side:
        cx=w/2-p*.55-side/2;cube((side-.02,.05,sh),(cx,-.005,0),black if col!='black' else paint['grey'],e,.02)
        for i in range(2): cyl(side*.27,.13,(cx,-.07,sh/2-side*(.45+.72*i)),(R(90),0,0),chrome if i==0 else dark,e);cube((side*.05,.02,side*.42),(cx,-.15,sh/2-side*(.45+.72*i)),dark if i==0 else chrome,e,.004)
        k=int((sh-side*1.9)/.085)
        for i in range(k): cube((side*.74,.03,.032),(cx,-.03,-sh/2+.10+i*.085),dark if col!='black' else black,e,.008,2)
    else:
        zz=-h/2+p*.55+low*.42
        for i in range(3): cyl(low*.24,.09,(w/2-p-low*(.45+.72*i),-.04,zz),(R(90),0,0),chrome if i==0 else dark,e)
        k=int((w*.42)/.07)
        for i in range(k): cube((.026,.03,low*.62),(-w/2+p*1.3+i*.07,-.004,zz),dark,e,.006,2)
    if ant:
        cyl(.10,.07,(0,dep*.35,h/2+.03),(0,0,0),dark,e)
        for s in(-1,1): L=ant*(1 if s>0 else .86);a=R(s*(26 if s>0 else 38));cyl(.013,L,(math.sin(a)*L/2,dep*.35,h/2+math.cos(a)*L/2),(0,a,0),chrome,e,0);bpy.ops.mesh.primitive_uv_sphere_add(radius=.032,location=(math.sin(a)*L,dep*.35,h/2+math.cos(a)*L));bpy.context.object.parent=e;bpy.context.object.data.materials.append(chrome)
    if feet:
        for s in(-1,1): cyl(.05,feet,(s*w*.38,dep*.2,-h/2-feet/2),(0,0,0),dark,e);cyl(.05,feet,(s*w*.38,dep*.8,-h/2-feet/2),(0,0,0),dark,e)
    if name: holes[name]=(q,sw-p*.3,sh-p*.3)
    return z+h+feet # where the next one stands
exec(open(D+view+'.py').read())
# --- the room
def fl(t,N,L):
    b=N('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.012,.010,.018,1);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.55;n.inputs['Detail'].default_value=7;m=N('ShaderNodeMapRange');m.inputs[1].default_value=.38;m.inputs[2].default_value=.62;m.inputs[3].default_value=.07;m.inputs[4].default_value=.34;L(n.outputs[0],m.inputs[0]);L(m.outputs[0],b.inputs['Roughness']);b.inputs['Specular IOR Level'].default_value=.8;n2=N('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=9;x=N('ShaderNodeBump');x.inputs['Strength'].default_value=.05;L(n2.outputs[0],x.inputs['Height']);L(x.outputs[0],b.inputs['Normal']);u=N('ShaderNodeOutputMaterial');L(b.outputs[0],u.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=120);bpy.context.object.data.materials.append(mat(fl));bpy.ops.mesh.primitive_plane_add(size=120,location=(0,4.6,0),rotation=(R(90),0,0));bpy.context.object.data.materials.append(solid((.05,.042,.075),.8,0,0,.4))
def area(loc,to,size,col,e):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def bulb(loc,r,col,e):
    l=bpy.data.lights.new('p','POINT');l.shadow_soft_size=r;l.energy=e;l.color=col;o=bpy.data.objects.new('p',l);o.location=loc;sc.collection.objects.link(o)
if not spill: lights(area,bulb)
else: # the big screen's own glass is flat and lights little: a soft lamp in front of it does the rest
    q=holes['main'][0];bpy.context.view_layer.update();c=q.matrix_world.translation;k=holes['main'][1]
    area((c.x,c.y-k*.62,c.z),(c.x,c.y,c.z),k*.8,(1,1,1),k*k*7);area((c.x,c.y-.9,c.z-holes['main'][2]*.3),(c.x,c.y-3,-1),k*.7,(1,1,1),k*k*2)
bpy.context.view_layer.update();sc.render.filepath=O+f'{view}-{PASS}.png'
json.dump({k:[[round(v.x*100,3),round((1-v.y)*100,3)] for v in (view3(sc,sc.camera,q.matrix_world@Vector((sx*a/2,-.02,sz*b/2))) for sx,sz in((-1,1),(1,1),(1,-1),(-1,-1)))] for k,(q,a,b) in holes.items()},open(O+view+'.json','w'))
sc.cycles.sample_clamp_indirect=6;bpy.ops.render.render(write_still=True)
