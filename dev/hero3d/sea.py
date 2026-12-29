import bpy,sys,math,time;bpy.ops.wm.read_factory_settings(use_empty=True);D=math.radians
s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=int(sys.argv[1]);c.use_denoising=True;c.max_bounces=4;W,H=2640,1200;k=float(sys.argv[2]);s.render.resolution_x=int(W*k);s.render.resolution_y=int(H*k);s.view_settings.view_transform='Standard'
HZ=900/1200  # the horizon sits here from the top
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co;co.location=(0,0,2.2);co.rotation_euler=(D(90),0,0);cam.lens=30;cam.clip_end=9000;cam.shift_y=(HZ-.5)*H/W
Y=2000;w=36/30*Y;h=w*900/2640
im=bpy.data.images.load(__import__('os').path.abspath('back.png'));me=bpy.data.meshes.new('b');ex=1.0
me.from_pydata([(-w/2,Y,2.2),(w/2,Y,2.2),(w/2,Y,2.2+h),(-w/2,Y,2.2+h)],[],[(0,1,2,3)]);u=me.uv_layers.new()
for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]): u.data[i].uv=q
m=bpy.data.materials.new('b');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links.new;t=n.new('ShaderNodeTexImage');t.image=im;t.extension='EXTEND';e=n.new('ShaderNodeEmission');l(t.outputs[0],e.inputs[0]);l(e.outputs[0],n['Material Output'].inputs[0]);me.materials.append(m);o=bpy.data.objects.new('b',me);s.collection.objects.link(o)
wo=bpy.data.worlds.new('w');s.world=wo;wo.use_nodes=True;wo.node_tree.nodes['Background'].inputs[0].default_value=(.05,.20,.55,1);wo.node_tree.nodes['Background'].inputs[1].default_value=1
# real waves near the camera, a plain bumped sheet beyond
bpy.ops.mesh.primitive_plane_add(size=1);near=bpy.context.object;oc=near.modifiers.new('o','OCEAN');oc.geometry_mode='GENERATE';oc.repeat_x=5;oc.repeat_y=6;oc.resolution=12;oc.viewport_resolution=12;oc.spatial_size=60;oc.wave_scale=.42;oc.choppiness=1.1;oc.wind_velocity=7;oc.wave_alignment=.2;oc.wave_scale_min=.02;oc.random_seed=4;near.location=(-150,1,0)
bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_plane_add(size=1);far=bpy.context.object;far.scale=(6000,4000,1);far.location=(0,2290,-.02)
wm=bpy.data.materials.new('w');wm.use_nodes=True;n=wm.node_tree.nodes;l=wm.node_tree.links.new;p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(.006,.10,.20,1);p.inputs['Roughness'].default_value=.05;p.inputs['IOR'].default_value=1.33
g=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.55,1.0,1);t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.4;t.inputs['Detail'].default_value=8;t.inputs['Roughness'].default_value=.6;b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.22;l(g.outputs['Position'],mp.inputs[0]);l(mp.outputs[0],t.inputs['Vector']);l(t.outputs[0],b.inputs['Height']);l(b.outputs[0],p.inputs['Normal'])
near.data.materials.append(wm);w2=wm.copy();q=w2.node_tree.nodes;[setattr(x.inputs['Scale'],'default_value',.16) for x in q if x.type=='TEX_NOISE'];[setattr(x.inputs['Distance'],'default_value',2.6) for x in q if x.type=='BUMP'];far.data.materials.append(w2)
T=time.time();s.render.filepath=__import__('os').getcwd()+'/'+sys.argv[3];bpy.ops.render.render(write_still=True);print('T',time.time()-T)
