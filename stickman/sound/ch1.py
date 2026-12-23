# 0:33 - 2:06. Uses the helpers of mix.py: add, hit, seg, amb, blow, room, knock, wd (start of the word nearest to a time)
def C(x):
    k=min(W_,key=lambda a:abs(a[1]-x))[1];return (k if abs(k-x)<.17 else x)-2*F
E1=C(126.9)
# beds
amb(C(33.5),C(38.7),'2740',150,-19,lp=1600);amb(C(38.7),C(43.9),'0267',12,-9);amb(C(43.9),C(46.4),'2740',310,-25,lp=600);amb(C(46.4),C(49.9),'1632',70,-9);amb(C(49.9),C(52.0),'2372',30,-8);amb(C(52.0),C(53.7),'1632',80,-9)
amb(C(53.7),C(59.2),'0229',3,-12,lp=3500);amb(C(59.2),C(61.7),'2372',40,-7);amb(C(61.7),C(72.1),'2740',330,-24,lp=700);amb(C(72.1),C(74.1),'2740',350,-24,lp=600);amb(C(74.1),C(82.7),'1632',20,-7);amb(C(82.7),C(87.6),'2372',50,-10);amb(C(87.6),C(91.1),'2372',60,-6)
amb(C(91.1),C(97.8),'0864',10,-9,lp=1500);amb(C(97.8),C(105.6),'0229',14,-14,lp=3000);amb(C(105.6),C(110.1),'0267',40,-10);amb(C(110.1),C(114.7),'2372',70,-9);amb(C(114.7),C(119.5),'2372',80,-7);amb(C(119.5),E1,'0864',30,-8,lp=1300)
# detention, four crews
for i in range(5):add(C(33.5)+.15+i*.22,seg('3233',1+i*.4,.18,fi=.01,fo=.05),-11,.1,name='pencil')
add(C(34.9)-.05,seg('2031',12,1.6,fi=.1,fo=.8,lp=2600),-9,.6,name='siren outside');add(C(34.9)+.05,room(hit('0303',1,.6,lp=2500)),-7,.4,name='door flies open')
for i in range(8):add(C(34.9)+.12+i*.15,hit('1318',i,.25),-10,.5-.08*i,name='boots')
add(C(36.2)+.35,hit('0516',1,.4),-14,.4,name='bag set down')
# flying lessons
for i in range(4):add(C(38.7)+.1+i*.32,hit('1788',i,.45),-10,-.5+i*.3,name='little capes')
add(C(40.0)+1.05,hit('1797',0,.5),-9,-.1,name='through the hoop');add(C(40.0)+1.62,hit('0543',0,.6,pitch=.8),-10,.1,name='head on the hoop')
add(C(41.9)+.2,seg('1632',30,1.4,fi=.4,fo=.6),-6,-.3,name='wind')
add(C(48.0),hit('2380',0,.3,lp=5000),-15,0,name='star');r=wd(52.9)
add(r,room(hit('3061',0,.35),.4),-6,0,name='star turns red');add(r+.02,seg('2031',4,.7,fi=.02,fo=.5,lp=2200),-10,.3,name='alarm')
# the emergency line
for x,g in ((53.7,-8),(56.0,-15)):add(C(x)+.05,seg('0253',.05,1.0,fi=.01,fo=.3),g,-.3,name='telephone')
add(C(58.0)+.05,seg('3233',2,.8,fi=.03,fo=.1),-9,0,name='route on the map');add(C(58.0)+.80,hit('1220',0,.25),-10,.2)
b=wd(60.4);add(C(59.2)+.2,hit('0916',0,.45),-7,-.35,name='bark');add(C(59.2)+.72,hit('0916',1,.4),-7,-.3);add(b,hit('1249',0,.2),-5,-.1,name='bite');add(b,seg('0671',3,.35,fo=.2),-6,0,name='trousers tear')
# the notebook
add(C(61.7)-.05,room(hit('1704',0,.9)),-9,.5,name='door')
for i in range(4):add(C(61.7)+.3+i*.36,hit('1318',i+2,.25,lp=1500),-15,.4-.1*i,name='tired steps')
add(C(63.6)+.35,seg('1251',9,.5,fi=.05,fo=.2),-10,.1,name='pocket')
for i in range(9):add(C(65.3)+.1+i*.38,seg('3233',.6+(i*.9)%8,.30,fi=.01,fo=.06),-7,0,name='pencil on paper')
add(C(69.9)+.55,hit('2211',0,.8),-7,.1,name='page turns')
# the gorilla drinks
g=C(74.1);
for i in range(2):add(g+.15+i*.6,hit('1023',0,1.2,pitch=.7,lp=200),-3,-.2+i*.4,name='giant step')
add(g+.75,seg('0435',1,2.0,lp=1500,fi=.2,fo=.6),-8,.1,name='steel arms');blow(g+1.7,-2,room(hit('0303',0,1.2,pitch=.6),.6),0,'aquarium torn out')
add(C(77.6)+.35,seg('1519',.1,1.4,fi=.1,fo=.4),-4,-.2,name='water pours');add(C(77.6)+.5,seg('1652' if os.path.exists(raw+'/1652.mp3') else '1074',1,1.1,pitch=.6,fi=.1,fo=.3),-6,.1,name='gulps')
for i in range(8):x=C(79.4)+.35+i*.13;add(x,hit('0516',i,.4,pitch=.85),-6,-.6+i*.17,name='hero lands');add(x,hit('1023',0,.5,lp=240),-10,0)
for i in range(3):add(C(79.4)+1.5+i*.5,hit('1788',i,.6),-10,-.3+i*.3,name='capes')
for i in range(11):add(C(82.7)+.1+i*.42,hit('3333' if i%2 else '3335',0,.3,pitch=1.1),-13,-.3+.2*(i%4),name='penguin runs')
for i in range(6):add(C(82.7)+.05+i*.78,seg('3205',.3,.6,lp=1800,fi=.1,fo=.2),-13,.1,name='revolving door')
# the house
h=wd(89.0)+.12;add(h-1.0,seg('0573',.4,1.0,lp=1800,fi=.6,fo=.03,pitch=.8),-1,.2,name='falling glass');blow(h,2,room(hit('0303',0,1.4,pitch=.5),.7),-.2,'the house is hit');add(h,seg('0148',0,1.6,fi=.005,fo=.8),-2,-.3,name='glass');add(h+.1,seg('0649',1,1.6,fi=.05,fo=.8),-7,.3)
for i in range(6):add(h+.45+i*.17,hit('0516',i,.5,pitch=.7,lp=1500),-7+i*-.8,-.5+i*.2,name='rubble')
for i in range(8):add(C(89.6)+.05+i*.17,hit('1318',i,.25),-11,-.4+i*.1,name='people run')
# under the bathtub
for i in range(5):add(C(91.1)+.2+i*.47,hit('1384',i,.4),-12,-.5+i*.25,name='drops')
o=C(93.8)+.03;add(o,hit('1532',0,.6),-4,0,name='octopus comes up');add(o+.12,seg('1074',4,.8,fi=.02,fo=.3),-9,0)
add(C(95.2)+.1,seg('1520',.2,1.6,fi=.3,fo=.7,lp=2500),-9,.2,name='water rises')
add(C(97.8),hit('3061',0,.25),-12,0,name='line open')
for x in (102.6,104.5):add(wd(x),hit('1417',0,.24),-7,0,name='priority');add(wd(x),hit('1220',0,.3,lp=1500),-8,0)
for i in range(6):add(C(100.3)+.2+i*.1,hit('0229',i,.15),-12,.1)
# priority protection
add(C(105.6)+.2,hit('1417',0,.24),-13,-.2,name='advert');add(C(108.2),hit('1797',0,.4),-13,0)
d=wd(111.1);add(d,hit('1251',0,.25),-10,0,name='phone slips');c=wd(112.0)+.18;add(c-.35,hit('1797',0,.5),-7,-.4,name='hero dives');add(c,hit('0597',1,.25),-4,.1,name='caught');add(c+.02,seg('1251',5,.6,fi=.01,fo=.3,lp=1800),-8,-.1,name='slides on the pavement')
add(wd(118.3),hit('0193',0,.35),-9,.2,name='meter');add(wd(118.3)+.12,seg('3205',.1,.4,fo=.2),-17,.2)
for i in range(9):add(C(119.5)+.25+i*.78,hit('1384',i,.4),-11,-.5+(i*3%5)*.25,name='drops')
add(C(122.0)-.1,hit('1532',1,.4,lp=2500),-13,.2);add(wd(125.7),hit('1023',0,1.4,pitch=.9,lp=180),-9,0,name='the promise')
