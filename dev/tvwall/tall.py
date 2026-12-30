# the wall for phones: the big set across the whole width, two games on top of it and two under it
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.sensor_fit='HORIZONTAL';cam.lens=78;co.location=(0,-20.4,5.6);co.rotation_euler=(R(90),0,0);cam.shift_y=.085
a=tv(-2.32,0,4.35,1.5,'plum',rz=3,y=-.1,name='c');b=tv(2.32,0,4.35,1.5,'cream',rz=-3,y=-.1,name='d')
t=tv(0,max(a,b),8.75,1.7778,'orange',y=-.45,name='main')
a=tv(-2.3,t,4.1,1.5,'teal',rz=5,y=-.05,name='a',ant=1.0);tv(2.25,t,4.2,1.5,'wood',rz=-4,y=-.05,name='b');tv(2.4,a-.03,1.75,1.3,'red',rz=-6,y=.3,show='ham1')
tv(-6.6,0,3.6,1.3,'grey',rz=8,y=.4,show='snowb');tv(6.6,0,3.6,1.3,'black',rz=-8,y=.4,show='snowp')
def lights(area,bulb):
    bulb((-3.4,3.1,9),.8,(.48,.12,1),420);bulb((3.4,3.1,9),.8,(.05,.42,1),420);bulb((0,3.2,4),.8,(1,.20,.10),170)
    area((-6,-13,14),(-2,0,6),7,(.78,.72,1),820);area((8,-12,9),(3,0,5),6,(1,.66,.46),600);area((0,-9,0),(0,0,.2),6,(.5,.35,1),25)
