// 国策格式:  键|名称|前置(,且 /或 !互斥)|效果|说明      前置写 ^ 表示上一行
const FOCUS = {18: {}, 39: {}, 25: {}};
FOCUS[18].DEU = `
a|皇帝会战||ws+8 m.atk+6 $+120|鲁登道夫把赌注全押在春天。
b|暴风突击队|^|inf+8 m.atk+6|渗透，绕过，向纵深去。
c|格奥尔格行动|^|inf+6 m.spd+10 eq+300|目标是把英军推下海峡。
d|布吕歇尔行动|b|m.atk+5 air+3|马恩河又一次出现在望远镜里。
e|巴黎大炮|d|m.atk+4 fr.FRA.st-10|从一百二十公里外轰击首都。
f|兴登堡纲领|a|mil+5 $-100|让整个国家变成一座兵工厂。
g|A7V 坦克量产|f|arm+4 tech:arm|二十辆不够，要两百辆。
h|维尔夫超级齐柏林|f|air+5 m.airp+8|
i|无限制潜艇战|f|nav+4 m.navp+12 ws+4|
j|公海舰队最后出击|i|nav+4 fr.GBR.st-8|水兵们愿意为荣誉赴死吗？
k|东方新秩序|a|m.ind+6 pp+60|把布列斯特的收获变成真正的帝国。
l|中欧关税同盟|k|civ+4 $+300 ask:AUH|
m|乌克兰粮仓|k|$+400 mp+20 st+5|
n|波罗的海王冠|k|annex:UBD annex:LTU|把条顿骑士团的旧梦并入普鲁士。
o|波兰条带|k|annex:POL|
p|推翻布尔什维克|m|war:RUS ws+6|与苏俄的和约本就是一张废纸。
q|和平攻势|a !r|st+8 pp+80 peace:USA|趁还握着筹码的时候坐下来谈。
r|最高统帅部独裁|a !q|ideo:F lead:埃里希·鲁登道夫 st-8 ws+15 m.rec+15|
s|十月改革|q|ideo:D lead:马克斯·冯·巴登 st+12 m.ind+5|议会制君主国的迟到一课。
t|体面的和约|s|peace:GBR peace:FRA st+10|
u|总体战经济|r|m.prod+15 civ-2 mil+6|
v|胜利的和平|u|core:BEL core:LUX ws+10|比利时与隆维-布里埃必须留在德国手里。
w|中非帝国|v|m.ind+8 nav+3 core:COD|
x|皇权永固|n,o|st+15 m.pol+20 pp+100|
y|君主联盟|x/t|fac:君主联盟 ask:AUH ask:BGR ask:TUR m.def+5|`;
FOCUS[18].AUH = `
a|卡尔皇帝的困局||pp+80 st+4|面包配给又减了一半。
b|十月宣言：联邦化|a !c|st+10 ws-5 m.pol+15|给每个民族一顶王冠。
c|维持二元君主制|a !b|st-4 m.rec+10 mil+2|布达佩斯不会让步。
d|捷克王冠|b|st+5 civ+3|圣瓦茨拉夫的王冠终于有了主人。
e|克罗地亚三位一体王国|b|st+5 mp+15|
f|多瑙合众国|d,e|name:多瑙合众国 st+15 m.ind+8 col:#d8b98a|
g|匈牙利荣誉军|c|inf+6 m.def+5|
h|军事管制工厂|c|mil+4 st-6 m.prod+8|
i|铁腕维也纳|g,h|ideo:F st+6 ws+12 m.atk+5|
j|皮亚韦攻势|a|inf+5 m.atk+6 ws+5|越过那条涨水的河。
k|斯柯达重炮|j|m.atk+6 tech:art|
l|打垮意大利|j|m.atk+4 core:ITA.贝卢诺 mob+3|
m|亚得里亚舰队|j|nav+3 m.navp+8|
n|联合力量级战列舰|m|nav+3 tech:nav|
o|巴尔干总督区|a|annex:MNE annex:SRB st-3|
p|阿尔巴尼亚保护国|o|pup:ALB civ+1|
q|萨洛尼卡之路|o|m.atk+5 core:GRC.塞萨洛尼基|
r|西克斯图斯密信|a|peace:FRA pp+60|秘密的和平，写在妹夫的手心里。
s|单独媾和|r !t|leave peace:GBR peace:ITA peace:USA peace:FRA st+10 ws-15|
t|尼伯龙根的忠诚|r !s|ws+10 m.org+6 mob+2|
u|加利西亚-洛多梅里亚|b/c|core:UKR.利沃夫 inf+4|
v|三元帝国：波兰方案|u|annex:POL st+4|
w|君士坦丁堡特快|f/i|civ+5 m.ind+6 $+250|`;
FOCUS[18].GBR = `
a|背水一战||ws+10 inf+4|“每个人都必须战斗到最后。”
b|联合最高统帅部|a|m.org+8 m.def+6|把军队交给福煦。
c|五号坦克|a|arm+5 tech:arm|
d|亚眠的黑色日子|c|m.atk+8 mob+3|
e|皇家空军成立|a|air+7 m.airp+10|世界上第一支独立空军。
f|战略轰炸独立部队|e|air+4 fr.DEU.st-6|
g|护航体系|a|nav+4 m.navp+10|
h|泽布吕赫突袭|g|nav+2 ws+5|
i|爱尔兰问题|a|pp+40 st-4|征兵危机点燃了都柏林。
j|自治法案|i !k|st+8 pp+60|
k|黑棕部队|i !j|st-4 inf+4 m.def+4|
l|人民代表法|a|st+8 mp+20 m.pol+10|妇女第一次走进投票站。
m|适合英雄的国家|l|civ+5 st+6|
n|赛克斯-皮科协定|a|core:IRQ m.ind+4|沙漠上用尺子画线。
o|劳伦斯与阿拉伯起义|n|mob+3 fr.TUR.st-8 aid:HEJ|
p|进军大马士革|o|core:ISR core:JOR m.atk+4|
q|贝尔福宣言|p|st+3 $+200|
r|海峡管制|p|core:TUR.伊斯坦布尔 nav+2|
s|干涉俄国|a|aid:WHT war:RUS|扼死摇篮里的布尔什维主义。
t|高加索油田|s|war:TCF civ+3|
u|自治领会议|a|m.rec+10 st+4|
v|帝国特惠制|u|civ+5 m.ind+8|
w|帝国联邦|v|annex:CAN annex:AUS annex:NZL annex:ZAF name:不列颠帝国联邦|伦敦议会里坐满来自五大洲的人。
x|红色克莱德|l|ideo:C lead:约翰·麦克莱恩 st-15 name:不列颠社会主义联盟|格拉斯哥升起了红旗。
y|海权至上|h,v|nav+8 m.navp+15|两强标准永远有效。`;
FOCUS[18].FRA = `
a|老虎总理||ws+10 st+4|“我只从事战争。”
b|福煦元帅|a|m.org+8 m.atk+4|
c|雷诺 FT 轻型坦克|a|arm+6 tech:arm|现代坦克的样子从此定型。
d|百日攻势|b,c|m.atk+8 inf+6|
e|他们不得通过|a|fort+2 m.def+8|
f|殖民地军团|a|inf+8 mp+25|塞内加尔的步枪手抵达马赛。
g|镇压失败主义|a !h|st+4 pp+50 ws+5|
h|神圣同盟破裂|a !g|st-10 ideo:C lead:吕多维克-奥斯卡·弗罗萨尔|
i|法兰西苏维埃|h|name:法兰西公社 civ+4 m.rec+10 join:RUS|
j|阿尔萨斯-洛林回归|b|core:DEU.斯特拉斯堡 core:DEU.梅斯 st+6|
k|莱茵河自然疆界|j|core:DEU.法兰克福 core:DEU.萨尔布吕肯 core:DEU.曼海姆 ws+5|
l|肢解德意志|k|fr.DEU.st-12 core:DEU.埃森|
m|小协约国|b|ask:ROU ask:SRB aid:POL|
n|支持波兰复国|m|aid:POL ask:POL|
o|赔款必须付清|j|$+800 civ+4|
p|黎凡特委任统治|a|core:SYR core:LBN m.ind+3|
q|远征敖德萨|p|war:UKR nav+1|
r|北方工业重建|o|civ+5 mil+3 m.build+10|
s|斯帕德战机|a|air+6 m.airp+8|
t|航空师|s|air+5 tech:air|
u|法兰西荣耀|k,r|m.pol+15 st+10 ws+5|
v|波拿巴的幽灵|g|ideo:F st-5 ws+12 lead:费迪南·福煦|军人比议员更懂得如何治国。
w|第三帝国|v|name:法兰西帝国 core:BEL core:CHE m.atk+6|`;
FOCUS[18].USA = `
a|过来了，他们过来了||inf+10 ws+6|潘兴带着两百万人跨过大西洋。
b|兵役登记法|a|mp+60 m.rec+15|
c|美国远征军|b|inf+14 mob+2|
d|圣米耶尔攻势|c|m.atk+6 arm+2|
e|默兹-阿戈讷|d|m.atk+6 inf+6|
f|自由公债|a|$+900|
g|战时工业委员会|f|mil+8 m.prod+10|
h|自由轮计划|g|nav+6 m.navp+8|
i|利伯蒂引擎|g|air+8 tech:air|
j|十四点原则|a !k|pp+100 st+6|公开的和约，公开地缔结。
k|回归孤立|a !j|peace:DEU leave st+8 civ+6|
l|国际联盟|j|fac:国际联盟 m.pol+20 pp+80|
m|民族自决|l|free:POL free:CZE fr.AUH.st-15 fr.TUR.st-10|
n|无胜利者的和平|l|peace:DEU peace:AUH st+5|
o|香蕉战争|k|pup:NIC pup:HND pup:GTM|
p|门罗主义再声明|k|guar:MEX guar:BRA guar:CUB nav+3|
q|干涉墨西哥|o|war:MEX core:MEX.墨西卡利|
r|咆哮的二十年代|k/f|civ+14 m.ind+12 st+5|
s|西伯利亚远征|a|aid:SIB aid:WHT inf+4|
t|三K党的影子|k|ideo:F st-12 ws+10|
u|社会党的春天|a|ideo:C lead:尤金·德布斯 st-15 name:美利坚合众公社|从监狱里竞选总统的人赢了。
v|世界产业工人联盟|u|civ+6 m.ind+8 mp+20|
w|两洋海军|h|nav+10 m.navp+12|
x|美利坚世纪|r,w|m.ind+10 m.res+15 pp+120|`;
FOCUS[18].RUS = `
a|一切权力归苏维埃||pp+80 st+6|冬宫的炮声还没有散去。
b|工农红军|a|inf+14 m.rec+15|从赤卫队到正规军。
c|契卡|a|st+8 pp+40 m.def+3|
d|战时共产主义|a|m.prod+15 st-6 $+200|余粮收集队下乡。
e|军事专家|b|m.org+10 m.atk+5|前沙皇军官，身边站着政委。
f|布琼尼的骑兵|b|mob+8 m.spd+8|“无产者，上马！”
g|装甲列车|e|arm+3 m.atk+5|
h|保卫察里津|f|fort+1 m.def+8 ws+6|
i|彻底粉碎白军|e|m.atk+8 core:WHT ws+5|
j|不割地不赔款|a !k|pp+50 st+5 peace:DEU|
k|撕毁布列斯特和约|a !j|war:DEU ws+12 core:UKR core:BLR core:LTU|左派共产党人赢得了表决。
l|乌克兰苏维埃|i|war:UKR core:UKR|
m|向西方，踏过波兰的尸体|l|war:POL core:POL ws+8|
n|高加索革命|i|war:TCF core:TCF|
o|中亚红旗|i|war:ALO war:BUK war:KHI core:KAZ core:UZB|
p|第三国际|a|fac:共产国际 pp+60|全世界无产者，联合起来！
q|德国革命|p|reb:DEU fr.DEU.st-15|
r|匈牙利苏维埃|p|fr.AUH.st-15 reb:AUH|
s|新经济政策|d|civ+8 m.ind+12 st+10|退一步，是为了进两步。
t|全俄电气化|s|civ+8 m.res+10|共产主义等于苏维埃加电气化。
u|苏联成立|l/n|name:苏维埃社会主义共和国联盟 st+12 m.pol+15|
v|不断革命|q/r !w|lead:托洛茨基 m.atk+8 ws+10|
w|一国社会主义|t !v|lead:斯大林 m.ind+10 m.def+8|
x|世界苏维埃|v|core:DEU core:FRA m.rec+20|
y|第一个五年计划|w|civ+10 mil+10 st-5|`;
FOCUS[18].WHT = `
a|冰上行军||ws+15 inf+3|科尔尼洛夫带着四千人走进草原。
b|哥萨克军团|a|mob+10 m.spd+10|
c|莫斯科指令|b|m.atk+10 inf+8|分三路，直取红色首都。
d|协约国援助|a|eq+700 $+400 arm+2|新罗西斯克码头堆满英国货箱。
e|装甲第一营|d|arm+4 m.atk+5|
f|统一而不可分割的俄罗斯|a !g|core:UKR core:TCF core:BLR core:KAZ ws+8|
g|承认民族自治|a !f|st+10 ask:UKR ask:FIN ask:POL m.pol+10|
h|土地改革|g|st+12 mp+40 m.rec+15|弗兰格尔终于明白农民要什么。
i|军官团独裁|f|ideo:F m.org+10 st-4|
j|罗曼诺夫复辟|i !k|ideo:N lead:基里尔大公 name:俄罗斯帝国 st+8 col:#8fa36a|
k|立宪会议|h !j|ideo:D lead:鲍里斯·萨文科夫 name:俄罗斯共和国 st+12|
l|合并西伯利亚政府|a|annex:SIB inf+4|
m|向彼得格勒进军|c|m.atk+6 core:RUS inf+5|
n|收复波兰与芬兰|j|war:FIN war:POL core:FIN core:POL|
o|斯托雷平的遗产|j/k|civ+8 m.ind+10 $+400|
p|双头鹰归来|n|core:TUR.伊斯坦布尔 m.atk+6 ws+10|
q|俄罗斯联邦共和国|k|m.pol+20 civ+6 st+6|`;
FOCUS[18].TUR = `
a|三位帕夏||pp+70 ws+6|恩维尔、塔拉特、杰马尔。
b|伊斯兰高加索军|a|inf+6 mob+3 core:AZE core:GEO core:ARM|
c|进军巴库|b|war:TCF m.atk+6 ws+5|石油就在里海边上。
d|图兰之梦|c|core:UZB core:KAZ m.atk+4 mob+4|
e|闪电集团军|a|inf+5 m.def+8|德国人教我们如何守住巴勒斯坦。
f|汉志铁路|e|m.spd+12 m.def+5 core:HEJ|
g|哈里发的圣战|e|fr.GBR.st-4 mp+30 ws+8|
h|收复埃及|g|core:EGY m.atk+6|
i|坦志麦特余晖|a|st+8 civ+3|
j|民族主义军官|a !k|ideo:F lead:穆斯塔法·凯末尔 st+6 m.org+10|
k|苏丹亲政|a !j|lead:穆罕默德六世 st+10 pp+60|
l|大国民议会|j|name:土耳其共和国 ideo:D st+10 m.pol+15|
m|伊兹密尔，前进|l|war:GRC m.atk+10|“军队们，你们的首要目标是地中海！”
n|六支箭|l|civ+7 m.res+12 st+8|
o|改革文字|n|m.res+15 pp+60|
p|千年帝国|k|core:GRC core:BGR core:SRB m.rec+12|
q|海峡要塞群|a|fort+2 nav+2 m.def+6|
r|亚武兹号|q|nav+3 m.navp+10|
s|柏林-巴格达铁路|i|civ+4 mil+3 ask:DEU m.ind+6|`;
FOCUS[18].ITA = `
a|从卡波雷托站起来||ws+8 st+4 m.def+6|皮亚韦河低声吟唱。
b|迪亚兹元帅|a|m.org+8 inf+6|
c|阿尔迪蒂突击队|b|inf+5 m.atk+8|匕首、手榴弹和黑色衬衫。
d|维托里奥威尼托|c|m.atk+8 inf+5|
e|维也纳上空的飞行|a|air+5 fr.AUH.st-6|邓南遮撒下的是传单而不是炸弹。
f|MAS 鱼雷艇|a|nav+4 m.navp+10|
g|未赎回的领土|b|core:AUH.特伦托 core:AUH.的里雅斯特 ws+5|
h|伦敦密约|g|core:HRV core:ALB core:SVN|
i|残缺的胜利|h|ws+10 st-6|
j|向罗马进军|i !k|ideo:F lead:贝尼托·墨索里尼 st+8 m.pol+15|
k|红色两年|i !j|ideo:C lead:安东尼奥·葛兰西 name:意大利工人共和国 st-6 civ+4|
l|阜姆摄政|j|core:HRV.里耶卡 ws+6|
m|新罗马|j|core:TUN core:GRC core:EGY m.atk+6|
n|工厂委员会|k|civ+6 m.prod+12|
o|利比亚平叛|a|inf+3 mob+3 core:LBY|
p|东非帝国|o|war:ETH core:ETH|
q|安纳托利亚分区|h|core:TUR.安塔利亚 nav+2|
r|乔利蒂的调和|i|ideo:D st+15 civ+5|
s|菲亚特与安萨尔多|a|mil+4 civ+3 arm+2|`;
FOCUS[18].JPN = `
a|大正民主||pp+60 st+5|
b|米骚动|a|st-4 pp+50 civ+3|越中的主妇们拦住了运米船。
c|政党内阁|b !d|ideo:D lead:原敬 st+10 m.ind+6|
d|军部优先|b !c|ideo:F lead:田中义一 ws+12 mil+4|
e|出兵西伯利亚|a|war:RUS inf+8 core:RUS.海参崴|
f|远东共和国|e|core:RUS.赤塔 core:RUS.伯力 civ+2|
g|二十一条的延续|a|core:CHN.青岛 core:CHN.大连 mil+2|
h|满蒙特殊权益|g|core:CHN.沈阳 core:CHN.长春 mob+3|
i|皇姑屯|h,d|war:CHN m.atk+6|
j|八八舰队|a|nav+8 m.navp+10|
k|凤翔号|j|nav+4 air+3 tech:nav|世界第一艘专门设计的航空母舰。
l|南洋群岛|j|annexc nav+2 civ+2|德国人留下的岛屿。
m|南进论|l|core:IDN core:PHL nav+3|
n|普选法|c|st+12 mp+25|
o|币原外交|n|pp+100 civ+8 m.ind+8|
p|昭和维新|d|st-6 m.atk+8 m.org+6 ws+8|
q|大东亚|i/m|fac:大东亚共荣圈 core:CHN m.rec+10|
r|理化学研究所|a|m.res+15 civ+3|
s|三菱与川崎|r|air+5 mil+4|`;
FOCUS[18].CHN = `
a|直皖之争||pp+80|北京城里换总理比换季还快。
b|武力统一|a !c|m.atk+8 inf+8 ws+8|段祺瑞相信枪杆子。
c|南北议和|a !b|peace:SZG st+10 pp+60|上海的谈判桌摆好了。
d|参战军|b|inf+8 eq+400 $+200|西原借款买来的军队。
e|讨伐西南|d|m.atk+6 core:SZG|
f|联省自治|c|st+12 m.pol+10 civ+4|
g|制宪国会|f|ideo:D lead:徐世昌 m.pol+15 st+8|
h|五四运动|a|st-3 ws+10 m.res+12|外争主权，内除国贼。
i|收回山东|h|core:JPN.大连 pp+50 ws+6|
j|废除不平等条约|i|core:GBR.香港 st+8 $+300|
k|外蒙撤治|a|war:MNG core:MNG mob+3|徐树铮的汽车队开进库伦。
l|经略西藏|k|core:TIB war:TIB|
m|奉系入关|b|lead:张作霖 mob+4 mil+4|
n|东三省兵工厂|m|mil+6 air+4 tech:inf|
o|安国军大元帅|n|ideo:F st+6 m.org+8|
p|洪宪余梦|e|ideo:N name:中华帝国 st-8 m.pol+20 col:#e0b83f|
q|实业救国|a|civ+6 m.ind+8|
r|汉冶萍|q|mil+5 civ+3|
s|新文化|h|m.res+15 st+5|德先生与赛先生。
t|五族共和|j,s|st+15 m.rec+12 ws+8|
u|东方大国|t|m.atk+6 m.def+6 pp+150|`;
FOCUS[18].SZG = `
a|护法||ws+10 pp+60|约法不容践踏。
b|桂系与滇系|a|inf+6 st-3|
c|大元帅府|a|pp+80 m.pol+15 st+6|
d|联俄联共|c !e|ask:RUS aid:SZG inf+4 tech:inf m.org+6|
e|寻求英美支持|c !d|$+500 eq+500 ideo:D|
f|黄埔军校|d|m.org+12 m.atk+8 inf+8|升官发财请往他处。
g|三民主义|c|st+12 m.rec+15|
h|北伐|f/e|core:CHN m.atk+10 ws+15 war:CHN|打倒列强，除军阀。
i|定都南京|h|name:中华民国国民政府 st+10 civ+5|
j|宁汉合流|i|lead:蒋介石 st+6 inf+6|
k|继续革命|i|ideo:C lead:陈独秀 st-6 mp+60|
l|建国方略|g|civ+8 m.build+15|十万英里铁路，三个世界级大港。
m|广东兵工厂|b|mil+5 eq+300|
n|中山舰|b|nav+2 m.navp+5|
o|收复旧疆|i|core:TIB core:MNG core:JPN.台北|
p|天下为公|o,l|m.pol+20 st+10 m.ind+10|`;
FOCUS[18].POL = `
a|第十三点||pp+70 ws+8|一个有出海口的独立波兰。
b|毕苏斯基归来|a|lead:约瑟夫·毕苏斯基 indep ws+15 st+8|马格德堡的囚犯回到华沙。
c|波兰军团|b|inf+10 m.org+8|
d|蓝军|c|inf+6 arm+2 air+2|哈勒将军的部队从法国归来。
e|大波兰起义|b|core:DEU.波兹南 core:DEU.比得哥什 war:DEU|
f|西里西亚起义|e|core:DEU.卡托维兹 mil+2|
g|通往大海|e|core:DEU.格但斯克 nav+1|
h|维尔诺问题|b|core:LTU war:LTU|
i|利沃夫雏鹰|b|core:UKR.利沃夫 war:UKR core:UKR.捷尔诺波尔|
j|海间联邦|h/i|fac:海间联邦 ask:LTU ask:UKR ask:ROU ask:BLR|从波罗的海到黑海。
k|维斯瓦河奇迹|c|m.def+15 mob+5 ws+10|
l|三月宪法|b !m|ideo:D st+12 civ+4|
m|萨纳齐亚|b !l|ideo:N m.org+8 pp+80 st+4|
n|中央工业区|l/m|civ+5 mil+5|
o|东部边疆|k|core:BLR m.atk+5 war:RUS|
p|王冠归来|m|name:波兰王国 st+10 core:AUH.克拉科夫|`;
FOCUS[18].UKR = `
a|中央拉达||pp+60 st+3|
b|盖特曼政变|a !c|lead:斯科罗帕茨基 st+10 name:乌克兰国 $+300|德国人需要粮食，不需要议会。
c|社会主义者的共和国|a !b|lead:西蒙·彼得留拉 ws+12 mp+30|
d|自由哥萨克|a|mob+6 inf+4|
e|西奇步枪兵|d|inf+8 m.def+8|
f|合并西乌克兰|c/b|core:AUH.利沃夫 core:AUH.伊万诺-弗兰科夫斯克 st+5|
g|黑土地契约|b|$+500 civ+4|
h|脱离德国|c|indep ws+10|
i|马赫诺的黑旗|c|name:自由领土 ideo:C mob+8 st-8 m.spd+15|无政府就是秩序之母。
j|与波兰结盟|h|ask:POL eq+300|
k|敖德萨舰队|a|nav+3 core:RUS.塞瓦斯托波尔|
l|顿巴斯煤钢|g|mil+5 civ+4|
m|向库班伸手|e|core:WHT.克拉斯诺达尔 m.atk+5|
n|索菲亚广场的钟声|f|st+12 m.pol+15 ws+8|`;
FOCUS[18].GRC = `
a|伟大理想||ws+10 pp+60|君士坦丁堡仍在梦里。
b|韦尼泽洛斯的外交|a|st+6 $+300 inf+5|
c|马其顿攻势|a|m.atk+8 inf+5|
d|色雷斯|c|core:BGR.普罗夫迪夫 core:TUR.埃迪尔内|
e|登陆士麦那|b|war:TUR core:TUR.伊兹密尔 inf+6|
f|安纳托利亚远征|e|m.atk+8 mob+3 core:TUR.安卡拉|
g|两洲五海|d,e|core:TUR.伊斯坦布尔 core:CYP ws+10|
h|君士坦丁归来|a !i|lead:君士坦丁一世 st+8 ideo:N|
i|第二共和国|a !h|ideo:D name:希腊共和国 st+6 civ+3|
j|拜占庭复兴|g|name:东罗马帝国 col:#7a4fa0 core:TUR st+15 m.atk+10|
k|商船王国|b|nav+4 $+300 civ+3|
l|阿韦罗夫号|k|nav+3 m.navp+12|`;
FOCUS[18].FIN = `
a|白色近卫军||inf+4 ws+10|
b|猎兵归国|a|inf+4 m.org+10|在德国受训的两千人。
c|坦佩雷|b|m.atk+8 ws+5|
d|德国国王|a !e|name:芬兰王国 join:DEU st+6|黑森的卡尔亲王正在学芬兰语。
e|共和国宪法|a !d|ideo:D lead:斯托尔贝里 st+12|
f|部族战争|c|core:RUS.彼得罗扎沃茨克 war:RUS|
g|大芬兰|f|core:EST core:RUS.摩尔曼斯克 ws+10|
h|曼纳海姆防线|b|fort+3 m.def+12|
i|森林与纸浆|e/d|civ+5 $+300|
j|北欧合作|e|ask:SWE pp+60 st+6|`;
FOCUS[18].ROU = `
a|雅西政府||pp+50 ws+5|
b|大罗马尼亚|a|core:AUH.克卢日-纳波卡 core:AUH.蒂米什瓦拉 ws+12|
c|重新参战|b|war:AUH join:GBR inf+8|
d|比萨拉比亚|a|st+5 core:UKR.切尔诺夫策|
e|普洛耶什蒂油田|a|civ+4 $+400|
f|贝特洛使团|a|m.org+10 inf+6 air+2|
g|进军布达佩斯|c|core:HUN m.atk+8|
h|土地改革|a|st+12 mp+15|
i|铁卫军的雏形|h|ideo:F ws+10|
j|玛丽王后的外交|b|pp+100 st+6|`;
FOCUS[18].BGR = `
a|圣斯特凡诺之梦||ws+6 pp+50|
b|多布罗加|a|core:ROU.康斯坦察 st+4|
c|马其顿|a|core:SRB.斯科普里 inf+6|
d|爱琴海出海口|c|core:GRC.塞萨洛尼基 nav+1|
e|多布罗波列防线|a|fort+2 m.def+10|
f|农民联盟|a !g|ideo:D lead:斯坦博利斯基 st+12 civ+3|
g|沙皇鲍里斯|a !f|lead:鲍里斯三世 st+8 m.org+6|
h|第三保加利亚帝国|b,c|name:保加利亚帝国 core:GRC core:SRB m.atk+8|
i|与奥斯曼划界|a|core:TUR.埃迪尔内 pp+40|`;
