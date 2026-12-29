# the three mascots as soft 3D toys: one smooth body from blended shapes, short fuzz, faces drawn like the 2D art
import bpy,numpy as np,math
from skimage import measure
from scipy.spatial import cKDTree
BLK=(.012,.009,.008)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r,R=None):
    q=p-np.array(c); 
    if R is not None: q=q@R
    r=np.array(r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/r**2,axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,r0,r1):
    a=np.array(a);b=np.array(b);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-t[...,None]*(b-a),axis=-1)-(r0+(r1-r0)*t)
def mat(name,col=None,rough=.5,attr=None,coat=0,emit=None,sss=0,**kw):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes['Principled BSDF']
    if col: n.inputs['Base Color'].default_value=(*col,1)
    n.inputs['Roughness'].default_value=rough;n.inputs['Coat Weight'].default_value=coat;n.inputs['Coat Roughness'].default_value=.08
    if attr:
        a=m.node_tree.nodes.new('ShaderNodeAttribute');a.attribute_name=attr;m.node_tree.links.new(a.outputs['Color'],n.inputs['Base Color'])
    if sss: n.inputs['Subsurface Weight'].default_value=sss;n.inputs['Subsurface Radius'].default_value=(.12,.05,.03)
    if emit: n.inputs['Emission Color'].default_value=(*emit,1);n.inputs['Emission Strength'].default_value=kw.get('es',1)
    return m
def mesh(name,v,f,m,par=None,smooth=True):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if par: o.parent=par
    return o
def tube(pts,r,m,par,taper=False,res=6):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1);s.points[i].radius=(1-.85*i/(len(pts)-1)) if taper else 1
    s.use_endpoint_u=True;s.order_u=3;s.resolution_u=8;c.materials.append(m);o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.parent=par;return o
def ball(c,r,m,par,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=c,rotation=rot);o=bpy.context.object;o.scale=r;bpy.ops.object.shade_smooth();o.data.materials.append(m);o.parent=par;return o
MOUTH=dict(calico=((0,-.80,1.02),(.21,.3,.22)),peach=((0,-.80,1.04),(.18,.3,.17)),grey=((0,-.80,1.04),(.085,.3,.15)))
def field(kind,p):
    d=ell(p,(0,.02,1.32),(.80,.66,.60))
    for s in (-1,1): d=smin(d,ell(p,(s*.42,-.24,1.10),(.40,.36,.33)),.16)
    d=smin(d,ell(p,(0,.02,.55),(.70,.62,.62)),.22)
    d=smin(d,ell(p,(0,-.16,.5),(.52,.5,.48)),.15)
    for s in (-1,1):
        e=ell(p,(s*.52,.02,1.86),(.21,.12,.22));e=np.maximum(e,-ell(p,(s*.525,-.13,1.87),(.125,.1,.14)));d=smin(d,e,.07)
    A=dict(calico=[((-.5,-.08,.86),(-1.08,-.22,1.42)),((.5,-.08,.86),(1.08,-.22,1.42))],peach=[((-.56,-.2,.82),(-.2,-.70,.72)),((.56,-.2,.82),(.2,-.70,.72))],grey=[((-.5,-.1,.86),(-1.1,-.3,.9)),((.5,-.1,.86),(1.02,-.25,1.36))])[kind]
    for a,b in A: d=smin(d,cap(p,a,b,.19,.145),.10)
    F=dict(calico=[(-.42,-.36,.02),(.30,-.22,-.06)],peach=[(-.32,-.34,-.02),(.32,-.34,-.02)],grey=[(-.40,-.56,.18),(.46,-.52,.26)])[kind]
    for x,y,z in F: d=smin(d,ell(p,(x,y,z),(.20,.30,.15) if kind!='grey' else (.19,.24,.21)),.08)
    c,r=MOUTH[kind];d=np.maximum(d,-ell(p,c,r));return d,F,A
