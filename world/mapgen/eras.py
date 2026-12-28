"""三个时代的省份归属：own=法理拥有者 ctl=实际控制者 core=核心。标签统一用现代 ISO3 + 少量历史标签"""
N = lambda q, *k: any(x in q['zh'] for x in k)
COL = {40:'CUB',41:'HTI',42:'DOM',2:'USA',3:'USA',4:'USA',6:'USA',20:'CAN',21:'GBR',70:'MEX',90:'GTM',91:'HND',92:'SLV',93:'NIC',94:'CRI',95:'PAN',100:'COL',101:'VEN',130:'ECU',135:'PER',140:'BRA',145:'BOL',150:'PRY',155:'CHL',160:'ARG',165:'URY',
 200:'GBR',205:'IRL',210:'NLD',211:'BEL',212:'LUX',220:'FRA',225:'CHE',230:'ESP',235:'PRT',255:'DEU',290:'POL',300:'AUH',305:'DEU',310:'HUN',325:'ITA',339:'ALB',340:'SRB',341:'MNE',345:'YUG',350:'GRC',355:'BGR',360:'ROU',365:'RUS',366:'EST',367:'LVA',368:'LTU',375:'FIN',380:'SWE',385:'NOR',390:'DNK',395:'DNK',
 450:'LBR',530:'ETH',560:'ZAF',565:'ZAF',630:'IRN',640:'TUR',645:'IRQ',651:'EGY',670:'SAU',678:'YEM',698:'OMN',700:'AFG',710:'CHN',711:'TIB',712:'MNG',713:'JPN',730:'JPN',740:'JPN',750:'IND',760:'BTN',790:'NPL',800:'THA',840:'PHL',850:'NLD',900:'AUS',911:'AUS',912:'AUS',920:'NZL',7020:'BUK',7030:'KHI',7351:'JPN',
 484:'FRA',490:'BEL',515:'BEL',402:'PRT',404:'PRT',540:'PRT',541:'PRT',860:'PRT',411:'ESP',602:'ESP',610:'ESP',115:'NLD',531:'ITA',620:'ITA',5200:'ITA'}
for c in (65,66,120,432,433,434,435,436,437,438,481,482,483,522,580,585,600,615,616,811,812,815,930,960,1201,652,660,461,471): COL[c] = 'FRA'
for c in (31,51,52,53,80,110,338,352,420,451,452,462,472,475,500,501,510,511,521,551,552,553,570,571,572,590,625,663,665,681,6812,694,696,775,780,781,821,822,823,824,827,835,940,950): COL[c] = 'GBR'
# 现代属地 → 主权国
SOV = dict(ABW='NLD',AIA='GBR',ALD='FIN',ASM='USA',ATF='FRA',BLM='FRA',BMU='GBR',CLP='FRA',COK='NZL',CSI='AUS',CUW='NLD',CYM='GBR',ESB='GBR',FLK='GBR',FRO='DNK',GGY='GBR',GIB='GBR',GRL='DNK',GUM='USA',HKG='CHN',HMD='AUS',IMN='GBR',IOA='AUS',IOT='GBR',JEY='GBR',MAC='CHN',MAF='FRA',MNP='USA',MSR='GBR',NCL='FRA',NFK='AUS',NIU='NZL',PCN='GBR',PGA='USA',PRI='USA',PYF='FRA',SGS='GBR',SHN='GBR',SPM='FRA',SXM='NLD',TCA='GBR',UMI='USA',USG='USA',VGB='GBR',VIR='USA',WLF='FRA',WSB='GBR',KAS='PAK')
MICRO = dict(AND='AND', LIE='LIE', MCO='MCO', SMR='SMR')
DEP = dict(SOV, HKG='GBR', MAC='PRT', ATG='GBR',BHS='GBR',BRB='GBR',DMA='GBR',GRD='GBR',KNA='GBR',LCA='GBR',VCT='GBR',TTO='GBR',JAM='GBR',MLT='GBR',MUS='GBR',SYC='GBR',MDV='GBR',KWT='GBR',BHR='GBR',QAT='GBR',ARE='GBR',SGP='GBR',BRN='GBR',MYS='GBR',FJI='GBR',TON='GBR',TUV='GBR',KIR='GBR',SLB='GBR',VUT='GBR',COM='FRA',CPV='PRT',STP='PRT',GNQ='ESP',WSM='NZL',NRU='AUS',FSM='JPN',MHL='JPN',PLW='JPN',MNP='JPN',CSI='AUS',CYP='GBR',CYN='GBR',ISL='DNK',NFK='AUS',ATF='FRA',TWN='JPN',YEM='GBR',USG='USA',KAS='IND',ALD='FIN')
CN = lambda q: q['a0'] == 'CHN'
has = lambda q, s: any(q['zh'].startswith(x) for x in s.split())
def prov_of(q): return q['reg'] if CN(q) else ''   # 中国省级代码
NAT = dict(SOV, SOL='SOM', KOS='SRB', CYN='CYP', SAH='SAH')
NAT['HKG']='CHN'; NAT['MAC']='CHN'

