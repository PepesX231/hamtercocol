# realesr-general-x4v3 (SRVGGNetCompact, 32 convs, PReLU, x4) from its .pth, run by onnxruntime without torch
import zipfile,pickle,io,sys,os,numpy as np,cv2,time
def load(p):
    z=zipfile.ZipFile(p);n=[i for i in z.namelist() if i.endswith('data.pkl')][0];r=n[:-8]
    class U(pickle.Unpickler):
        def find_class(s,m,c):
            if c=='_rebuild_tensor_v2': return lambda st,off,size,stride,*a:np.frombuffer(z.read(r+'data/'+st),'f4')[off:off+int(np.prod(size))].reshape(size)
            if c=='OrderedDict': return type('D',(dict,),{})
            if c=='FloatStorage': return 'f4'
            raise ValueError(m+c)
        def persistent_load(s,i): return i[2]
    return U(io.BytesIO(z.read(n))).load()
import onnx;from onnx import helper as h,numpy_helper as nh
if not os.path.exists('up/gen.onnx'):
    d=load('up/gen.pth');d=d.get('params_ema',d.get('params',d));nodes=[];ini=[];x='x';ks=sorted({int(k.split('.')[1]) for k in d})
    for k in ks:
        w=d[f'body.{k}.weight']
        if w.ndim==4:
            ini+=[nh.from_array(w.copy(),f'w{k}'),nh.from_array(d[f'body.{k}.bias'].copy(),f'b{k}')];nodes.append(h.make_node('Conv',[x,f'w{k}',f'b{k}'],[f'o{k}'],pads=[1]*4))
        else:
            ini.append(nh.from_array(w.reshape(-1,1,1).copy(),f'w{k}'));nodes.append(h.make_node('PRelu',[x,f'w{k}'],[f'o{k}']))
        x=f'o{k}'
    nodes.append(h.make_node('DepthToSpace',[x],['s'],blocksize=4,mode='CRD'));ini.append(nh.from_array(np.array([1,1,4,4],'f4'),'sc'))
    nodes.append(h.make_node('Resize',['x','','sc'],['n'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'));nodes.append(h.make_node('Add',['s','n'],['y']))
    g=h.make_graph(nodes,'g',[h.make_tensor_value_info('x',1,[1,3,None,None])],[h.make_tensor_value_info('y',1,None)],ini);onnx.save(h.make_model(g,opset_imports=[h.make_opsetid('',13)],ir_version=8),'up/gen.onnx')
import onnxruntime as o
so=o.SessionOptions();so.intra_op_num_threads=4;s=o.InferenceSession('up/gen.onnx',so)
for f in sys.argv[1:]:
    t=time.time();a=cv2.imread('in/'+f)[...,::-1].astype('f4')/255
    y=s.run(None,{'x':a.transpose(2,0,1)[None]})[0][0].transpose(1,2,0).clip(0,1);y=cv2.resize(y,(2304,1296),interpolation=cv2.INTER_AREA)
    cv2.imwrite('x4/'+f,(y[...,::-1]*255).astype('u1'));print(f,round(time.time()-t,1),flush=True)
