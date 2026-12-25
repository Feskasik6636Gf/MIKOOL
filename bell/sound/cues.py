# ---- beds: one real place per scene; the same place keeps running through the recording, so cuts inside a place are not heard
BED={'lot':('0021',-17,dict(lp=5000)),'yard':('3203',-17,{}),'room8':('3203',-26,dict(lp=1100)),'refect':('2387',-17,{}),'stairs8':('0222',-18,{}),'trail':('0153',-20,dict(lp=1800)),'valley':('1289',-14,{}),
'spring':('0507',-13,{}),'forest':('0222',-15,{}),'riverM':('2754',-13,{}),'field':('0021',-15,{}),'dock':('2571',-13,{}),'macK':('1289',-21,dict(lp=1300)),'storm':('0698',-9,{}),'under':('0967',-17,dict(lp=260)),'carr':('1293',-17,dict(lp=2500)),'seafood':('2387',-14,{})}
beats=[]
for s in S:
    if beats and beats[-1][3]==s['beat']:beats[-1][2]=s['t1']
    else:beats.append([s['scene'],s['t0'],s['t1'],s['beat']])
runs=[]
for b in beats:
    if runs and runs[-1][0]==b[0] and abs(runs[-1][2]-b[1])<.02:runs[-1][2]=b[2]
    else:runs.append(list(b[:3]))
at_={}
for sc,t0,t1 in runs:
    n,db,k=BED[sc];L=t1-t0+.12;T_=len(src(n))/SR;a=at_.get(n,3.)
    if a+L>T_-1:a=2.
    at_[n]=a+L
    if L>T_-3:   # a stay longer than the recording: two pieces, one into the other
        m=T_-4;add(t0-.06,seg(n,2,m,fi=.06,fo=.5,**k),db,0,bed);add(t0+m-.56,seg(n,2,L-m+.5,fi=.5,fo=.08,**k),db,0,bed)
    else:add(t0-.06,seg(n,a,L,fi=.06,fo=.08,**k),db,0,bed)
# ---- helpers
def blow(t,g,body=None,pan=0,name=''):
    add(t,hit('1023',0,1.4,pitch=.8,lp=260),g,pan);(body is not None) and add(t,body,g-2,pan);add(t,hit('1807',0,.25,hp=900),g-9,pan);add(t-5*F,hit('1797',0,.45),g-9,pan);log.append((round(t,3),name or 'blow'))
def steps(t,n,d,g,pan=0,p=1,name='steps'):
    for i in range(n):add(t+i*d,hit('1318',i,.25,pitch=p),g,pan+.12*(-1)**i,name=name if i==0 else '')
def cheer(t,L,g,a=4,name='the stands'):add(t,seg('0020',a,L,fi=.12,fo=min(1.2,L*.6)),g,0,name=name)
sw=lambda t,g=-10,pan=0,p=1,name='':add(t-4*F,hit('1797',0,.45,pitch=p),g,pan,name=name)
thump=lambda t,g=-6,pan=0,name='falls':(add(t,room(hit('0516',1,.8),.3),g,pan,name=name),add(t,hit('1023',0,.8,lp=200),g-5,pan))
cloth=lambda t,g=-12,pan=0,p=1:add(t,seg('1251',6,.45,fi=.05,fo=.18,pitch=p),g,pan)
page=lambda x,db=-8,pan=0,p=1,name='paper':add(x,hit('0362',0,.7,pitch=p),db,pan,name=name)
slam_=lambda t,g=-3,name='shut':(add(t,room(hit('0303',0,.9),.5),g,0,name=name),add(t,hit('1023',0,.9,lp=220),g-3))
def clang(t,g=-6,pan=0,p=1,name='metal'):add(t,room(hit('0543',0,.9,pitch=p),.45),g,pan,name=name)
bell=lambda t,g=-5,name='the bell':add(t,room(hit('1926',0,2.2,fade=.8),.5),g,.1,name=name)
sq=lambda t,g=-9,pan=0,p=1.0,name='the shoe squeaks':add(t,hit('0364',0,.22,pitch=1.6*p,hp=500),g,pan,name=name)

