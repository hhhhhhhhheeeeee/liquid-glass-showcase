FOCUS[39].DEU = `
a|白色方案||ws+6 m.atk+5 mob+2|波兰战局必须在数周内结束。
b|闪电战学说|a|m.spd+15 m.atk+6 arm+3|坦克、俯冲轰炸机与无线电。
c|但泽回归|a|annex:DZG core:POL.比得哥什 core:POL.波兹南 core:POL.卡托维兹|
d|总督府|c|core:POL civ+2 mil+3|
e|威悉演习|a|war:DNK war:NOR nav+2 inf+3|铁矿石必须经过纳尔维克。
f|黄色方案|b|m.atk+6 arm+4|曼施坦因的镰刀。
g|穿越阿登|f|war:BEL war:NLD war:LUX m.spd+8|“坦克过不去的森林”。
h|德国的阿尔萨斯|g|core:FRA.斯特拉斯堡 core:FRA.梅斯 core:LUX ws+6|
i|维希安排|h|pup:FRA st+5|让他们自己管理自己的失败。
j|不列颠空战|h|air+10 m.airp+12|
k|海狮行动|j|nav+4 m.navp+12 mob+3|
l|钢铁条约|a|ask:ITA pp+60|
m|三国同盟条约|l|ask:JPN ask:HUN ask:ROU ask:BGR|
n|巴尔干指令|m|war:YUG war:GRC mob+3|
o|巴巴罗萨|d,b|war:RUS m.atk+8 inf+10 arm+4|三百万人，三千公里。
p|东方总计划|o|core:UKR core:BLR core:LTU mp+30|
q|延续德苏条约|d !o|nap:RUS $+400 eq+300|把战争留在西边。
r|四年计划终章|a|civ+4 mil+6|
s|全面动员|r|m.prod+15 m.rec+10 ws+8|“你们要总体战吗？”
t|虎式与豹式|s|arm+6 tech:arm|
u|复仇武器|s|tech:sec m.airp+8 fr.GBR.st-8|V-2 从荷兰的树林里升空。
v|铀协会|u|tech:nuk tech:nuk|
w|Z 计划|r|nav+8 tech:nav|
x|狼群战术|w|nav+5 m.navp+15|
y|七月密谋|o/h|ideo:D lead:路德维希·贝克 name:德意志国（临时政府） st-15 pp+150|一只公文包放在橡木桌腿旁边。
z|与西方单独媾和|y|peace:GBR peace:FRA peace:USA st+15|
A|恢复霍亨索伦|y|ideo:N lead:路易·斐迪南 name:德意志帝国 col:#6b7466 st+15|
B|大日耳曼国|p,i|name:大日耳曼国 m.ind+10 m.rec+10|`;
FOCUS[39].RUS = `
a|莫洛托夫的签字笔||pp+80 st+4|
b|收复西白俄罗斯与西乌克兰|a|war:POL core:POL.比亚韦斯托克 core:UKR core:BLR|
c|冬季战争|a|war:FIN core:FIN.维堡 inf+6|列宁格勒离边境只有三十二公里。
d|波罗的海驻军协定|a|annex:EST annex:LVA annex:LTU|
e|比萨拉比亚最后通牒|d|ult:ROU core:MDA|
f|冬战的教训|c|m.org+10 m.atk+6|
g|铁木辛哥改革|f|m.org+8 tech:inf|
h|平反军官|f !i|m.org+10 st-3 m.atk+5|罗科索夫斯基镶上了钢牙。
i|继续清洗|f !h|st+10 pp+80 m.org-8|
j|斯大林防线|a|fort+3 m.def+8|
k|诱敌深入|j|m.def+12 m.rec+10|
l|先发制人|g|war:DEU m.atk+10 ws+8|朱可夫的五月草案。
m|T-34|a|arm+8 tech:arm|
n|KV 重型坦克|m|arm+5 m.def+6|
o|大纵深作战|n,g|m.atk+12 m.spd+10|
p|乌拉尔工厂|a|mil+8 civ+4|
q|工业东迁|p|mil+8 m.prod+10 m.build+10|一千五百座工厂装上了火车。
r|伟大卫国战争|k/l|ws+20 mp+100 m.rec+20|俄罗斯虽大，但已无路可退。
s|近卫军|r|inf+10 m.org+10|
t|伊尔-2|p|air+12 m.airp+10|“红军需要它，如同需要空气和面包。”
u|红海军|p|nav+6 tech:nav|
v|共产国际号召|a|m.pol+10 reb:FRA ask:PRC|
w|援华航空队|v|aid:CHN aid:PRC air+3|
x|解放欧洲|o,r|m.atk+10 core:POL core:DEU|
y|苏日中立条约|a|nap:JPN pp+50|
z|八月风暴|y|war:JPN war:MAN mob+6 core:JPN.南萨哈林斯克|
A|第一号实验室|q|tech:nuk tech:nuk m.res+10|库尔恰托夫留起了胡子。
B|托洛茨基的归来|v|lead:列夫·托洛茨基 st-15 m.atk+10 name:世界苏维埃共和国|冰镐没有落下。`;
FOCUS[39].GBR = `
a|对德宣战||war:DEU ws+10|“此刻我国已与德国处于战争状态。”
b|静坐战争|a|m.def+6 mil+3|
c|丘吉尔内阁|a !d|lead:温斯顿·丘吉尔 ws+15 st+8|鲜血、辛劳、眼泪和汗水。
d|哈利法克斯的选择|a !c|lead:哈利法克斯勋爵 peace:DEU ws-10 civ+5|
e|发电机行动|c|m.org+8 inf+6 st+5|
f|本土链雷达|a|air+6 m.airp+12 tech:ele|
g|少数人|f|air+10 m.airp+12|
h|轰炸机司令部|g|air+8 tech:air fr.DEU.st-6|
i|国民自卫军|e|m.def+10 fort+2|“我们将在滩头作战。”
j|租借法案|c|$+800 eq+900|
k|大西洋宪章|j|ask:USA pp+80 st+5|
l|弩炮行动|c|nav+4 m.navp+8|
m|西部沙漠部队|a|mob+4 arm+3 core:ITA.班加西|
n|第八集团军|m|arm+5 m.atk+8|
o|强制劫掠斯堪的纳维亚|a|war:NOR nav+2|
p|帝国总动员|a|m.rec+12 inf+8|
q|退出印度|p !r|free:IND ask:IND st+6|
r|帝国不容解体|p !q|core:IND ws+6 inf+6|
s|布莱切利园|f|tech:ele tech:ele m.atk+5|一群填字游戏爱好者。
t|合金管计划|s|tech:nuk tech:nuk|
u|霸王行动|n,k|m.atk+10 nav+5 arm+4|
v|不可想象行动|u|war:RUS m.atk+6|
w|贝弗里奇报告|k|st+12 civ+6|从摇篮到坟墓。
x|莫斯利的黑衫|d|ideo:F lead:奥斯瓦尔德·莫斯利 join:DEU st-12|
y|爱德华八世归位|x|name:不列颠帝国 st+8 m.pol+15|
z|东方舰队|l|nav+6 fort+1|`;
FOCUS[39].FRA = `
a|对德宣战||war:DEU ws+5|
b|马奇诺防线延伸|a|fort+3 m.def+10|
c|萨尔攻势|a|m.atk+8 core:DEU.萨尔布吕肯|这一次，走得更远一点。
d|戴高乐的装甲师|c|arm+7 m.spd+10 tech:arm|
e|D 计划|b|m.def+6 guar:BEL guar:NLD|
f|保罗·雷诺|a|lead:保罗·雷诺 ws+10|
g|法英联盟|f !h|name:法英联盟 st+12 ask:GBR m.org+8|让两国公民共享一张护照。
h|贝当元帅|a !g|ideo:F lead:菲利普·贝当 peace:DEU st+4 ws-20|
i|民族革命|h|name:法兰西国 st+10 civ+4|劳动、家庭、祖国。
j|加入轴心|i|join:DEU core:GBR.加来 ws+8|
k|自由法国|f|lead:夏尔·戴高乐 ws+15 inf+8|“法兰西输掉了一场战役，但没有输掉战争。”
l|从乍得出发|k|mob+5 core:ITA.的黎波里|
m|诺曼底-涅曼|k|air+5 ask:RUS|
n|人民阵线再起|a|ideo:C lead:莫里斯·多列士 st-8 join:RUS|
o|马蒂尼翁遗产|n|st+12 civ+6|
p|殖民地动员|a|inf+10 mp+30|
q|印度支那防务|p|fort+1 nav+2 inf+3|
r|布雷盖与德瓦蒂纳|a|air+9 tech:air|
s|黎塞留级|a|nav+6 tech:nav|
t|联合殖民帝国|q|m.rec+10 st+6 m.ind+6|
u|肢解德国|d,k|core:DEU.埃森 core:DEU.法兰克福 m.atk+8|
v|重水|r|tech:nuk|`;
FOCUS[39].USA = `
a|中立法案||st+5 civ+4|
b|现购自运|a|$+600 aid:GBR aid:FRA|
c|民主国家的兵工厂|b|mil+14 m.prod+12|
d|选征兵役法|b|mp+80 m.rec+12 inf+10|
e|租借|c|aid:GBR aid:RUS aid:CHN|
f|美国优先委员会|a !g|st+6 civ+10 ideo:N lead:查尔斯·林德伯格|
g|四大自由|b !f|pp+100 ws+12|
h|对日石油禁运|g|fr.JPN.st-8 aid:CHN|
i|珍珠港，永志不忘|h|war:JPN ws+25 mp+60|
j|德国优先|i/g|war:DEU war:ITA arm+5|
k|两洋海军法案|c|nav+16 tech:nav|
l|埃塞克斯级|k|nav+10 air+6 m.navp+15|
m|跳岛作战|i,l|m.navp+10 inf+8 core:JPN.冲绳|
n|空中堡垒|c|air+18 tech:air|
o|战略轰炸司令部|n|m.airp+15 fr.DEU.st-8 fr.JPN.st-8|
p|谢尔曼|c|arm+12 tech:arm|
q|诺曼底|j,p|m.atk+10 mob+6|
r|曼哈顿工程|g|tech:nuk tech:nuk tech:nuk|“现在我成了死神。”
s|新政延续|a|civ+14 st+8|
t|田纳西河谷|s|civ+10 m.ind+10|
u|联合国宣言|j|fac:联合国家 ask:GBR ask:RUS ask:CHN m.pol+15|
v|马歇尔计划|u|m.ind+12 st+8 civ+10|
w|银色军团|f|ideo:F st-15 ws+12 name:美利坚国家联盟|
x|商业政变|w|lead:史沫特莱·巴特勒 m.org+10 war:MEX|
y|人民的世纪|s|ideo:C lead:厄尔·白劳德 st-12 name:美利坚社会主义合众国|
z|泛美防务|a|ask:CAN ask:MEX ask:BRA guar:CUB|`;
FOCUS[39].JPN = `
a|支那事变处理||m.atk+4 inf+6 ws+5|
b|大陆打通|a|m.atk+8 core:CHN.长沙 core:CHN.桂林|
c|汪精卫政权|a|core:CHN.扬州 core:CHN.苏州 fr.CHN.st-6 mp+20|
d|攻略重庆|b|m.atk+6 air+6 fr.CHN.st-6|
e|北进论|a !f|war:RUS core:RUS.海参崴 core:RUS.伯力 arm+4|关东军特别演习。
f|南进论|a !e|nav+6 inf+5|
g|进驻法属印支|f|war:FRA core:VNM|
h|荷属东印度石油|g|war:NLD core:IDN $+500|
i|虎！虎！虎！|g|war:USA nav+6 air+6 m.navp+12|“攀登新高山 1208。”
j|马来之虎|i|war:GBR core:MYS core:SGP m.spd+10|
k|菲律宾攻略|i|core:PHL inf+4|
l|大东亚共荣圈|h/j|fac:大东亚共荣圈 ask:THA ask:MAN m.pol+15|
m|印度解放军|j|reb:IND core:MMR|
n|三国同盟|f/e|ask:DEU join:DEU|
o|大政翼赞会|a|lead:近卫文麿 st+10 m.pol+10|
p|东条内阁|o|lead:东条英机 ws+15 m.rec+15|
q|大和级|a|nav+8 tech:nav|
r|机动部队|q|nav+6 air+8 m.navp+15|
s|零战|a|air+10 tech:air|
t|国家总动员法|a|mil+7 m.prod+12|
u|仁科研究|t|tech:nuk m.res+8|
v|一亿玉碎|p|m.def+20 mp+80 st-6|
w|终战诏书|o|ideo:D lead:铃木贯太郎 peace:USA peace:GBR peace:CHN st+12 ws-20|
x|满洲重工业|t|mil+4 civ+5 core:MAN|
y|诺门罕的教训|e|arm+6 tech:arm m.org+6|
z|八纮一宇|l|core:CHN core:AUS.达尔文 m.atk+8 name:大东亚帝国|`;
FOCUS[39].ITA = `
a|非交战状态||pp+60 civ+3|
b|平行战争|a|join:DEU ws+8 m.atk+4|
c|在法国背后|b|war:FRA core:FRA.尼斯 core:FRA.上科西嘉|
d|出兵希腊|b|war:GRC core:GRC inf+5|墨索里尼想给希特勒一个惊喜。
e|进军埃及|b|war:GBR core:EGY mob+4|
f|罗马帝国的地中海|c,e|core:TUN core:MLT nav+5 name:意大利帝国|
g|达尔马提亚|d|war:YUG core:YUG.斯普利特|
h|雷焦-罗马号|a|nav+7 tech:nav|
i|蛙人突击队|h|nav+3 m.navp+15|
j|东非防务|a|inf+6 fort+1|
k|公羊师|a|arm+5 mob+3 tech:arm|
l|军队现代化|k|tech:inf m.org+10 m.atk+5|
m|大委员会的夜晚|a|ideo:N lead:彼得罗·巴多格里奥 st-6 leave|
n|倒戈|m|join:GBR war:DEU ws+10|
o|游击队共和国|n|ideo:C lead:帕尔米罗·陶里亚蒂 name:意大利人民共和国 st+6|
p|第二次复兴运动|n|ideo:D st+15 civ+5|
q|自给自足|a|civ+4 mil+4|
r|北方工业三角|q|mil+6 m.prod+10|
s|绿色闪电|q|air+9 tech:air|
t|第三罗马|f|core:TUR core:ALB m.atk+8 st+8|`;
FOCUS[39].CHN = `
a|抗战建国纲领||st+8 ws+10|地无分南北，人无分老幼。
b|以空间换时间|a|m.def+12 fort+2|
c|长沙会战|b|m.def+6 inf+10 ws+6|薛岳的“天炉”已经烧旺。
d|西南大后方|a|civ+6 mil+5 m.build+10|
e|滇缅公路|d|eq+600 $+300 m.spd+6|二十万民工用手挖出来的生命线。
f|驼峰航线|e|eq+900 air+3|
g|飞虎队|f|air+8 m.airp+12|
h|印缅远征军|e|inf+8 tech:inf m.org+8|
i|美械师|h|inf+12 tech:art m.atk+10|
j|全国总反攻|i,c|m.atk+12 core:CHN ws+10|
k|收复东北|j|war:MAN core:MAN m.atk+5|
l|光复台湾|j|core:JPN.台北 core:JPN.台南 nav+3|
m|国共合作|a !n|ask:PRC st+8 m.pol+8|兄弟阋于墙，外御其侮。
n|攘外必先安内|a !m|war:PRC st-10 inf+4|
o|整编地方军|a|annex:GXC annex:YUN annex:SHX m.org+6|
p|新疆归附|o|annex:SIK annex:XSM|
q|法币与统制经济|d|$+500 m.ind+6|
r|宪政期成|m|ideo:D m.pol+15 st+12|
s|领袖独裁|n|ideo:F st+6 m.org+8|
t|四强之一|j|pp+150 st+10 ask:USA|开罗的合影里坐着四个人。
u|中华民国宪法|r,t|name:中华民国 m.ind+10 st+10|
v|西藏宗主权|p|core:TIB pup:TIB|
w|外蒙问题|t|core:MNG war:MNG|
x|支援朝鲜义勇队|j|free:KOR core:KOR|
y|资源委员会|d|mil+6 m.res+12|`;
FOCUS[39].PRC = `
a|论持久战||m.def+15 ws+10|“亡国论是错误的，速胜论也是错误的。”
b|敌后根据地|a|core:CHN.石家庄 core:CHN.保定 inf+8 fr.JPN.st-4|
c|百团大战|b|m.atk+10 inf+10 ws+8|
d|地道战|b|m.def+10 fort+2|
e|大生产运动|a|civ+3 $+300 st+8|南泥湾长出了稻浪。
f|整风运动|a|m.pol+20 st+10|
g|三三制|f|st+8 mp+40 m.rec+15|
h|统一战线|a !i|pp+80 ask:CHN|
i|独立自主|a !h|indep inf+6 m.org+8|
j|新四军|b|inf+10 core:CHN.盐城 core:CHN.淮安|
k|挺进东北|c|war:MAN core:MAN inf+12|
l|三大战役|k,i|war:CHN core:CHN m.atk+15 m.spd+10|
m|土地改革|g|mp+100 st+10 m.rec+20|
n|百万雄师过大江|l|m.atk+8 core:CHN.重庆 nav+2|
o|中华人民共和国|n|name:中华人民共和国 col:#c8453b st+20 m.pol+20 civ+8|
p|抗大|a|m.org+12 tech:inf|
q|炮兵学校|p|tech:art m.atk+6|
r|一边倒|o/i|join:RUS eq+800 mil+6|
s|第一个五年计划|o|civ+12 mil+10 m.ind+15|
t|进军西北西南|l|core:SIK core:TIB war:SIK mob+4|`;
FOCUS[39].POL = `
a|西方计划||m.def+10 ws+10|
b|波莫瑞骑兵旅|a|mob+5 m.spd+10|
c|退守罗马尼亚桥头堡|a|m.def+8 m.org+6|
d|布祖拉河反击|b|m.atk+12 inf+6|
e|恩尼格玛的礼物|a|tech:ele ask:GBR|
f|求援巴黎伦敦|a|ask:FRA ask:GBR eq+300|
g|中央工业区完工|a|mil+5 civ+3|
h|7TP 双塔|g|arm+4 tech:arm|
i|PZL 之羽|g|air+5 tech:air|
j|救国军|c|mp+40 reb:DEU inf+10|
k|华沙起义|j|ws+15 inf+10 m.atk+8|
l|安德斯军团|c|inf+8 mob+2|
m|熊沃伊泰克|l|m.org+10 st+5|二等兵，负责搬运炮弹。
n|反攻柏林|d|core:DEU.弗罗茨瓦夫 core:DEU.什切青 core:DEU.柏林 m.atk+10|
o|海间联邦|n/c|fac:海间联邦 ask:ROU ask:HUN ask:LTU ask:LVA|
p|波立联邦重生|o|name:波兰-立陶宛联邦 annex:LTU core:UKR core:BLR st+10|
q|与苏联妥协|a|ideo:C lead:万达·瓦西莱夫斯卡 ask:RUS st-8|`;
FOCUS[39].FIN = `
a|拒绝领土要求||ws+15 m.def+8|
b|曼纳海姆防线加固|a|fort+3 m.def+10|
c|摩蒂战术|b|m.def+12 m.spd+6|把长蛇切成一段一段的木柴。
d|白色死神|c|m.atk+8 m.org+8|
e|莫洛托夫鸡尾酒|a|eq+300 m.def+5|
f|北欧志愿军|a|ask:SWE inf+4|
g|继续战争|d|join:DEU war:RUS core:RUS.维堡 core:RUS.彼得罗扎沃茨克|
h|大芬兰|g|core:RUS.摩尔曼斯克 core:EST ws+8|
i|寻求盟国|a|join:GBR eq+300|
j|中立与重建|f|nap:RUS civ+6 st+12|
k|诺基亚橡胶|j|civ+4 m.res+15|
l|曼纳海姆元帅|c|lead:卡尔·古斯塔夫·曼纳海姆 m.org+10 st+8|
m|北欧防务联盟|f|fac:北欧防务联盟 ask:NOR ask:DNK ask:SWE|`;
FOCUS[39].TUR = `
a|国父的遗产||st+10 pp+60|
b|武装中立|a|inf+8 m.def+8|
c|蒙特勒公约|b|fort+2 nav+2|
d|加入同盟国|b !e !f|join:GBR $+400 eq+300|
e|加入轴心国|b !d !f|join:DEU mob+4|
f|巴尔干协约|b !d !e|fac:巴尔干协约 ask:GRC ask:YUG ask:ROU|
g|重返巴格达|e/d|core:IRQ war:IRQ|
h|图兰联盟|e|core:AZE core:UZB war:RUS|
i|乡村学院|a|m.res+15 st+6|
j|国家经济五年计划|a|civ+7 m.ind+8|
k|铬矿贸易|j|$+600|
l|收回爱琴诸岛|d/e|core:GRC.伊拉克利翁 core:CYP nav+3|
m|新奥斯曼|g,l|name:奥斯曼帝国 ideo:N core:SYR core:EGY core:BGR m.atk+8|
n|多党民主|i|ideo:D st+10 m.pol+15|
o|卡亚航空厂|j|air+6 mil+4|`;
FOCUS[39].HUN = `
a|圣伊什特万王冠||pp+60 ws+6|
b|第二次维也纳裁决|a|ult:ROU core:ROU.克卢日-纳波卡 core:ROU.奥拉迪亚|
c|南方省份|b|war:YUG core:YUG.诺维萨德|
d|加入轴心|a|join:DEU eq+300|
e|顿河第二集团军|d|inf+10 war:RUS|
f|箭十字|d|ideo:F lead:萨拉希·费伦茨 ws+12 st-8|
g|霍尔蒂的退出|d|leave peace:RUS st+5|
h|迎回国王|a !f|ideo:N lead:奥托·冯·哈布斯堡 st+12 pp+80|
i|奥匈帝国重生|h|name:奥匈帝国 col:#c9b27c core:SVK core:CZE core:YUG core:DEU.维也纳 m.atk+8|
j|久尔计划|a|mil+5 civ+3|
k|图兰坦克|j|arm+5 tech:arm|
l|收回斯洛伐克|b|core:SVK war:SVK|`;
FOCUS[39].ROU = `
a|国王的平衡术||pp+70|
b|普洛耶什蒂石油|a|$+600 civ+4|
c|铁卫军|a !d|ideo:F lead:霍里亚·西马 ws+12 st-8|
d|安东内斯库|a !c|lead:扬·安东内斯库 m.org+10 st+4|
e|加入轴心|c/d|join:DEU|
f|收复比萨拉比亚|e|war:RUS core:MDA core:UKR.切尔诺夫策 inf+6|
g|德涅斯特河沿岸|f|core:UKR.敖德萨 m.atk+6|
h|求助英法|a|join:GBR fort+2|
i|米哈伊的八月|e|lead:米哈伊一世 ideo:D leave war:DEU st+8|
j|IAR 工厂|b|air+6 mil+4|
k|卡罗尔防线|a|fort+3 m.def+8|
l|大罗马尼亚|g/i|core:HUN core:BGR.瓦尔纳 ws+10|`;
FOCUS[39].YUG = `
a|保罗亲王的犹豫||pp+60 st-3|
b|三月政变|a !c|lead:彼得二世 ws+18 st-5|宁要战争，不要条约！
c|签署三国条约|a !b|join:DEU $+300 st-8|
d|马切克协定|a|st+12 mp+15|给克罗地亚一个巴诺维纳。
e|切特尼克|b|inf+6 m.def+8|
f|游击队|b|ideo:C lead:约瑟普·布罗兹·铁托 mp+50 m.def+12 inf+10|
g|兄弟情谊与团结|f|name:南斯拉夫联邦人民共和国 st+15 m.rec+15|
h|巴尔干联邦|g|core:BGR core:ALB ask:BGR|
i|的里雅斯特|g|core:ITA.的里雅斯特 war:ITA|
j|自治社会主义|g|civ+7 m.ind+10 leave|
k|塔拉河堡垒|a|fort+3 m.def+6|
l|波尔炼铜厂|a|mil+4 civ+3|`;
FOCUS[39].ESP = `
a|战后的废墟||civ+4 st+5|
b|昂代伊会晤|a|pp+60|“我宁愿拔三四颗牙，也不想再来一次。”
c|直布罗陀|b !d|join:DEU war:GBR core:GBR.直布罗陀 inf+6|
d|非交战国|b !c|st+8 $+400|
e|蓝色师团|c/d|inf+4 m.org+8 aid:DEU|
f|摩洛哥与奥兰|c|core:MAR core:DZA war:FRA|
g|伊比利亚公约|a|ask:PRT nap:GBR|
h|卡洛斯派|a|ideo:N lead:哈维尔·德波旁 st-5 ws+6|
i|君主复辟|d|ideo:N lead:胡安·德波旁 name:西班牙王国 st+10|
j|共和国未亡|d|ideo:D lead:胡安·内格林 st-10 ws+8|
k|国家工业协会|a|civ+6 mil+4|
l|日不落的回声|f|core:PRT nav+6 name:西班牙帝国 m.atk+6|`;
FOCUS[39].MAN = `
a|协和会||st+8 m.pol+8|
b|鞍山制铁所|a|mil+6 civ+3|
c|开拓移民|a|mp+20 st-4|
d|关东军的影子|a|inf+6 mob+3|
e|溥仪的密谋|a|pp+80 st-5|
f|摆脱日本|e|indep ws+12 inf+4|
g|大清复辟|f|name:大清帝国 ideo:N col:#e0b83f core:CHN core:MNG ws+10|
h|八旗新军|g|inf+10 m.org+12|
i|入关|h|war:CHN m.atk+12|`;
FOCUS[39].SIK = `
a|六大政策||st+6 pp+40|
b|亲苏|a !c|join:RUS tech:inf eq+300|
c|投向重庆|a !b|join:CHN ideo:N|
d|独山子油田|a|civ+3 $+250|
e|红八团|b|mob+4 arm+1|
f|吞并河西走廊|e|war:XSM core:XSM|
g|中亚之王|f|name:中亚人民共和国 core:TIB core:MNG m.atk+10|`;
