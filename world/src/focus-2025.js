FOCUS[25].CHN = `
a|高质量发展||pp+80 civ+6|
b|新质生产力|a|m.res+12 m.ind+6|
c|芯片攻坚|b|tech:ele tech:ele m.res+8|
d|人工智能+|c|m.ind+10 m.org+8 m.res+10|
e|电动汽车出海|b|$+900 civ+10|
f|扩大内需|a|st+8 civ+8|
g|一带一路 2.0|a|m.pol+12 $+400 aid:PAK|
h|上合扩员|g|fac:上海合作组织 ask:RUS ask:PAK ask:KAZ ask:IRN|
i|金砖支付体系|h|$+800 m.ind+8 fr.USA.st-4|
j|全球安全倡议|g|peace:X pp+120 st+4|
k|军队现代化|a|m.org+10 tech:inf mob+4|
l|战区联合作战|k|m.atk+8 m.def+6 air+6|
m|福建舰入列|k|nav+8 tech:nav air+4|电磁弹射，首次放飞。
n|蓝水海军|m|nav+12 m.navp+15|
o|六代机亮相|l|air+10 tech:air tech:air|
p|高超音速打击|l|tech:sec m.atk+8 m.airp+10|
q|和平统一|f !r|pp+100 st+8 pup:TWN|以协商换取和平。
r|武力统一|n !q|war:TWN core:TWN ws+10|
s|西部陆海通道|f|civ+8 m.build+12|
t|戈壁发射井|p|nuk+12|
u|民兵与国防动员|k|m.rec+15 mp+120|
v|周边外交|g|nap:VNM nap:IND ask:KHM ask:LAO|
w|高原边防|k|fort+3 m.def+8 mob+2|
x|载人登月|d|m.res+15 st+10 ws+5|
y|民族复兴|x,s|m.pol+20 m.ind+12 st+10|
z|人类命运共同体|y,j|name:东方联合体 m.pol+20 ask:PRK ask:MNG|`;
FOCUS[25].USA = `
a|新一届政府||pp+90|
b|关税墙|a !c|$+700 civ+8 fr.CHN.st-4 fr.CAN.st-3|
c|重振跨大西洋|a !b|st+5 m.pol+10 aid:UKR|
d|制造业回流|b|civ+12 mil+4|
e|政府效率部|b|$+900 st-6 m.build+8|
f|格陵兰议题|b|core:DNK.努克 pp+40|
g|第五十一州|f|core:CAN st-5|
h|巴拿马运河|b|core:PAN pup:PAN|
i|北约 5%|a|m.prod+10 mil+6|
j|撤出北约|b|leave civ+8 m.pol+10|
k|印太战略|a|nav+8 ask:JPN ask:AUS ask:PHL|
l|奥库斯|k|ask:AUS nav+6 tech:nav|
m|台海威慑|k|guar:TWN aid:TWN m.navp+8|
n|第一岛链|l,m|fort+2 m.navp+15 ask:KOR|
o|芯片法案|a|m.res+15 tech:ele|
p|星际之门|o|m.res+15 civ+8 tech:ele|
q|下一代空中优势|i|air+14 tech:air|
r|金穹|q|m.def+12 m.airp+10|
s|哨兵洲际导弹|i|nuk+15|
t|中东新秩序|a|ask:SAU ask:ISR pp+60|
u|极限施压|t|war:IRN air+6|
v|乌克兰和平方案|a|peace:X pp+80 st+3|
w|两党和解|c|st+15 m.pol+15|
x|第二次内战|e|st-30 reb:USA ideo:F ws+20|电影里的事真的发生了。
y|进步浪潮|c|ideo:C lead:进步联盟 st-8 civ+10 name:美利坚民主社会主义合众国|
z|再次伟大|d,q|m.ind+12 ws+12 st+8|`;
FOCUS[25].RUS = `
a|特别军事行动第三年||ws+6 inf+8 mp+20|
b|战时经济|a|mil+8 m.prod+12|
c|天竺葵无人机厂|b|tech:sec m.airp+10 eq+600|
d|滑翔炸弹|c|air+6 m.atk+8|
e|部分动员|a|mp+80 st-5 inf+10|
f|契约兵|a|$-200 mp+50 inf+6|
g|四地区入宪|a|core:UKR.马里乌波尔 core:UKR.梅利托波尔 core:UKR.顿涅茨克 core:UKR.卢甘斯克 st+3|
h|夏季攻势|d,f|m.atk+10 mob+5|
i|新俄罗斯|h|core:UKR.敖德萨 core:UKR.尼古拉耶夫 core:UKR.哈尔科夫 m.atk+5|
j|冻结冲突|g|peace:UKR st+8 civ+5|
k|向东转|a|$+600 civ+6 ask:PRK|
l|俄朝条约|k|ask:PRK inf+6 eq+400|
m|西伯利亚力量二号|k|$+700 m.ind+6|
n|联盟国家|a|annex:BLR st+4|
o|集安组织重整|n|m.pol+10 ask:KAZ ask:ARM|
p|苏瓦乌基走廊|i|war:LTU war:POL core:LTU ws+8|
q|榛树中程导弹|b|tech:sec m.airp+8|
r|波塞冬与海燕|q|nuk+15|
s|北方舰队|a|nav+8 m.navp+10|
t|欧亚联盟|o|name:欧亚联盟 core:KAZ core:UZB core:GEO m.rec+10|
u|权力交接|j|ideo:D lead:过渡委员会 st-12 pp+150 leave|
v|红场上的镰刀锤子|e|ideo:C lead:根纳季·久加诺夫 name:苏维埃社会主义共和国联盟 col:#a8322c core:UKR core:BLR core:KAZ st-5|
w|冬宫政变|e|ideo:F st-15 ws+15 m.atk+8|
x|重返大国|m,s|m.ind+10 st+8 m.pol+10|`;
FOCUS[25].UKR = `
a|坚韧||ws+15 m.def+8|
b|无人系统部队|a|tech:sec m.def+10 m.atk+5|世界第一个独立的无人机军种。
c|FPV 的海洋|b|m.def+8 eq+800|
d|蛛网行动|c|m.airp+15 fr.RUS.st-6|卡车顶棚同时打开。
e|海上无人艇|b|nav+5 m.navp+20|
f|库尔斯克突袭|a|mob+4 m.atk+8 core:RUS.库尔斯克|
g|动员法修订|a|mp+60 inf+10 st-5|
h|西方援助|a|eq+900 $+700|
i|F-16 联队|h|air+7 tech:air|
j|豹式与布拉德利|h|arm+4 mob+5 tech:arm|
k|欧洲共同生产|h|mil+8 m.prod+10|
l|要塞带|g|fort+4 m.def+12|
m|收复国土|j,g|core:UKR m.atk+12 ws+5|
n|克里米亚大桥|e,m|core:RUS.塞瓦斯托波尔 m.atk+5|
o|停火谈判|a|peace:RUS st+6 ws-8|
p|加入欧盟|h|civ+8 st+10|
q|加入北约|p|join:USA|
r|战后重建|o/m|civ+12 m.build+15|
s|火烈鸟导弹|k|tech:sec m.airp+10|
t|欧洲的盾牌|q,r|m.org+12 mil+6 pp+100|`;
FOCUS[25].IND = `
a|2047 发达印度||civ+8 pp+60|
b|印度制造|a|civ+10 mil+4|
c|数字公共设施|b|m.res+12 tech:ele|
d|月船计划|c|m.res+10 st+5|
e|战略自主|a !f|m.pol+15 st+5|
f|四方安全对话|a !e|ask:JPN ask:AUS nav+4|
g|朱砂行动|a|war:PAK air+5 m.atk+6|
h|完整的克什米尔|g|core:PAK.吉尔吉特 m.atk+5|
i|统一的印度|h|core:PAK core:BGD ws+10 name:婆罗多|
j|实际控制线|a|fort+2 m.def+8 mob+3|
k|与北京缓和|e|nap:CHN $+500|
l|藏南方向|j|war:CHN core:CHN.拉萨|
m|光辉战机|b|air+8 tech:air|
n|阿里汉特号|m|nuk+6 nav+4|
o|印度洋主人|n|nav+10 ask:LKA ask:MDV|
p|联合家庭|a|st+10 mp+80|
q|全球南方领袖|e|fac:全球南方 ask:BRA ask:ZAF ask:IDN|
r|印度教国家|i|ideo:F ws+12 st-6|
s|红色走廊|a|ideo:C st-12 mp+60|`;
FOCUS[25].JPN = `
a|防卫费倍增||mil+6 $+200|
b|修宪|a|ws+15 st-3 m.rec+15|
c|反击能力|a|tech:sec m.airp+8|
d|出云级改造|b|nav+6 air+5 tech:nav|
e|西南诸岛防卫|a|fort+3 m.def+8|
f|日美一体化|a !g|join:USA m.org+8|
g|自主防卫|b !f|m.atk+8 mil+5|
h|北方四岛|g|core:RUS.南萨哈林斯克 pp+40|
i|日英意战机|c|air+8 tech:air|
j|拉皮德斯|a|tech:ele tech:ele m.res+10|
k|地方创生|a|st+10 civ+5|
l|少子化对策|k|mp+40 st+6|
m|自由开放的印太|f|ask:PHL ask:AUS ask:IND pp+60|
n|日韩和解|f|ask:KOR st+4|
o|核共享|g|nuk+4 st-6|
p|令和维新|o|ideo:F name:日本帝国 ws+15 core:KOR core:TWN st-8|
q|八八舰队再临|d|nav+12 m.navp+12|
r|福利国家|k|ideo:C lead:田村智子 st+5 civ+6|`;
FOCUS[25].DEU = `
a|时代转折||mil+5 pp+50|
b|债务刹车松绑|a|$+900 civ+6|
c|红绿灯之后|a|lead:弗里德里希·默茨 st+6 m.pol+8|
d|立陶宛旅|a|guar:LTU arm+3|
e|义务兵役回归|c|mp+50 inf+8|
f|欧洲天空之盾|b|m.def+10 m.airp+10|
g|莱茵金属昼夜班|b|mil+10 m.prod+10 arm+5|
h|豹 2A8|g|arm+6 tech:arm|
i|能源转型|a|civ+6 m.ind+6|
j|重启核电|i|civ+8 st+3|
k|法德轴心|c|ask:FRA pp+60|
l|欧洲军|k,e|fac:欧洲联盟 ask:FRA ask:POL ask:ITA ask:ESP ask:NLD m.org+12|
m|欧洲联邦|l|name:欧洲联邦 col:#3d6fc4 annex:AUT annex:LUX annex:BEL annex:NLD m.pol+20|
n|选择党执政|c|ideo:F lead:爱丽丝·魏德尔 st-8 ws+8 leave|
o|收回东方|n|core:POL.什切青 core:POL.弗罗茨瓦夫 core:RUS.加里宁格勒|
p|左翼联盟|c|ideo:C st+4 civ+6|
q|核保护伞|l|nuk+4|
r|出口冠军|i|$+700 m.ind+10|`;
FOCUS[25].FRA = `
a|战略自主||pp+70 mil+4|
b|核威慑欧洲化|a|nuk+8 guar:DEU guar:POL|
c|志愿者联盟|a|aid:UKR inf+4 mob+2|
d|未来空战系统|a|air+8 tech:air|
e|戴高乐号的继任者|d|nav+8 tech:nav|
f|重返萨赫勒|a|core:MLI core:NER war:MLI mob+4|
g|法语非洲|f|ask:CIV ask:SEN $+300|
h|国会僵局|a|st-5 pp+40|
i|第六共和国|h !j|ideo:C lead:让-吕克·梅朗雄 st+6 m.pol+15 leave|
j|国民联盟上台|h !i|ideo:F lead:若尔当·巴尔代拉 ws+10 st-4|
k|欧洲领袖|b|fac:欧洲联盟 ask:DEU ask:ITA ask:ESP ask:BEL|
l|退出北约军事一体化|j/i|leave m.pol+10|
m|核电复兴|a|civ+9 m.ind+8|
n|阵风出口|d|$+700 mil+4|
o|海外领地|e|nav+4 fort+1 m.navp+8|
p|拿破仑的地图|j,l|name:法兰西帝国 core:BEL core:LUX core:DEU.萨尔布吕肯 core:CHE m.atk+10|`;
FOCUS[25].GBR = `
a|战略防务评估||mil+4 pp+50|
b|重置对欧关系|a !c|st+6 civ+6 ask:FRA|
c|全球英国|a !b|nav+4 $+400 ask:AUS|
d|航母打击群|a|nav+8 m.navp+10|
e|暴风战机|a|air+8 tech:air|
f|无畏级核潜艇|d|nuk+8 nav+4|
g|重返苏伊士以东|c,d|nav+6 fort+1 ask:SGP ask:MYS|
h|CANZUK|c|fac:英联邦同盟 ask:CAN ask:AUS ask:NZL|
i|第二帝国|h|name:不列颠联邦帝国 core:IND core:IRL m.pol+15 ideo:N|
j|支援乌克兰一百年|a|aid:UKR pp+40|
k|苏格兰问题|a|st-6 pp+80|
l|联合王国更坚固|k|st+12 civ+4|
m|改革党浪潮|c|ideo:F lead:奈杰尔·法拉奇 ws+8 st-5|
n|重返欧盟|b|civ+9 st+6 m.ind+6|
o|人工智能安全中心|a|tech:ele m.res+12|
p|福克兰驻军|d|fort+2 m.navp+5|`;
FOCUS[25].TUR = `
a|土耳其世纪||pp+70 ws+6|
b|旗手无人机|a|tech:sec m.atk+8 $+300|
c|可汗战机|b|air+8 tech:air|
d|蓝色家园|a|nav+6 m.navp+10 core:CYP|
e|统一塞浦路斯|d|war:CYP annex:CYN|
f|爱琴海争端|d|war:GRC core:GRC.伊拉克利翁|
g|和平之泉|a|war:SDF core:SDF mob+3|
h|扶持大马士革|g|ask:SYR aid:SYR|
i|突厥国家组织|a|fac:突厥国家组织 ask:AZE ask:KAZ ask:UZB ask:KGZ ask:TKM|
j|赞格祖尔走廊|i|war:ARM core:ARM|
k|伊斯坦布尔运河|a|civ+8 $+400|
l|斡旋者|a !m|peace:X pp+100 st+5|
m|离开北约|a !l|leave m.pol+15|
n|新奥斯曼主义|h,m|name:奥斯曼帝国 core:SYR core:IRQ core:LBY m.atk+10 ideo:N|
o|世俗派胜利|l|ideo:D lead:埃克雷姆·伊马姆奥卢 st+12 civ+6|
p|图兰|j|core:AZE core:TKM core:UZB m.rec+12 name:图兰联邦|`;
FOCUS[25].IRN = `
a|抵抗经济||mil+4 st+3|
b|抵抗轴心|a|ask:HOU aid:HOU ws+8|
c|见证者工厂|a|tech:sec eq+700|
d|真实承诺|c|war:ISR m.airp+12|
e|霍尔木兹海峡|a|nav+5 m.navp+15 fr.USA.st-3|
f|离心机大厅|a !g|tech:nuk tech:nuk ws+5|
g|重返核协议|a !f|$+900 civ+8 st+6|
h|第一枚弹头|f|nuk+4 ws+10|
i|东方盟友|b|ask:RUS ask:CHN eq+400|
j|什叶新月|b|core:IRQ core:LBN core:BHR|
k|革命卫队|a|inf+10 m.org+8 m.def+6|
l|妇女·生命·自由|g|ideo:D lead:过渡议会 st-10 pp+120|
m|巴列维归来|l|ideo:N name:伊朗帝国 lead:礼萨·巴列维 col:#8f7fb8 st+8 ask:USA|
n|波斯湾霸主|e,h|war:ARE core:ARE core:KWT core:QAT m.atk+8|
o|居鲁士的疆域|n/m|name:波斯帝国 core:AFG core:AZE core:TKM m.atk+8|`;
FOCUS[25].ISR = `
a|铁剑||ws+8 inf+5|
b|铁穹与铁束|a|m.def+12 m.airp+6 tech:sec|
c|人质协议|a !d|peace:PSX st+12 pp+60|
d|全面占领加沙|a !c|core:PSX m.atk+8 st-6|
e|北方之箭|a|war:LBN m.airp+8|
f|戈兰缓冲区|a|core:SYR.大马士革 fort+1|
g|狮子的力量|b|war:IRN air+8 m.airp+12|
h|亚伯拉罕协议|c|ask:ARE ask:SAU ask:BHR $+600 pp+60|
i|两国方案|h|free:PSX st+8 m.pol+15|
j|硅溪|a|m.res+18 tech:ele civ+5|
k|狄莫纳|g|nuk+8|
l|F-35I|b|air+8 tech:air|
m|大以色列|d,f|core:JOR core:LBN core:EGY.阿里什 ws+10 ideo:F|
n|预备役改革|a|mp+20 m.rec+15|
o|中东走廊|h|civ+8 m.ind+10 ask:IND|`;
FOCUS[25].KOR = `
a|戒严风波之后||st-4 pp+80|
b|提前大选|a|lead:李在明 st+10 m.pol+8|
c|阳光政策 3.0|b !d|nap:PRK pp+60 st+5|
d|三轴体系|b !c|m.atk+8 m.airp+10 tech:sec|
e|统一大博|c|$+500 civ+5|
f|和平统一|e|annex:PRK st+8 mp+40|
g|北进统一|d|war:PRK core:PRK ws+10|
h|K 防务出口|a|mil+9 $+600|
i|K2 黑豹|h|arm+6 tech:arm|
j|KF-21|h|air+8 tech:air|
k|自主核武装|d|nuk+4 st-4|
l|半导体霸权|a|tech:ele m.res+15 civ+6|
m|美日韩合作|b|join:USA ask:JPN|
n|高丽共和国|f/g|name:高丽共和国 m.ind+10 st+10 core:CHN.延边|
o|低生育率国家战略|b|mp+30 st+6|`;
FOCUS[25].PRK = `
a|先军||inf+10 ws+10|
b|地方发展 20×10|a|civ+5 st+6|
c|火星炮|a|nuk+6 tech:sec|
d|核潜艇|c|nav+5 nuk+5|
e|派兵换技术|a|join:RUS tech:arm tech:air $+400|
f|万景峰外贸|b|$+400 civ+4|
g|敌对的两个国家|a|fort+3 m.def+10|
h|南方解放|c|war:KOR core:KOR m.atk+10|
i|改革开放|f|civ+10 st+5 m.ind+12 ideo:N|
j|侦察卫星|c|tech:ele m.org+6|
k|主体的荣光|h|name:朝鲜联邦 st+12 core:CHN.延边 m.org+10|
l|第四代|b|lead:金主爱 st+8 m.pol+12|
m|暴风军团|g|mob+6 m.atk+8|
n|海岸炮兵|g|tech:art m.def+6|`;
FOCUS[25].PAK = `
a|IMF 贷款||$+600 st-2|
b|铜墙铁壁|a|war:IND m.def+10 air+5|
c|中巴经济走廊|a|civ+7 ask:CHN|
d|歼-10CE 大队|c|air+8 tech:air|
e|战术核武器|b|nuk+6|
f|完整的克什米尔|b|core:IND.斯利那加 core:IND.拉达克 m.atk+8|
g|军方主导|a !h|lead:阿西姆·穆尼尔 m.org+10 st+4|
h|伊姆兰·汗出狱|a !g|lead:伊姆兰·汗 st+8 pp+100 ideo:D|
i|开伯尔行动|a|war:AFG inf+5 m.atk+4|
j|沙特共同防御|a|ask:SAU $+500|
k|伊斯兰世界核盾|e,j|fac:伊斯兰合作防务 ask:TUR ask:SAU ask:EGY m.pol+12|
l|莫卧儿的疆界|f|name:莫卧儿斯坦 core:IND core:BGD m.atk+8|`;
FOCUS[25].TWN = `
a|全社会防卫韧性||m.def+10 fort+2|
b|义务役一年|a|mp+30 inf+6|
c|海鲲号|a|nav+5 m.navp+12|
d|不对称战力|b|tech:sec m.def+12 eq+500|
e|护国神山|a|tech:ele tech:ele $+700 civ+6|
f|海外设厂|e|ask:USA $+400 st-3|
g|维持现状|a !h !i|st+10 pp+80 nap:CHN|
h|两岸对话|a !g !i|nap:CHN civ+8 st+5 pp+60|
i|国际空间|a !g !h|pp+100 ask:JPN ws+8|
j|和平协议|h|join:CHN st+8 civ+8|
k|重写剧本：反攻|d|core:CHN war:CHN ws+15 ideo:N|桌上的一份旧作战计划《国光》。
l|民间无人机产业|d|mil+6 tech:sec|
m|勇鹰与 F-16V|b|air+7 tech:air|`;
FOCUS[25].POL = `
a|东方之盾||fort+3 m.def+10|
b|K2PL 与 HIMARS|a|arm+7 tech:art|
c|五十万军队|a|mp+50 inf+10|
d|三海倡议|a|civ+6 fac:三海联盟 ask:ROU ask:LTU ask:LVA ask:EST ask:CZE|
e|支援基辅|a|aid:UKR ask:UKR|
f|图斯克路线|a !g|st+6 m.pol+10 civ+4|
g|法律与公正|a !f|ideo:F lead:雅罗斯瓦夫·卡钦斯基 ws+10|
h|向德国索赔|g|$+700 fr.DEU.st-4|
i|核电站|f|civ+7 m.ind+6|
j|核共享|c|nuk+3|
k|解放明斯克|e|war:BLR core:BLR m.atk+6|
l|利沃夫的记忆|g|core:UKR.利沃夫 ws+5|
m|翼骑兵归来|k|name:波兰立陶宛联邦 core:LTU core:UKR m.spd+10|
n|波罗的海舰队|a|nav+4 core:RUS.加里宁格勒|`;
FOCUS[25].SAU = `
a|2030 愿景||civ+10 $+500|
b|新未来城|a|civ+8 $-200 m.build+15|
c|公共投资基金|a|$+900 m.ind+6|
d|与德黑兰和解|a !e|nap:IRN st+5 pp+50|
e|逊尼派联盟|a !d|fac:阿拉伯联军 ask:EGY ask:ARE ask:JOR ask:BHR ask:KWT|
f|果断风暴 2.0|e|war:HOU air+6 m.airp+8|
g|核民用协议|c|tech:nuk ask:USA|
h|军工本土化|a|mil+8 tech:arm|
i|阿拉伯半岛统一|f|core:YEM core:OMN core:QAT core:ARE core:KWT m.atk+8 name:阿拉伯王国|
j|世俗化改革|a|st+8 m.pol+10 m.res+8|
k|重返哈里发|i|name:阿拉伯哈里发国 core:IRQ core:SYR core:EGY core:JOR m.rec+15|`;
FOCUS[25].BRA = `
a|雨林与石油||civ+8 pp+50|
b|金砖主席国|a|fac:金砖国家 ask:IND ask:ZAF ask:CHN|
c|南方共同市场|a|$+500 ask:ARG ask:URY ask:PRY|
d|右翼回潮|a !e|ideo:F st-6 ws+10|
e|零饥饿|a !d|st+12 mp+40|
f|埃塞奎博调停|c|guar:GUY pp+40|
g|巴航工业|a|air+6 mil+4 tech:air|
h|核潜艇计划|g|nav+6 tech:nav|
i|南美洲国家联盟|c|name:南美联邦 core:ARG core:URY core:PRY core:BOL m.pol+15|
j|玻利瓦尔的另一半|i|core:PER core:COL core:VEN core:CHL m.atk+8|`;
FOCUS[25].EGY = `
a|新行政首都||civ+7 $-100|
b|苏伊士运河收入|a|$+700|
c|复兴大坝|a|war:ETH air+4 ws+6|
d|西奈驻军|a|fort+2 m.def+6 arm+3|
e|阿拉伯和平部队|a|fac:阿拉伯联盟 ask:SAU ask:JOR ask:SDN|
f|支援苏丹|a|aid:SDN ask:SDN|
g|昔兰尼加|a|core:LNA ask:LNA|
h|阵风与西北风|d|air+6 nav+4|
i|阿拉伯联合共和国|e|name:阿拉伯联合共和国 core:SYR core:LBY core:SDN m.pol+12 m.atk+6|
j|法老的脚步|c|core:SDN m.rec+12 st+5|`;
FOCUS[25].VNM = `
a|革新开放四十年||civ+8 st+5|
b|竹式外交|a|pp+100 m.pol+10|
c|南海岛礁|a|nav+4 fort+1 m.navp+8|
d|越南制造|a|civ+8 $+400|
e|人民战争|a|m.def+15 mp+50|
f|印支联邦|e|core:LAO core:KHM ask:LAO m.atk+6 name:印度支那联邦|
g|东盟之声|b|fac:东盟 ask:IDN ask:MYS ask:PHL ask:THA|
h|基洛级支队|c|nav+5 tech:nav|`;
