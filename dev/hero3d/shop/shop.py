# shop.py : the floating things of the web camp's card, rendered with Blender (pip install bpy). python shop.py [name ...] -> out/<name>.png
import bpy,math,sys,os
D=os.path.dirname(os.path.abspath(__file__));os.makedirs(D+'/out',exist_ok=True);R=math.radians
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=96;s.cycles.use_denoising=True;s.cycles.device='CPU';s.render.film_transparent=True
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.25;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=.55
    for loc,rot,e,sz in(((-4,-4,6),(R(40),0,R(-40)),650,4),((5,-2,3),(R(65),0,R(68)),220,3),((0,4,5),(R(-45),0,0),260,5)):
        l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=sz;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=rot;s.collection.objects.link(o)
    c=bpy.data.cameras.new('c');c.lens=85;o=bpy.data.objects.new('c',c);o.location=(0,-11,0);o.rotation_euler=(R(90),0,0);s.collection.objects.link(o);s.camera=o;return s
def mat(name,rgb,rough=.55,metal=0,coat=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*[(v/255)**2.2 for v in rgb],1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;return m
def box(size,loc,m,bev=.02,seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=size;bpy.ops.object.transform_apply(location=False,scale=True);o.data.materials.append(m)
    if bev: x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=seg
    bpy.ops.object.shade_smooth_by_angle(angle=R(40));return o
def slab(w,h,d,r,loc,m,bev=.03):  # a plate with round corners standing in x z, thick in y
    v=[];n=14
    for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=R(a0+90*i/n);v.append((cx+r*math.cos(a),0,cz+r*math.sin(a)))
    k=len(v);V=[(x,-d/2,z) for x,_,z in v]+[(x,d/2,z) for x,_,z in v];F=[list(range(k)),list(range(2*k-1,k-1,-1))]+[[i,i+k,(i+1)%k+k,(i+1)%k] for i in range(k)]
    me=bpy.data.meshes.new('s');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('s',me);bpy.context.scene.collection.objects.link(o);o.location=loc;me.materials.append(m)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    if bev: x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=5;x.limit_method='ANGLE'
    bpy.ops.object.shade_smooth_by_angle(angle=R(40));return o
def hold(rot):
    e=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o.type in('MESH','CURVE') : o.parent=e
    e.rotation_euler=[R(a) for a in rot]
def phone():
    reset();body=mat('body',(34,40,38),.32,.75);slab(1.56,3.24,.17,.25,(0,0,0),body,.035);slab(1.50,3.18,.02,.225,(0,-.083,0),mat('glass',(8,8,9),.12,0,1),.004)
    s=slab(1.42,3.10,.004,.19,(0,-.0965,0),mat('x',(0,0,0)),0);m=bpy.data.materials.new('scr');m.use_nodes=True;t=m.node_tree;t.nodes.clear();im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+'/screen.png');e=t.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=1;gl=t.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.08;mx=t.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.05;o=t.nodes.new('ShaderNodeOutputMaterial');co=t.nodes.new('ShaderNodeTexCoord')
    t.links.new(co.outputs['UV'],im.inputs[0]);t.links.new(im.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],mx.inputs[1]);t.links.new(gl.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0]);s.data.materials[0]=m
    uv=s.data.uv_layers.new(name='u')
    for l in s.data.loops: v=s.data.vertices[l.vertex_index].co;uv.data[l.index].uv=(v.x/1.42+.5,v.z/3.10+.5)
    slab(.44,.125,.006,.06,(0,-.099,1.40),mat('isl',(0,0,0),.2),0)
    for z,h in((.75,.34),(.30,.34)): box((.03,.06,h),(-.785,0,z),body,.012)
    hold((-14,-17,-27))
def parcel(rgb,tape,rot):
    def f():
        reset();m=mat('p',rgb,.62);box((1.7,1.25,.80),(0,0,-.10),m,.045);box((1.76,1.31,.30),(0,0,.40),m,.045);t=mat('t',tape,.35);box((.30,1.325,.312),(0,0,.40),t,.02);box((.30,1.262,.80),(0,0,-.10),t,.02);hold(rot)
    return f
def bag(rgb,rot):
    def f():
        reset();m=mat('p',rgb,.6);bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(1.45,.62,1.75);bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m)
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT')
        for p in o.data.polygons: p.select=p.normal.z>.9
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.delete(type='FACE');bpy.ops.object.mode_set(mode='OBJECT')
        for v in o.data.vertices:
            if v.co.z>0: v.co.x*=1.06;v.co.y*=1.12
        s=o.modifiers.new('s','SOLIDIFY');s.thickness=.03;b=o.modifiers.new('b','BEVEL');b.width=.02;b.segments=3
        for y in(-.32,.32):
            bpy.ops.mesh.primitive_torus_add(major_radius=.32,minor_radius=.028,major_segments=64,minor_segments=16,location=(0,y,.86),rotation=(R(90),0,0));h=bpy.context.object;h.scale=(1,1.25,1);h.data.materials.append(mat('h',(29,23,18),.5));bpy.ops.object.shade_smooth()
        hold(rot)
    return f
S={'phone':(phone,800,1180,66),'orange':(parcel((232,112,34),(255,226,196),(24,14,32)),620,560,150),'green':(parcel((38,74,64),(196,214,204),(-26,-18,-38)),620,560,150),'blue':(bag((122,156,180),(14,20,-34)),560,720,92)}
for n in(sys.argv[1:] or S):
    f,w,h,lens=S[n];f();s=bpy.context.scene;s.camera.data.lens=lens;s.camera.data.sensor_fit='VERTICAL' if h>w else 'HORIZONTAL';s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard' if n=='phone' else 'AgX';s.view_settings.look='None' if n=='phone' else 'AgX - Medium High Contrast';s.view_settings.exposure=0 if n=='phone' else .3;s.render.filepath=D+'/out/'+n+'.png';bpy.ops.render.render(write_still=True)
# then: phone and orange are trimmed and saved as webp (phone 481x900, orange 420 wide). green and blue are blurred in the picture itself, not by the page
# (green: 300 wide + gaussian 6, blue: 340 wide + gaussian 10, colour multiplied by alpha while blurring), so the page has nothing to compute. All to web/public/home26/camp.