def core18(q, o):
    a = NAT.get(q['a0'], q['a0'])
    if q['h18'] == 255 and a in ('POL', 'RUS', 'DNK'):
        if a == 'POL': return 'POL' if (15.8 < q['lon'] < 19 and 51.3 < q['lat'] < 53.6) else 'DEU'
        return 'DEU' if a == 'RUS' else 'DNK'
    if a in ('HRV','SVN','BIH','KOS','MKD'): return 'SRB'
    if a == 'SVK': return 'CZE'
    if a in ('BLZ','HKG'): return a
    if a == 'MDA': return 'ROU'
    if q['a0'] == 'ROU' and q['h18'] == 300: return 'ROU'
    if a in ('KAZ','KGZ','UZB','TKM','TJK','BLR'): return {'KAZ':'KAZ','BLR':'BLR'}.get(a, 'UZB')
    if a == 'PRK': return 'KOR'
    if a == 'TWN': return 'CHN'
    if a == 'PAK' or a == 'BGD': return 'IND'
    if a == 'PSX': return 'ISR'
    if a == 'SDS': return 'SDN'
    if a == 'ERI': return 'ETH'
    if q['a0'] == 'RUS' and q['h18'] == 7351: return 'RUS'
    if a == 'CHN' and o == 'TIB': return 'TIB'
    return a
