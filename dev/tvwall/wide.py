# the wide wall: the big orange set in the middle, two games on each side, quiet sets all round
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=35;co.location=(0,-19.2,3.6);co.rotation_euler=(R(90),0,0);cam.shift_y=.012
t=tv(0,.36,9.7,1.7778,'orange',side=1.0,y=-.6,name='main')
cube((10.1,2.7,.36),(0,.72,.18),paint['black'],None,.04)
tv(-3.0,t,2.7,1.35,'cream',rz=3,y=.1,show='snowb',ant=.9);tv(-.15,t,2.35,1.35,'black',rz=-2,y=.2,show='ham1');tv(2.9,t,3.0,1.45,'wood',rz=-4,side=.5,y=.1,show='snowp')
# left
a=tv(-7.05,0,3.95,1.5,'wood',rz=8,side=.56,y=-.3,name='a');b=tv(-7.0,a,3.7,1.5,'teal',rz=10,y=-.2,name='b');tv(-6.5,b,1.9,1.3,'black',rz=5,y=.1,show='off',ant=.75)
c=tv(-10.75,0,2.9,1.3,'grey',rz=15,y=-.5,show='snowc');c=tv(-10.6,c,2.6,1.3,'red',rz=12,y=-.45,show='ham2');c=tv(-10.5,c,3.0,1.35,'cream',rz=15,side=.5,y=-.4,show='off')
# right
a=tv(7.05,0,3.75,1.5,'plum',rz=-8,y=-.3,name='c');b=tv(7.0,a,3.95,1.5,'cream',rz=-10,side=.56,y=-.2,name='d');tv(6.6,b,2.0,1.3,'red',rz=-6,y=.1,show='off',ant=.8)
c=tv(10.6,0,3.0,1.35,'black',rz=-15,side=.5,y=-.5,show='ham3');c=tv(10.65,c,2.7,1.3,'wood',rz=-12,y=-.45,show='snoww');c=tv(10.5,c,2.8,1.3,'teal',rz=-17,y=-.4,show='snowb')
def lights(area,bulb):
    bulb((-7.4,3.1,6.2),.8,(.48,.12,1),420);bulb((7.4,3.1,6.2),.8,(.05,.42,1),420);bulb((-1.2,3.2,7.0),.8,(1,.20,.10),170);bulb((-5.2,2.6,.6),.5,(.6,.1,1),90);bulb((5.2,2.6,.6),.5,(.1,.4,1),90)
    area((-7,-13,11),(-3,0,3),7,(.78,.72,1),760);area((9,-12,8),(4,0,3),6,(1,.66,.46),560);area((0,-9,-.0),(0,0,.2),6,(.5,.35,1),25)