C=dict(orange=(1,.29,.006),white=(.93,.90,.86),peach=(.93,.43,.17),grey=(.29,.25,.31),dgrey=(.09,.075,.10),pink=(.96,.38,.36),dark=(.20,.012,.015))
def paint(kind,v,F,A):
    x,y,z=v.T;n=len(v);c=np.tile(C['white'],(n,1)).astype(float)
    def put(m,k): 
        m=np.clip(m,0,1)[:,None];c[:]=c*(1-m)+np.array(C[k])*m
    st=lambda e,w=.02:np.clip(.5-e/w,0,1)
    if kind=='calico':
        # the orange patch: over its right ear and eye, ends in a soft curve
        put(st(np.maximum(x-.05-.10*np.sin((z-1.2)*4),1.13-z+.12*np.maximum(-x-.45,0)*-3)),'orange');put(st(-ell(v,(0,0,1.5),(.84,2,2)),.03)*(x<-.6),'white')
    if kind=='peach':
        face=np.minimum(ell(v,(-.33,-.62,1.06),(.40,.5,.235)),ell(v,(.33,-.62,1.06),(.40,.5,.235)));bel=ell(v,(0,-.6,.42),(.46,.5,.47))
        put(st(-np.minimum(face,bel)),'peach')
    if kind=='grey':
        face=np.minimum(ell(v,(-.27,-.62,1.08),(.36,.5,.23)),ell(v,(.27,-.62,1.08),(.36,.5,.23)));bel=ell(v,(0,-.6,.45),(.45,.5,.5));fr=np.minimum(face,bel)
        put(st(-fr),'grey')
        s=np.zeros(n)
        for sx,w in ((0,.045),(-.2,.035),(.2,.035)): s=np.maximum(s,st(np.maximum(np.abs(x-sx*(1+(z-1.6)*.6))-w*np.clip((z-1.52)*4,0,1),1.55-z)))
        for zz in (.42,.62,.82,1.28): s=np.maximum(s,st(np.maximum(np.abs(z-zz-.12*(np.abs(x)-.6))-.035,.52-np.abs(x)))*(y>-.45)*(fr>.03))
        put(s*(np.abs(x)<.9),'dgrey')
    for s in (-1,1): put(st(ell(v,(s*.525,-.10,1.865),(.135,.12,.15)),.03),'pink')
    if kind!='calico':
        for a,b in (A if kind=='grey' else []): put(st(np.linalg.norm(v-np.array(b),axis=1)-.155,.05),'pink')
        for f in F: put(st(np.maximum(ell(v,(f[0],f[1]-.05,f[2]),(.21,.30,.2)),y-(f[1]+.02)),.05),'pink')
    else:
        f=F[0];  # paw pads
        for dx,dz,r in ((0,-.01,.075),(-.09,.07,.032),(0,.105,.032),(.09,.07,.032)): put(st(np.hypot(x-f[0]-dx,z-f[2]-dz)-r,.015)*(y<f[1]-.18),'pink')
    mc,mr=MOUTH[kind];cav=ell(v,mc,mr);put(st(np.abs(cav)-.012,.01)*(y<-.3),'dark');return c,cav
def surf_y(kind,x,z):
    ys=np.linspace(-1.2,0,1400);p=np.stack([np.full_like(ys,x),ys,np.full_like(ys,z)],-1);d=field(kind,p)[0];i=np.argmax(d<0);return ys[i]