def era18(q):
    h, a, z = q['h18'], q['a0'], q['c18']; lo, la = q['lon'], q['lat']
    o = COL.get(h) if h else None
    if not o: o = MICRO.get(a) or DEP.get(a) or a
    if a == 'YEM': o = 'YEM' if h in (640, 678) or (lo < 45.6 and la > 14.6) else 'GBR'
    if a == 'MNG': o = 'MNG'
    if a == 'TWN': o = 'JPN'
    c = None
    if a == 'SAU':
        o = 'HEJ' if N(q, '塔布克', '麦地那', '麦加') else 'ASI' if N(q, '阿西尔', '奈季兰') else 'JSH' if N(q, '北部边疆', '焦夫', '哈伊勒') else 'NEJ'
    if a in ('OMN',): o = 'OMN'
    if a in ('KWT','QAT','ARE','BHR','HKG'): o = 'GBR'
    if a in ('JPN','KOR','PRK'): o = 'JPN'
    if a == 'NIC': o = 'NIC'
    if a in ('LTU','LVA','EST') and h != 255: o = {'LTU':'LTU'}.get(a, 'UBD')
    if a == 'POL' and h == 365: o = 'POL'
    if a == 'BLR': o, c = ('BLR', None) if z == 5 or lo < 30.5 else ('RUS', None)
    if a == 'LTU' and h == 368: o = 'LTU'
    if a == 'UKR' and h == 365: o = 'UKR'
    if a == 'MDA': o = 'ROU'                      # 比萨拉比亚并入罗马尼亚
    if a == 'UKR' and h == 365 and la < 46.7 and lo < 30.2: o = 'ROU'
    if a == 'FIN': o = 'FIN'
    if a == 'RUS':
        o = 'DEU' if h == 255 else 'JPN' if h == 7351 else 'RUS'
        if z == 5: o, c = 'RUS', 'DEU'
        if N(q, '克拉斯诺达尔', '斯塔夫罗波尔', '阿迪格') or (N(q, '罗斯托夫') ): o = 'WHT'
        if N(q, '达吉斯坦', '车臣', '印古什', '北奥塞梯', '卡巴尔达', '卡拉恰伊'): o = 'MNR'
    if a in ('GEO', 'ARM', 'AZE'): o = 'TCF'
    if a == 'TUR' and h == 365: o = 'TUR'
    if z == 8 and a in ('GEO', 'ARM'): o, c = 'TCF', 'TUR'
    if a in ('KAZ','KGZ','TJK','UZB','TKM') and h not in (7020, 7030): o = 'ALO' if a == 'KAZ' else 'RUS'
    if a == 'FRA' and z == 2 and h != 255: c = 'DEU'
    if a == 'BEL': o = 'BEL'; c = 'DEU' if not (lo < 2.95 and la > 50.7) else None
    if a == 'LUX': o, c = 'LUX', 'DEU'
    if a == 'ITA' and z == 3 and h == 325: c = 'AUH'
    if h == 340 or h == 341: o = COL[h]; c = 'BGR' if (a in ('MKD','KOS') or (lo > 21.6)) else 'AUH'
    if a == 'ALB': o = 'ALB'; c = 'AUH' if la > 40.6 else 'ITA'
    if a == 'GRC' and z == 4: c = 'BGR'
    if a == 'ROU' and h == 360 and lo < 27.2 and la < 45.75: c = 'DEU'
    if a == 'ROU' and h == 360 and la < 45.3: c = 'BGR' if lo > 27.7 else 'DEU'
    if a in ('ISR', 'PSX'): o = 'TUR'; c = 'GBR' if z == 6 or la < 32 else None
    if a == 'IRQ': o = 'TUR'; c = 'GBR' if z == 7 or la < 33.5 else None
    if a in ('SYR','LBN','JOR'): o = 'TUR'; c = 'HEJ' if a == 'JOR' and la < 30.5 else None
    if a in ('TGO',): o, c = 'DEU', 'FRA'
    if a == 'CMR': o, c = 'DEU', 'FRA'
    if h in (460, 470): o = 'DEU'; c = 'GBR' if a in ('GHA', 'NGA') else 'FRA'
    if h == 510 or a in ('RWA', 'BDI'): o = 'DEU'; c = 'BEL' if a in ('RWA', 'BDI') else 'GBR'
    if a == 'NAM': o, c = 'DEU', 'ZAF'
    if h == 912 or a == 'NRU': o, c = 'DEU', 'AUS'
    if a == 'WSM': o, c = 'DEU', 'NZL'
    if a in ('FSM','MHL','PLW','MNP'): o, c = 'DEU', 'JPN'
    if CN(q):
        p = prov_of(q); o = 'CHN'
        if h == 711 or p == '54': o = 'TIB'
        elif p in ('44','45','52','53','46','51','50') or has(q, '衡阳 郴州 永州 邵阳 怀化 湘西'): o = 'SZG'
        if has(q, '大连'): o = 'JPN'
        if has(q, '青岛'): c = 'JPN'
    k = core18(q, o)
    if o in ('WHT','ALO','MNR','TCF','BUK','KHI','SZG','UBD','HEJ','NEJ','JSH','ASI'):
        k = {'WHT':'RUS','ALO':'KAZ','MNR':'MNR','TCF':core18(q,o),'BUK':'BUK','KHI':'KHI','SZG':'CHN','UBD':k,'HEJ':'HEJ','NEJ':'NEJ','JSH':'JSH','ASI':'ASI'}[o]
    if o == 'TIB': k = 'TIB'
    if a == 'SAU': k = o
    return o, c or o, k
JP_CN = ('大连 芜湖 滁州 宿州 安庆 杭州 湖州 九江 武汉 孝感 黄冈 咸宁 安阳 新乡 商丘 信阳 广州 江门 揭阳 忻州 晋中 临汾 运城 长治')
def core39(q, o):
    a = NAT.get(q['a0'], q['a0'])
    if q['h39'] in (255, 305): return 'DEU' if a != 'CZE' or True else a
    if q['c39'] == 2: return 'DEU'
    if a in ('HRV','SVN','BIH','KOS','MKD','SRB','MNE'): return 'YUG' if q['h39'] == 345 else a
    if q['h39'] in (290, 310, 360, 350, 375, 366, 367, 368, 325) : return COL[q['h39']]
    if a in ('KAZ','KGZ','UZB','TKM','TJK','BLR','GEO','ARM','AZE'): return 'RUS' if a not in ('GEO','ARM','AZE') else a
    if a == 'RUS' and N(q, '图瓦'): return 'TAN'
    if a == 'UKR': return 'UKR'
    return {'PRK':'KOR','TWN':'CHN','PAK':'IND','BGD':'IND','PSX':'ISR','SDS':'SDN','ERI':'ERI','MDA':'ROU','DZA':'DZA'}.get(a, a)