# ---- this film's own things
stone=lambda t,g=-6,k=0,p=1,name='stone':(add(t,room(hit('1022',k,1.1,pitch=p),.35),g,0,name=name),add(t,hit('1023',0,1.1,lp=170),g-4))
splash=lambda t,g=-6,n='1519',name='splash':add(t,seg(n,.3,1.6,fi=.02,fo=.7),g,0,name=name)
crackw=lambda t,g=-7,p=.6,name='wood cracks':(add(t,room(hit('0666',1,.8,pitch=p),.3),g,.1,name=name),add(t+.09,hit('1299',0,.5,pitch=.7),g-3,-.1))
hum=lambda t,L,g=-9,name='':add(t,seg('0435',1,L,lp=900,fi=.1,fo=.3,pitch=.6),g,0,name=name)
def big(t,g=-2,L=5.,p=.55):add(t,room(hit('0135',0,L,pitch=p,fade=.85),.9,.5),g,0,name='the morning bell');add(t,room(hit('1484',0,L*.8,pitch=.7,lp=1400,fade=.85),.6),g-7)
quack=lambda t,g=-6,pan=.3:add(t,hit('0276',int(t*7)%5,.32),g,pan,name='quack')
wave=lambda t,g=-8:add(t-.35,seg('0266',3+int(t)%17,1.7,fi=.5,fo=.8),g,-.2,name='a wave')
horn=lambda t,g=-7,L=.42:add(t,room(seg('0262',1.2,L,fi=.03,fo=.08),.5),g,.2,name='the horn')
shov=lambda t,n,d=.75,g=-9:[add(t+i*d,hit('1305',i,.6),g,.1,name='shovel' if i==0 else '') for i in range(n)]
# ---- what the film itself says happened
k_={'strain':lambda t,a:hum(t,1.6),'strain2':lambda t,a:hum(t,1.8),'roll':lambda t,a:add(t,seg('0435',2,1.4,lp=1500,fi=.1,fo=.3),-7,0,name='the truck rolls'),'thud':lambda t,a:thump(t,-5),
'crash':lambda t,a:(blow(t,-3,room(hit('0303',0,1.2),.5),name='crash'),add(t+.07,hit('0666',1,.7),-6,.2),add(t+.2,hit('0666',3,.7),-10,-.3)),'crash2':lambda t,a:(clang(t,-5,.3,.6,'it lands behind the stand'),add(t+.15,hit('0666',2,.8),-10,.4)),
'slide':lambda t,a:add(t,seg('0435',1,.9,hp=300,fi=.05,fo=.3),-8,0,name='slides'),'cry':lambda t,a:add(t,seg('0883',1.0 if t<77.5 else 3.2,1.0,fi=.05,fo=.25),-7,0,name='the baby cries'),
'crack':lambda t,a:(stone(t,-4,1) if t in STONEC or t>700 else crackw(t)),'sneeze':lambda t,a:add(t-.35,room(seg('0609',.1,1.1,fi=.03,fo=.3),.4),-3,0,name='sneeze'),
'splash2':lambda t,a:splash(t,-4,'1519' if int(t)%2 else '1521'),'gong':lambda t,a:add(t,room(hit('1483',0,2.2,fade=.8),.4),-8,.1,name='dinner gong'),'plop':lambda t,a:splash(t,-8,'1532','plop'),
'quack':lambda t,a:quack(t),'whoosh':lambda t,a:sw(t,-6,0,.7),'pour':lambda t,a:add(t,seg('0507',2,1.5,fi=.1,fo=.5),-8,0,name='water pours'),'baa':lambda t,a:add(t,seg('0279',.2,1.0,fi=.03,fo=.2),-7,.2,name='the goat'),
'slam':lambda t,a:slam_(t,-5,'the kitchen door'),'bell':lambda t,a:big(t,-3,3.4,.75),'bell2':lambda t,a:add(t,room(hit('0135',0,1.2,pitch=.65),.4),-5,0,name='the bell on the stairs'),'bigbell':lambda t,a:big(t,0),
'brass':lambda t,a:add(t,room(hit('0010',0,.7),.3),-7,.2,name='the little brass bell'),'boom':lambda t,a:(stone(t,-2,0,.7,'the hole'),add(t,hit('1807',0,.6,lp=500),-6)),'boom2':lambda t,a:stone(t,-5,int(t)%4,.8,'feet through the ground'),
'rumble':lambda t,a:(add(t,seg('1022',0,3.6,lp=900,fi=.6,fo=.6,pitch=.5),-3,0,name='the mountain'),add(t,seg('3116',4,4,lp=400,fi=.8,fo=1),-7)),'rock':lambda t,a:stone(t,-3,int(t)%4,.6,'boulder'),'rock2':lambda t,a:stone(t,-7,int(t*5)%5,.8,'boulders'),
'bowl':lambda t,a:add(t,hit('1195',int(t*3)%4,.4),-8,.2*(-1)**int(t*3),name='bowls go down'),'slab':lambda t,a:(stone(t,-3,2,.55,'the slab goes in'),slam_(t,-7,'')),'slabout':lambda t,a:(stone(t,-1,0,.5,'the slab comes out'),add(t-.4,seg('0435',1,1.4,lp=700,fi=.2,fo=.4,pitch=.5),-5)),
'pop':lambda t,a:add(t,hit('3061',0,.2),-10,0,name='replay'),'whistle':lambda t,a:add(t,seg('0229',.1,.6,fi=.01,fo=.1) if 0 else hit('0229',0,.5),-11,0,name='whistle'),'chant':lambda t,a:(thump(t,-9),cheer(t,.7,-8,12+t%3)),'cheer':lambda t,a:cheer(t,1.8,-6,14),
'moto':lambda t,a:add(t,seg('0603',.6,1.8,fi=.08,fo=.6),-7,-.2,name='motorcycle'),'cough':lambda t,a:add(t,seg('2181',.1,1.0,fi=.02,fo=.2),-6,0,name='chokes'),'splat':lambda t,a:splash(t,-8,'1532','fish'),'laugh':lambda t,a:add(t,room(seg('2100',.2,1.5,fi=.05,fo=.4,pitch=1.15),.4),-9,.2,name='laughing'),
'wave':lambda t,a:wave(t),'step':lambda t,a:steps(t,1,.4,-6,name='a step'),'step2':lambda t,a:add(t,room(hit('0516',int(t*3)%3,.5,lp=420),.6),-1,0,name='footsteps under water'),'siren':lambda t,a:add(t,seg('0172',2,4.2,fi=.6,fo=.9,lp=2600),-9,.3,name='harbour sirens'),
'rainwin':lambda t,a:add(t,seg('1293',4,2.6,fi=.4,fo=.5),-14,0,name='rain on the window'),'snap':lambda t,a:(add(t,hit('1807',0,.35,hp=400),-3,.2,name='the line snaps'),sw(t+.1,-5,.2,.8)),'radio':lambda t,a:add(t,seg('0591',1.0,1.7,hp=300,fi=.05,fo=.2),-11,.2,name='radio'),
'taut':lambda t,a:(add(t-.2,seg('1818',.3,.6,fi=.05,fo=.1),-6,0,name='the rope goes tight'),add(t,hit('0543',3,.5,pitch=.6,lp=900),-7)),'horn':lambda t,a:horn(t),
'groan':lambda t,a:add(t-.2,room(seg('0539',.5,1.9,lp=900,fi=.3,fo=.6,pitch=.5),.6),-5,0,name='steel groans'),'scrape':lambda t,a:add(t,seg('0435',2,1.6,hp=200,fi=.1,fo=.4,pitch=.8),-5,0,name='paint comes off')}
STONEC={h['t'] for h in H if h['kind']=='crack' and 236<h['t']<240}
for h in H:k_[h['kind']](h['t'],h.get('a',0))
# ---- 0:00 the car park
cheer(.1,4.5,-9,3);cheer(8.6,4.0,-7,14,'six thousand people');[steps(x,1,.3,-12) for x in (2.0,3.1,5.4,6.4,11.4,12.4)];add(16.3,hit('1220',0,.3,lp=1500),-9,0,name='a hand on the bumper');cheer(19.0,1.2,-12,30);sw(27.9,-8,0,.6);clang(28.6,-10,.1,.5,'the front end goes up')
sw(35.6,-13);cloth(38.7,-13);cheer(40.3,.9,-14,2)
cheer(43.3,2.6,-10,6);steps(44.6,6,.24,-11,-.2,name='the race');stone(48.0,-10,3,.9);steps(50.1,4,.22,-12,.3);add(52.3,seg('0883',5,.9,fi=.05,fo=.3),-13,.3,name='the baby');shov(55.4,2);[add(57.4+i*.35,hit('0541',i,.25),-9,.1,name='chalk' if i==0 else '') for i in range(4)]
# ---- 1:00 the valley and the childhood
add(60.9,seg('3116',2,4.0,fi=.5,fo=1.5),-11,.2,name='thunder');shov(71.0,5,.8);shov(78.6,1);steps(74.2,3,.5,-14);crackw(84.9,-6,.5,'he takes the tree');add(85.3,seg('1299',.3,1.0),-10);steps(86.0,4,.55,-9)
steps(89.0,8,.2,-13,.1,1.3,'children');add(91.4,hit('0516',2,.3),-12,.3,name='ball');steps(93.0,4,.5,-13);[add(95.4+i*.28,hit('1220',i%2,.15,hp=700),-12,.1*(-1)**i,name='beans' if i==0 else '') for i in range(8)]
[splash(x,-13,'1532','') for x in (98.4,99.2,102.3,103.0)];steps(104.4,3,.5,-14);steps(110.8,7,.36,-11,0,1.1,'800 steps');[stone(x,-16,1,1.3,'') for x in (112.4,114.9)];splash(117.4,-9,'1532','the barrel fills');splash(118.5,-10,'1529','');steps(120.8,6,.42,-11,-.1,.9)
add(126.5,seg('0170',2,1.3,fi=.2,fo=.4),-9,0,name='asleep in the noodles');[add(x,hit('0516',1,.4),-10) for x in (129.6,130.3)];quack(133.7,-12,-.1);quack(135.0,-9);steps(136.0,4,.4,-12);quack(137.9,-7,.4);steps(141.5,7,.17,-7,0,1.1,'three at a time');slam_(145.1,-9,'back before breakfast')
add(148.3,seg('0507',4,1.7,fi=.1,fo=.6),-11);add(153.0,seg('1532',.5,.8,fi=.05,fo=.3),-9,0,name='a wet beard');add(154.6,seg('1532',.7,.7,fi=.05,fo=.3),-11);steps(155.6,5,.45,-11);steps(159.6,4,.5,-9,0,.8);[add(162.6+i*.4,seg('1520',1+i,.3,fi=.08,fo=.1),-13) for i in range(3)]
steps(164.6,11,.21,-8,0,1.2,'racing the goats');add(166.6,seg('0280',.1,.9,fi=.03,fo=.2),-10,-.4);steps(169.8,5,.5,-14);add(176.4,seg('1380',.2,1.0,fi=.03,fo=.3),-9,.2,name='the old buck');steps(179.0,3,.4,-12);[stone(x,-12,2,1.4,'pebbles') for x in (182.9,184.0)];add(185.0,seg('1249',.6,.7,lp=2600),-7,.1,name='he eats your breakfast')
steps(187.2,4,.2,-9,0,1.1);steps(189.2,8,.2,-9,.1,1.1,'along the cliff');steps(191.6,6,.2,-9);steps(193.5,3,.45,-12,0,1.3);add(194.2,seg('0279',.2,.8,fi=.03,fo=.2),-12,.2)
# ---- 3:16 kindergarten
add(203.6,hit('0541',0,.4),-11,.2,name='chalk');add(207.0,hit('0541',2,.4),-11,.2);hum(213.4,.8,-13);add(217.2,seg('1818',.3,.7),-11,0,name='the rope');cloth(222.3,-11);steps(225.6,3,.4,-10,0,1.2,'three quick steps');add(228.7,seg('1022',.2,1.9,lp=800,fi=.3,fo=.7),-7,.2,name='the snow slides off')
add(232.4,seg('1818',.6,.6),-9);steps(233.9,2,.35,-8);hum(235.0,3.2,-8,'he pulls');shov(247.9,4);stone(249.8,-13,1,1.2);shov(251.0,1)
steps(253.6,4,.45,-12);steps(259.0,6,.3,-13,.2,1.2);[stone(x,-14,3,1.2,'') for x in (260.6,272.0,273.6)];steps(276.2,9,.42,-13,.2,1.2,'the kids squeeze past');steps(284.6,4,.4,-13,.2,1.2);add(290.0,seg('0279',.2,1.0,fi=.03,fo=.2),-8,.2,name='the goat does not move');add(293.0,hit('1195',1,.4),-9,.1,name='noodles');thump(303.2,-7,0,'head on the table');add(304.4,seg('0435',2,.5,lp=2000),-11,.1,name='the bowl moves')
# ---- 5:05 by night
add(307.6,seg('1818',.5,.7),-10,0,name='rope');hum(308.6,.8,-9);hum(311.6,1.0,-9);cloth(317.2,-12);cloth(318.6,-12);hum(319.9,.7,-8);steps(323.2,5,.45,-11,.2,.85,'June');add(326.0,hit('1220',0,.4,lp=1500),-9,.2,name='the stool');cheer(342.7,2.0,-15,8);cloth(357.2,-13);[add(360.0+i*.62,seg('0163',.4+i*.6,.55,fi=.1,fo=.2),-9,.2*(-1)**i,name='everybody sweeps' if i==0 else '') for i in range(4)]
cloth(363.6,-8);add(364.2,hit('0616',1,.4),-13);steps(367.4,3,.4,-12);cloth(369.4,-8);steps(378.6,4,.42,-11,.2);cloth(380.4,-9)
cheer(381.6,3.0,-9,6,'graduation');shov(385.7,6,.55,-8);cheer(395.7,2.4,-13,9);hum(399.8,1.0,-7);cheer(402.6,1.0,-14,30);hum(404.4,1.2,-8);add(406.7,seg('0666',1,1.2,fi=.03,fo=.5,pitch=.7),-6,0,name='the frame comes down');hum(408.0,1.0,-8)
[stone(x,-9,2,.8,'') for x in (413.0,414.0,414.9)];steps(416.0,5,.4,-11,.2);page(421.0,-9,0,1.,'ticket');cloth(422.0,-10);page(424.2,-7,0,1.,'the advertisement');page(427.2,-11);page(430.6,-12);steps(440.8,2,.5,-14)
# ---- 7:22 the festival
clang(447.8,-14,.2,.6,'the truck');cloth(449.2,-13);steps(461.0,3,.4,-13);cheer(472.6,1.5,-10,20);cheer(475.8,2.0,-8,3);steps(476.9,12,.19,-5,0,.8,'100 yards in 8 seconds');clang(480.1,-6,0,.45,'steel cylinders');sw(481.4,-5,0,.5);cheer(483.7,1.4,-6,16);hum(485.0,.9,-9);sw(487.4,-7,0,.5);cheer(489.6,2.0,-7,22,'it is still going up')
cheer(498.6,3.4,-6,8,'more');hum(503.0,1.4,-7,'tug of war');[thump(504.6+i*.15,-9,.1*i,'') for i in range(4)];cheer(507.2,1.6,-7,30);add(507.4,seg('0603',1.2,1.2,fi=.1,fo=.5),-9,.3);hum(509.7,1.4,-8,'the bus');cheer(511.6,2.0,-6,12);steps(513.0,4,.45,-13);add(516.4,hit('1195',2,.3),-12,.1,name='lemonade with ice')
# ---- 8:42 the dock
add(523.4,seg('2573',3,3.5,fi=.4,fo=1.),-11,.3,name='gulls');add(527.6,seg('0700',2,3.0,fi=.4,fo=.8) if 0 else seg('0539',.3,1.4,lp=1500,fi=.2,fo=.4,pitch=.8),-10,.2,name='the old boat creaks');steps(532.4,2,.45,-11);hum(534.3,1.2,-9);add(544.6,hit('0303',1,.4),-10,.2,name='the wheelhouse window');clang(549.8,-14,.2,1.1);sw(558.1,-9);add(558.6,hit('0597',0,.3),-7,0,name='caught');add(559.6,seg('1818',.3,.9),-9,0,name='takes up the slack');hum(561.2,1.2,-6)
splash(570.6,-9,'1532','hauled out');add(575.6,seg('2573',9,2.5,fi=.4,fo=.8),-14,-.3);add(577.6,seg('1818',.5,.6),-9);steps(579.8,6,.55,-9,0,.8,'walks backward');add(583.0,seg('0539',.4,.9,lp=1500,pitch=.8,fi=.2,fo=.3),-9,.2,name='the line comes tight');add(589.6,seg('0539',.9,.9,lp=1300,pitch=.7,fi=.2,fo=.3),-11);add(594.2,hit('1195',3,.3),-13);add(595.6,seg('0539',.3,1.,lp=1300,pitch=.7,fi=.2,fo=.4),-10)
steps(615.6,4,.45,-11);add(617.4,hit('0616',2,.5),-9,.2,name='a folding chair');[hum(x,.9,-10) for x in (619.6,621.0,624.0)];add(626.0,seg('2573',5,2.,fi=.4,fo=.6),-14,.3);steps(630.4,3,.45,-12,.3)
add(631.9,hit('3061',0,.3),-9,0,name='the telephone');add(642.4,hit('3061',0,.2),-15);cheer(637.4,1.2,-15,9)
# ---- 10:48 the storm
add(653.4,hit('0616',2,.5),-9,0,name='out of bed');add(655.4,seg('3116',2,4.5,fi=.4,fo=1.6),-7,.2,name='thunder');horn(656.6,-12,1.1);add(660.4,seg('3341',6,3.2,fi=.8,fo=1.,lp=2200),-13,.2,name='the train on the bridge');[wave(x,-6) for x in (658.0,674.6,676.4,685.4,687.6,696.6,699.0,741.4,743.4,753.4,757.0,760.0,772.5,779.6,781.4,789.8,794.6,801.3,804.0,812.6,820.0,831.4,833.4,836.8)]
add(673.6,seg('0967',3,4.6,fi=.5,fo=.6),-11,.2,name='three tugs');steps(678.6,5,.22,-9,0,.9,'to the waterfront');splash(687.0,-7,'1520','water over the stern');add(684.4,seg('0967',9,3.8,fi=.3,fo=.5),-10,.2);steps(694.6,8,.24,-7,-.1,.8,'down the pier');add(700.7,hit('0543',1,.5),-9,0,name='the boat hook');add(702.4,seg('1818',.2,1.0),-7,0,name='the line comes up');hum(710.4,1.7,-5);[stone(x,-3,i,.6,'the pier tears loose') for i,x in enumerate((711.6,713.2))]
add(716.2,seg('1652',.3,1.7,lp=900,fi=.2,fo=.5),-9,0,name='bubbles');add(718.4,seg('1652',1.2,1.6,lp=700,fi=.3,fo=.8),-12);stone(730.0,-5,1,.45,'the slab is pushed aside');add(731.4,seg('1652',.6,1.0,lp=1500),-9);splash(735.6,-10,'1532');add(738.0,seg('3116',14,3.,fi=.4,fo=1.2),-10,-.3,name='thunder far away')
steps(752.8,16,.2,-6,0,1.1,'along the wall');[splash(x,-12,'1532','') for x in (754.4,756.2,758.8)];hum(762.0,1.8,-5);[add(x,seg('1818',.4,.6),-10) for x in (771.0,782.2,796.4)];steps(772.0,5,.4,-9,.3,.85,'Mac on top');add(773.6,seg('0591',2.4,1.4,hp=300,fi=.05,fo=.2),-13,.3);add(778.0,seg('0967',5,3.0,fi=.4,fo=.5),-9,.2,name='Gladys swings');hum(782.4,1.4,-7)
[steps(x,1,.3,-5) for x in (784.6,785.4,786.2,787.0)];[steps(796.9+i*.32,1,.3,-3,name='three quick steps' if i==0 else '') for i in range(3)];[steps(803.6+i*.34,1,.3,-3,name='six more' if i==0 else '') for i in range(6)];add(808.0,seg('3205',2,2.2,fi=.4,fo=.6) if 0 else seg('3515',4,2.4,fi=.4,fo=.8),-10,0,name='faces at the windows')
hum(817.0,2.0,-6);add(828.7,seg('1818',.1,1.4,fi=.05,fo=.3),-5,0,name='the rope slides through');steps(834.4,9,.17,-3,0,1.1,'you run');[splash(x,-7,'1520','bow wave') for x in (837.4,)];[add(x,hit('1251',0,.4),-11,.2) for x in (840.8,841.5)];cheer(843.0,1.4,-12,10,'the train');add(845.6,hit('3061',0,.2),-11,0,name='recording');steps(846.4,8,.18,-6,0,1.1);add(849.5,hit('0771',0,1.2),-4,.1,name='the window');add(849.8,hit('1195',2,.6),-7,.2);clang(850.3,-9,.2,1.3)
# ---- 14:12 home
add(852.4,seg('0222',9,4,fi=.5,fo=1.),-13,.2,name='birds');[add(x,seg('1632',2,1.0,fi=.2,fo=.3),-13,.1,name='paper flags') for x in (858.6,861.0,874.6,877.0)];cheer(863.8,1.6,-10,5,'everybody is there');cloth(866.2,-12);cloth(869.0,-12);add(870.6,seg('1818',.3,.7),-10,0,name='the rope');hum(873.2,1.0,-14)
[add(x,seg('0539',.4,1.1,lp=900,pitch=.6,fi=.3,fo=.4),-10,.1,name='the clapper sways') for x in (874.2,876.8,879.6,881.8)];add(876.2,seg('0153',3,2.6,fi=.8,fo=1.,lp=1800),-12,-.2,name='wind through the courtyard');steps(879.0,2,.6,-13);steps(880.9,2,.6,-13);cheer(885.2,4.0,-8,8);steps(890.3,6,.13,-9,0,1.3,'the little kids');cheer(891.4,1.4,-9,20)
[add(894.4+i*.33,hit('0541',i,.28),-7,.1,name='chalk' if i==0 else '') for i in range(4)];cheer(896.8,1.4,-10,14);steps(899.6,3,.45,-13,.2,.85);add(901.8,seg('0539',.3,.9,fi=.1,fo=.2,pitch=1.3),-10,0,name='the lid');stone(905.0,-16,1,1.5,'little barrels');quack(907.7,-13,0);stone(909.3,-15,2,1.5,'')
steps(923.2,1,.4,-16);sw(930.8,-17);page(934.0,-9,0,1.,'the photograph');add(936.0,seg('2573',3,8.,fi=.8,fo=1.5),-14,.2,name='the harbour, long ago');wave(938.2,-13);wave(942.6,-12)
