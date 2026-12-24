# ---- beds: one real place per beat; the same place keeps running through the recording, so cuts inside a place are not heard
BED={'arena':('0021',-13,{}),'yard':('3515',-19,{}),'hall':('3516',-15,{}),'cell':('0874',-27,dict(lp=1500)),'cafe':('3515',-15,{}),'clinic':('0874',-25,dict(lp=2500)),
'laundry':('0106',-15,dict(lp=2600)),'gate':('1632',-15,{}),'street':('2372',-13,{}),'police':('2372',-15,{}),'judge':('0874',-23,{}),'kidroom':('2387',-19,{}),'chute':('0106',-22,dict(lp=500)),
'stairs':('0874',-20,dict(lp=900)),'tvroom':('0874',-26,dict(lp=1200)),'hallway':('3516',-25,dict(lp=700)),'phoneWall':('0874',-24,dict(lp=2200)),'hotel':('2387',-19,dict(lp=2500)),'bath':('2387',-23,dict(lp=1500)),
'yardhome':('0222',-15,{}),'gymfront':('2372',-15,{}),'gym':('3516',-21,dict(lp=3000)),'visit':('3516',-22,dict(lp=2200))}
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
# ---- what the film itself says happened
k_={'whoosh':lambda t,a:sw(t,-9),'grab':lambda t,a:(add(t,hit('0597',0,.3),-6,0,name='caught'),cloth(t+.03,-13)),'clink':lambda t,a:add(t,hit('1195',int(t*7)%3,.35),-9,.1,name='clink'),
'thud':lambda t,a:thump(t),'tap':lambda t,a:add(t,hit('1220',0,.3,lp=2500),-8,0,name='tap'),'tick':lambda t,a:add(t,hit('3061',0,.15),-13,-.2,name='indicator'),'click':lambda t,a:add(t,hit('3061',0,.2),-9,0,name='key'),
'slap':lambda t,a:add(t,hit('0597',1,.3),-5,0,name='slap'),'throw':lambda t,a:(sw(t,-8,0,.8),cloth(t,-10)),'bell':lambda t,a:bell(t),'squeak':lambda t,a:sq(t),
'slam':lambda t,a:blow(t,-3,room(hit('0516',0,.9),.4),name='slam'),'crash':lambda t,a:(blow(t,-4,room(hit('0303',0,1.1),.5),name='crash'),add(t+.08,hit('0666',1,.6),-8,.2),add(t+.2,hit('0666',3,.6),-12,-.3)),
'nose':lambda t,a:(blow(t,0,room(hit('0516',0,.8),.3),name='the nose'),add(t,hit('2436',0,.2),-6),cheer(t+.1,2.2,-9)),'gate':lambda t,a:(add(t-.7,seg('1804',3,.7,fi=.1,fo=.03,lp=2500),-5,.3,name='bars roll'),clang(t,-2,0,.6,'bars shut'),add(t,hit('1023',0,1.,lp=220),-5)),
'siren':lambda t,a:add(t,seg('2029',3,1.2,fi=.05,fo=.5),-9,.3,name='the siren'),'gavel':lambda t,a:add(t,room(hit('1588',0,.4),.5),-3,0,name='gavel'),'door':lambda t,a:(slam_(t,-4,'the door'),add(t,hit('0666',0,.7),-7,.1)),
'beds':lambda t,a:add(t,seg('0616',4,.6,fi=.05,fo=.2),-8,0,name='the bunk creaks'),'bowlhit':lambda t,a:(add(t,room(hit('0543',2,.7,pitch=1.4),.3),-2,0,name='the bowl'),add(t,hit('0516',0,.4),-7)),
'ball':lambda t,a:(clang(t,-3,0,.45,'the iron ball'),add(t,hit('1023',0,1.2,lp=200),-3)),'drag':lambda t,a:add(t,seg('0435',1,1.0,lp=1800,fi=.1,fo=.4,pitch=.7),-7,0,name='dragged'),
'lamp':lambda t,a:add(t,hit('3061',0,.3),-7,.2,name='the light goes out'),'metal':lambda t,a:(clang(t,-4,0,.8,'tin'),clang(t+.35,-10,.3,.9,'')),'splash':lambda t,a:add(t,seg('1532',.4,1.0,fi=.02,fo=.4),-6,0,name='splash'),
'hush':lambda t,a:None,'tape':lambda t,a:add(t,seg('2154',0,1.0,fi=.05,fo=.1),-9,0,name='tape runs back'),'bike':lambda t,a:add(t,hit('0616',int(t*3)%4,.4,pitch=1.4),-11,-.4,name='the bike creaks'),
'slamdoor':lambda t,a:slam_(t,-2,'the door slams'),'steps':lambda t,a:None,'cart':lambda t,a:(add(t-1.6,seg('0435',3,1.6,hp=300,fi=.3,fo=.05,pitch=1.3),-13,.4,name='the mail cart'),sq(t,-13,.2,.8,'it stops')),
'engine':lambda t,a:add(t,seg('0189',2,1.6,fi=.1,fo=.5),-11,0,name='a car starts'),'munch':lambda t,a:add(t,seg('1249',.6,.45,lp=2600,fo=.12),-6,.2,name='a bite'),
'crowd':lambda t,a:cheer(t,5.5,-8,2,'forty million watch'),'girl':lambda t,a:None,'ringtone':lambda t,a:(add(t-.2,seg('1034',1,.7,fi=.02,fo=.1),-9,0,name='the phone buzzes'),add(t,seg('0451',0,.9,fi=.02,fo=.2),-14,0,name='rings')),
'snore':lambda t,a:add(t-1.0,seg('0170',2,1.3,fi=.2,fo=.3),-4,0,name='he snores')}
for h in H:k_[h['kind']](h['t'],h.get('a',0))
# ---- chapter 1
add(1.95,seg('0573',.6,.6,lp=1400,fi=.3,fo=.05,pitch=.7),-8,0,name='wind-up');cheer(5.0,2.2,-10,8)
steps(17.4,2,.7,-16,.3);steps(30.6,9,.38,-10,-.1,name='two of them in the rain');add(30.1,seg('1289',20,8.4,fi=.1,fo=.2),-12,0,bed);add(30.7,seg('3116',2,4.5,fi=.5,fo=1.),-13,.3,name='thunder')
cloth(35.3,-8);cloth(36.9,-7);cloth(37.9,-9);add(41.0,room(hit('0543',2,.4,pitch=1.3),.3),-9,.2,name='under the bonnet');add(43.4,hit('1702',0,.6),-10,.1,name='tries the car');add(46.2,seg('0187',1,.6),-16,.3)
add(49.2,seg('1804',3,.5,lp=2500),-12);[add(52.9+i*.85,seg('0616',3+i%3,.55,fi=.1,fo=.2,pitch=.8),-9,.1,name='bunks go up' if i==0 else '') for i in range(6)]
page(60.5,-8);cheer(61.5,3.0,-9,12,'champion');thump(66.7,-8);sw(67.0,-7);add(67.35,hit('0666',2,.8),-8,.2,name='splinters');steps(71.0,3,.4,-15)
# ---- chapter 2
sq(77.6,-13);[add(84.7+i*.62,hit('0364',0,.18,pitch=1.7,hp=600),-13,-.3+.2*i) for i in range(4)];add(79.0,seg('1193',2,9,fi=.3,fo=.6),-15,0,bed);add(88.6,hit('1417',0,.8),-10,.2,name='the till');add(90.0,hit('0339',0,.5),-9,-.1,name='coins')
add(93.4,room(hit('1195',0,.4),.2),-8,.1,name='spoon');sw(95.62,-8);add(95.95,seg('1052',.4,.7,fo=.3),-7,0,name='oatmeal');page(97.6,-12);cloth(99.6,-14)
steps(102.2,6,.28,-13,0,name='everybody runs out');steps(104.6,5,.44,-10,.2);[add(106.4+i*.6,seg('1520',1+i,.5,fi=.1,fo=.2),-10,-.2+.2*i,name='paint' if i==0 else '') for i in range(3)];steps(109.2,2,.4,-10)
add(112.0,seg('1249',2,.5,lp=1500),-7,-.2,name='chews');add(113.7,seg('0189',2,1.1,fi=.1,fo=.3),-11,.2,name='truck');sw(116.5,-6);cheer(116.9,3,-7,10);add(118.4,hit('0671',2,.4),-14);cheer(120.9,2.3,-5,20,'crazy');add(125.8,seg('1249',.6,.35,lp=2600),-9,.1,name='popcorn')
clang(128.7,-9,.2,.6,'the clock');[add(131.2+i*.5,hit('3061',0,.15),-11,.1) for i in range(4)];add(133.4,room(hit('1926',0,1.2),.4),-12,0,name='zero');cheer(135.5,5,-8,5);steps(139.4,6,.42,-12);page(143.8,-7,0,1.,'the pardon');page(145.2,-9);page(147.5,-12);sw(148.6,-13);add(150.2,seg('0671',3,.2),-13)
cheer(152.3,2,-12,6);add(155.2,seg('0616',6,.9,fi=.2,fo=.3,pitch=.6),-6,0,name='the house on the bar');add(158.3,seg('0616',4,.5),-10);steps(158.8,2,.4,-11)
# ---- chapter 3
[add(160.6+i*.35,hit('0616',i,.3),-12,-.1,name='down the ladder' if i==0 else '') for i in range(4)];add(164.9,hit('0339',0,.6),-7,0,name='eleven cents');add(166.3,hit('0339',1,.3),-8,.1)
add(174.2,seg('1520',2,3.4,fi=.2,fo=.4),-10,0,name='ankle-deep water');add(180.4,seg('1532',.6,.6),-8,0,name='wet denim');[add(182.2+i*.45,room(hit('1520',i,.4),.2),-9,-.2) for i in range(4)];add(185.0,seg('3233',.5,.9,fi=.05,fo=.2),-7,0,name='the line on the floor')
[add(x,seg('0435',2,.6,lp=1200,fi=.1,fo=.2,pitch=.7),-9,0) for x in (187.6,189.0,190.4)];add(195.6,room(hit('1532',0,.7),.3),-8,.2,name='one more pair')
[add(x,seg('1520',1+i,.35),-9,.1*(-1)**i,name='wet steps' if i==0 else '') for i,x in enumerate((198.0,198.45,198.9,202.0,202.5,203.7,204.2,204.7,205.2,206.0))];add(208.6,seg('2100',.15,.8,pitch=1.25,fi=.02,fo=.3),-12,.3,name='Lou enjoys the ride');cloth(213.5,-9,.2);add(214.3,hit('1195',2,.3),-10,.2,name='the watch')
steps(217.3,4,.45,-13);cloth(220.4,-9);add(224.95,hit('0597',0,.2),-9);sw(226.4,-10);thump(227.0,-5,0,'falls over');[steps(x,1,.3,-9) for x in (228.4,229.6,230.4)];cloth(231.6,-11);add(236.7,hit('0597',2,.2),-9);sw(240.4,-10);add(244.6,hit('2436',2,.25,lp=1200),-7,0,name='elbow')
bell(248.6,-8);sw(249.6,-8);thump(250.5,-5);cheer(250.6,1.4,-10);sw(252.4,-8);thump(253.0,-6);page(255.6,-9);[add(x,hit('0597',i,.25),-8,.2,name='an advert stuck on' if i==0 else '') for i,x in enumerate((256.4,257.2))];cheer(259.2,1.8,-9,9)
[add(x,hit('1023',0,.8,pitch=.9,lp=300),-6,.1,name='Tiny steps' if i==0 else '') for i,x in enumerate((262.2,263.1,264.2))];sw(268.9,-7);thump(269.6,-8,.4);cloth(274.4,-7,0,.8);cheer(276.3,1.5,-10);add(278.2,seg('0671',2,.5),-9,.1,name='fabric');[sw(279.0+i*.3,-10+i) for i in range(4)];cheer(282.2,1.6,-8);add(285.0,hit('1535',0,.7),-14,0,name='underwear')
cloth(286.9,-11);thump(288.0,-3,.1,'Tiny goes over');cheer(288.2,1.8,-3,20,'the first win');add(291.0,hit('0339',0,.5),-6,0,name='twelve dollars');sw(295.9,-7);[clang(298.0+i*.55,-8,.1*(-1)**i,.8+.1*i,'the chute' if i==0 else '') for i in range(3)];add(300.0,seg('0616',7,.8,pitch=.6),-6,0,name='stuck')
add(303.0,seg('1193',12,8,fi=.4,fo=.6),-19,0,bed);page(307.0,-9);add(308.6,hit('0339',0,.4),-10,.2,name='bets');add(311.6,seg('0435',1,.8,lp=1500,pitch=.7),-7);sw(317.8,-8);cloth(318.2,-7);steps(319.1,8,.42,-9,name='walks out');sw(323.6,-8);cloth(324.4,-8);steps(324.7,2,.4,-10)
[add(328.4+i*.7,seg('3233',.2+i*.3,.25),-12,.1,name='needle and thread' if i==0 else '') for i in range(4)];page(333.0,-10);page(340.6,-7,0,1.,'the envelope');add(342.7,seg('0435',2,.6,hp=300),-9,-.1,name='the shoebox');[page(344.8+i*.3,-12,.1,1.2,'') for i in range(5)]
# ---- chapter 4
[clang(351.4+i*.5,-13,0,.9,'chain' if i==0 else '') for i in range(3)];add(356.4,seg('0435',1,.6),-14);steps(355.2,2,.5,-13);add(358.7,seg('0914',30,4.2,fi=.3,fo=.6),-10,.3,name='the crane');[add(360.4+i*.5,seg('1520',1+i,.35,fi=.1,fo=.15),-10,0,name='paint' if i==0 else '') for i in range(3)]
[sw(x-.12,-4,0,.5) for x in (364.75,365.98,368.10,375.43)];[thump(x+.45,-4) for x in (364.75,365.98,368.10,375.43)];add(371.3,seg('0435',1,1.6,lp=900,fi=.1,fo=.4,pitch=.6),-4,0,name='two trenches');sw(377.4,-9,0,.5);add(379.2,seg('0616',2,1.6,fi=.3,fo=.5,pitch=.6),-10,0,name='the chain at the top');add(386.4,hit('0597',0,.3,lp=1500),-8,0,name='palm on iron')
sw(388.3,-5,0,.5);sw(390.0,-3,.4,.45);cheer(392.4,1.6,-7,14);[add(392.2+i*.16,hit('0666',i,.5),-9,.3-.1*i) for i in range(4)];add(393.2,seg('0033',4,1.0,fi=.05,fo=.4),-12,.3,name='what is left of it');add(394.7,hit('1017',0,.6),-15,.2,name='whistle')
cheer(398.0,2.2,-5,20);steps(402.7,4,.48,-9);add(404.2,hit('1195',1,.4),-9,0,name='spoon in the bowl');add(405.2,seg('1249',.6,.5,lp=2600),-9);[sw(408.2+i*.45,-12) for i in range(3)];add(414.5,hit('1195',0,.4),-7);steps(415.8,4,.17,-7,name='charge');sw(417.0,-5);cheer(419.5,1.8,-5);[add(419.35+i*.14,hit('0666',i+2,.6),-8,.2) for i in range(4)];add(421.4,seg('1249',2,.6,lp=2200),-7,0,name='finishes breakfast');add(422.2,hit('1195',3,.3),-11)
# ---- chapter 5
add(423.0,seg('0313',.2,2.0,lp=2400),-14,0,name='television');add(425.0,seg('0313',.4,1.8,lp=2400),-14);[add(x,hit('3061',0,.2),-11) for x in (425.0,427.2,429.0,430.9)];sw(434.6,-13);add(441.1,seg('1784',0,.4),-8,0,name='the screen goes off');cheer(451.2,2.3,-10,3);steps(454.0,8,.33,-9,name='down the corridor')
steps(456.8,4,.33,-11);[add(462.3+i*.17,room(hit('0404',i,.3),.3),-7,.2,name='knocks' if i==0 else '') for i in range(4)];add(463.95,hit('0666',1,.9),-4,.1,name='through the door');add(464.1,hit('2436',0,.4),-7);page(467.0,-11);steps(472.4,6,.21,-9,0,1.25,'she runs');cloth(474.9,-8);steps(479.4,2,.4,-15);sw(487.0,-9);cloth(489.4,-7);steps(490.5,3,.45,-13);add(492.2,seg('1632',40,2,fi=.3,fo=.4),-10,0,name='nothing out there');add(495.2,seg('0435',2,.4,hp=300),-14)
# ---- chapter 6
add(499.7,hit('1417',0,.7),-9,-.2,name='the till');page(501.0,-7,0,1.,'stamps');add(503.0,seg('1289',60,2.1,fi=.1,fo=.2),-11,0,name='rain');steps(507.3,3,.45,-16);steps(510.3,11,.37,-9,0,.85,'up the stairs');[add(510.8+i*.74,seg('0616',3+i,.5,pitch=.7),-11) for i in range(3)];steps(514.4,4,.37,-6,0,.7);add(515.0,seg('0616',6,.6,pitch=.45),-5,0,name='under the van')
sw(517.95,-6,0,.7);[clang(518.57+i*.16,-9-3*i,.2,1.5) for i in range(3)];cheer(518.3,1.4,-6);[add(520.0+i*.5,seg('1520',1+i,.35,fi=.1,fo=.15),-10) for i in range(3)];steps(522.4,4,.42,-13,.3);page(525.4,-8,0,1.,'the postcard');page(530.6,-13);add(533.35,room(seg('2100',.15,1.3,pitch=.8,fi=.02,fo=.3),.3),-7,.1,name='he laughs');add(534.8,seg('0616',4,.5),-8);page(535.7,-10)
add(540.2,hit('3061',0,.3),-8,0,name='the receiver');add(544.0,seg('0616',2,.7,pitch=1.2),-10,0,name='the weird noise');add(548.4,seg('0187',2,.5),-15);steps(551.2,2,.6,-12);steps(553.6,4,.19,-8,.2,1.,'he charges');sw(554.72,-5);thump(555.4,-4,-.2,'misses and lands');cheer(555.5,1.5,-6);steps(558.2,2,.5,-12);add(560.2,hit('1195',1,.4),-8,0,name='same spoon');add(561.2,seg('1249',.6,.5),-10)
add(563.7,hit('1535',0,.4),-17);cloth(566.9,-11);thump(570.55,-3,.3);cheer(570.7,2.2,-3,22,'over the line');add(571.6,hit('1195',4,.3),-9)
# ---- chapter 7
cheer(574.8,1.6,-11);add(576.5,seg('0616',5,.5),-14);sw(580.65,-6);sw(581.65,-6);cheer(581.0,1.6,-6);steps(583.8,4,.42,-10,.2,1.,'he leaves by himself');[add(588.9+i*.9,seg('2338',0,.5),-14,.3,name='the tap drips' if i==0 else '') for i in range(6)];cloth(595.6,-14);steps(597.5,3,.42,-14);cloth(606.6,-10)
[sw(618.0+i*.55,-11) for i in range(3)];blow(619.8,0,room(hit('0516',0,.8),.3),name='the nose, again');add(619.8,hit('2436',0,.2),-6);cheer(619.95,1.6,-6,18);steps(621.3,1,.3,-8);sq(630.3,-11,0,.8);add(632.1,hit('1220',0,.4,lp=900),-9,0,name='he stands on the laces');sq(637.4,-9,0,1.1,'the other shoe');cheer(638.4,2.2,-7,9);thump(638.2,-15)
[steps(x+.1,2,.14,-12,0,1.3,'bare feet') for x in (639.9,640.7,641.55,642.35)];cheer(641.0,2.5,-9,14);cloth(646.6,-10);sw(649.0,-9);steps(650.0,4,.2,-13,0,1.3,'round him');cheer(653.0,2.0,-13,3);sw(658.2,-12);add(662.56,hit('1023',0,1.,lp=220),-4);cheer(662.7,1.0,-13)
add(669.0,seg('0573',.6,1.4,lp=1000,fi=.4,fo=.4,pitch=.6),-6,0,name='the stadium tilts');cheer(670.2,1.6,-8,12);cloth(674.9,-9);cloth(677.6,-10);cloth(678.5,-10);add(680.0,seg('0616',6,.8,pitch=.6),-10,0,name='he pulls')
clang(692.9,-13,0,.45,'the smiling ball');cloth(697.3,-8);sw(697.9,-7);steps(698.8,1,.3,-5,0,1.2,'one bare foot');cheer(699.0,2.2,-7,16);steps(701.6,4,.5,-9,.2,.8,'his momentum');thump(704.12,-6);bell(706.3,-9,'');cheer(706.1,5.4,-1,20,'free');steps(710.1,11,.27,-9,.1,1.2,'Rosa runs');cheer(713.4,2.2,-4,30)
# ---- chapter 8
add(717.0,seg('2987',10,1.8,fi=.2,fo=.4),-9,.1,name='the fast car');sw(717.8,-13);[add(x,hit('0964',0,.35),-13,0,name='under the wagon' if x<722 else '') for x in (721.6,723.0,724.5)];[add(x+.12,hit('0597',i,.2),-10,.1) for i,x in enumerate((726.5,727.0,727.5,728.0))]
add(729.6,seg('0187',4,3.7,fi=.2,fo=.4,lp=1800),-13,0,name='the drive home');add(734.3,seg('0189',2,2.0,fi=.1,fo=.8),-10,-.3,name='she drives off');add(738.7,seg('1702',0,.6),-8,.3,name='the gym door');add(738.95,hit('0479',0,.8),-14,.3,name='the shop bell');[sw(741.9+i*.45,-13,-.3+.3*i,1.2) for i in range(4)];[steps(x,1,.2,-12,0,1.2) for x in (742.0,742.5,743.1)]
add(745.0,seg('0187',2,2.4,fi=.4,fo=.5),-12,.2,name='every Friday');page(748.3,-8,.2,1.,'homework');add(749.6,hit('1220',0,.3,lp=2500),-10);[add(x,hit('0597',i,.2,lp=1400),-15) for i,x in enumerate((752.2,752.8,753.3))];page(759.1,-6,0,1.,'the application');page(764.9,-12)
[steps(770.2+i*.6,1,.2,-13,.2*(-1)**i,1.2) for i in range(3)];[sw(770.0+i*.5,-14) for i in range(4)];add(775.4,hit('3061',0,.2),-16);add(778.6,seg('1249',.6,.5),-9,0,name='an onion');add(779.6,hit('1195',2,.3),-11,.1,name='the watch');add(784.2,seg('1702',0,.7,lp=2600),-9,.4,name='the door behind you');steps(784.35,1,.3,-7,.3,.8);page(790.9,-10,.3)
steps(800.6,6,.22,-8,0,1.1,'both arms up');cloth(801.9,-5)