def era39(q):
    h, a = q['h39'], q['a0']; lo, la = q['lon'], q['lat']; c = None
    o = COL.get(h) if h else None
    if not o: o = MICRO.get(a) or DEP.get(a) or a
    if a in ('LVA','EST','LTU') and h != 255: o = {366:'EST',367:'LVA',368:'LTU',290:'POL'}.get(h, a)
    if a == 'YEM': o = 'YEM' if h == 678 or (h in (0, 670) and lo < 45.6 and la > 14.6) else 'GBR'
    if a in ('KWT','QAT','ARE','BHR','HKG'): o = 'GBR'
    if a == 'SAU': o = 'SAU'
    if h == 315: o = 'SVK' if a == 'SVK' else 'HUN' if a == 'UKR' else 'CZE'
    if a in ('ETH',) or h == 530: o = 'ITA'
    if a == 'RUS' and N(q, '图瓦'): o = 'TAN'
    if a == 'TUR' and N(q, '哈塔伊'): o = 'TUR'
    if q['c39'] == 2: o = 'DZG'
    if CN(q):
        p = prov_of(q); o = 'CHN'
        if p in ('21','22','23') or has(q, '承德 赤峰 通辽 兴安 呼伦贝尔'): o = 'MAN'
        elif has(q, '张家口 大同 朔州 呼和浩特 包头 乌兰察布 锡林郭勒'): o = 'MEN'
        elif p == '54': o = 'TIB'
        elif p == '65': o = 'SIK'
        elif p in ('63','64') or has(q, '武威 张掖 酒泉 阿拉善'): o = 'XSM'
        elif p == '53': o = 'YUN'
        elif p == '45': o = 'GXC'
        elif has(q, '延安 榆林 庆阳'): o = 'PRC'
        elif has(q, '吕梁 鄂尔多斯 巴彦淖尔 晋城'): o = 'SHX'
        if has(q, '大连'): o = 'JPN'
        if o == 'CHN' and (p in ('11','12','13','37','31','46') or has(q, '苏州 常州 扬州 南通 徐州 淮安 '+JP_CN)): c = 'JPN'
        if has(q, '忻州 晋中 临汾 运城 长治'): o = 'SHX'
    k = core39(q, o)
    if CN(q): k = {'MAN':'MAN','TIB':'TIB','MEN':'CHN'}.get(o, 'CHN')
    if a == 'MNG': o = k = 'MNG'
    return o, c or o, k
def era25(q):
    a = q['a0']; o = SOV.get(a, a); c = None; lo, la = q['lon'], q['lat']; k = o
    if a == 'UKR' and q['c25'] == 2: c = 'RUS'
    if a == 'RUS' and N(q, '克里米亚', '塞瓦斯托波尔'): k = 'UKR'
    if a == 'YEM':
        if (lo < 44.9 and la > 13.6) or N(q, '扎马尔', '萨那', '荷台达', '哈杰'): c = 'HOU'
    if a == 'LBY' and (lo > 17.4 or (la < 28.6 and lo > 12)): c = 'LNA'
    if a == 'SDN' and (N(q, '达尔富尔') or (N(q, '北科尔多凡') and lo < 29)): c = 'RSF'
    if a == 'SYR' and (N(q, '哈塞克', '拉卡')): c = 'SDF'
    if a == 'MMR' and (N(q, '若开', '钦邦', '克耶', '克伦') or (N(q, '克钦') and la > 25.5) or (N(q, '掸邦') and la > 21.8)): c = 'EAO'
    if a == 'SAH': o, c, k = 'SAH', 'MAR', 'SAH'
    if a == 'PSX': o = k = 'PSX'
    if c in ('HOU', 'LNA', 'RSF', 'SDF', 'EAO'): o = c  # 割据政权视为实际拥有者，核心仍归原国
    return o, c or o, k