def fur(kind,v,f,F,A,cav,root,fuzz,seed,flen,jit,rad):
    rng=np.random.default_rng(seed);t=v[f];cr=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ar=np.linalg.norm(cr,axis=1);ok=cav[f].min(1)>.02;pr=ar*ok;i=rng.choice(len(f),fuzz,p=pr/pr.sum());u=rng.random((fuzz,2));u=np.where(u.sum(1,keepdims=True)>1,1-u,u)
    P=t[i,0]+u[:,:1]*(t[i,1]-t[i,0])+u[:,1:]*(t[i,2]-t[i,0]);e=1e-3
    n=np.stack([field(kind,P+np.eye(3)[k]*e)[0]-field(kind,P-np.eye(3)[k]*e)[0] for k in range(3)],-1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    c2,_=paint(kind,P,F,A);L=flen*rng.uniform(.6,1.25,fuzz)[:,None];b=n+rng.normal(0,jit,(fuzz,3))+np.array([0,0,-.35]);b/=np.linalg.norm(b,axis=1,keepdims=True)
    pts=np.stack([P-n*.004,P+n*L*.55,P+n*L*.55+b*L*.55],1)
    h=bpy.data.hair_curves.new(kind+'fur');h.add_curves([3]*fuzz);h.attributes['position'].data.foreach_set('vector',pts.astype('f').ravel())
    r=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT');r.data.foreach_set('value',np.tile([.0034*rad,.0028*rad,.0008*rad],fuzz).astype('f'))
    ca=h.attributes.new('col','FLOAT_COLOR','CURVE');ca.data.foreach_set('color',np.c_[np.clip(c2*rng.uniform(.96,1.04,(fuzz,1)),0,1),np.ones(fuzz)].astype('f').ravel())
    ho=bpy.data.objects.new(kind+'fur',h);bpy.context.collection.objects.link(ho);ho.parent=root;h.materials.append(mat(kind+'fur',rough=.6,attr='col'))
def hamster(kind,N=150,fuzz=170000,seed=1,flen=.034,jit=.33,rad=1.):
    root=bpy.data.objects.new(kind,None);bpy.context.collection.objects.link(root)
    lo=np.array([-1.35,-1.1,-.3]);hi=np.array([1.35,.85,2.2]);st=2.7/N
    g=np.stack(np.meshgrid(*[np.arange(a,b,st) for a,b in zip(lo,hi)],indexing='ij'),-1);d,F,A=field(kind,g)
    v,f,nr,_=measure.marching_cubes(d,0,spacing=(st,)*3);v=v+lo;col,cav=paint(kind,v,F,A)
    skin=mat(kind+'skin',rough=.48,attr='col',sss=.10);skin.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.12;skin.node_tree.nodes['Principled BSDF'].inputs['Sheen Roughness'].default_value=.4;o=mesh(kind+'body',v.tolist(),f[:,::-1].tolist(),skin,root)
    a=o.data.color_attributes.new('col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f').ravel())
    if fuzz: fur(kind,v,f,F,A,cav,root,fuzz,seed,flen,jit,rad)
    # face
    ink=mat('ink',BLK,.25,coat=.6);pt=lambda x,z,o=.022:(x,surf_y(kind,x,z)-o,z)
    if kind!='grey':
        for s in (-1,1):
            for q in ([(.52,1.50),(.40,1.50),(.29,1.455),(.20,1.39)],[(.50,1.33),(.40,1.35),(.30,1.36),(.20,1.39)]): tube([pt(s*a,b,.03) for a,b in q],.031,ink,root)
        ny=1.27
    else:
        wh=mat('eye',(.95,.95,.95),.12,coat=1)
        for s in (-1,1):
            y=surf_y(kind,s*.33,1.45);ball((s*.33,y+.05,1.45),(.205,.13,.205),wh,root,(math.radians(-14),0,0));ball((s*.31,y-.078,1.445),(.052,.022,.052),ink,root)
            bpy.ops.mesh.primitive_torus_add(location=(s*.33,y+.035,1.45),rotation=(math.radians(76),0,s*.18),major_radius=.205,minor_radius=.018,major_segments=60);t=bpy.context.object;bpy.ops.object.shade_smooth();t.data.materials.append(ink);t.parent=root
        ny=1.27
    ball((0,surf_y(kind,0,ny)-.02,ny),(.085,.055,.058),ink if kind!='grey' else mat('nose',(.85,.25,.25),.3,coat=.5),root)
    tg=mat('tongue',(.93,.27,.27),.35,coat=.3,sss=.2);mc,mr=MOUTH[kind];my=surf_y(kind,0,mc[2]+mr[2]+.03)
    ball((0,my+.13,mc[2]-mr[2]*.55),(mr[0]*.72,.13,mr[2]*.5),tg,root)
    if kind!='calico':
        pass
    ball((0,my+.055,mc[2]+mr[2]*.78),(mr[0]*.42,.035,mr[2]*.30),mat('tooth',(.95,.94,.9),.2,coat=.6),root)
    for s in (-1,1): tube([pt(0,ny-.05),pt(s*.05,ny-.075),pt(s*.13,ny-.085),pt(s*.2,ny-.05)],.0145,ink,root)
    if kind!='calico':
        for s in (-1,1):
            for dz in (0,.09): 
                p=pt(s*.66,1.10+dz,.0);tube([p,(p[0]+s*.18,p[1]-.05,p[2]+.03+dz*.3),(p[0]+s*.36,p[1]-.02,p[2]+.02+dz*.9)],.007,ink,root,True)
    return root
