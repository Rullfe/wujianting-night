/* 《五间厅之夜》· 3D 史料纪事
 * 一九三六年十二月十二日，临潼华清池 → 骊山西绣岭 → 西安新城大楼
 * 全部叙述取自公开史料与亲历者回忆，异文并存处逐条标注。
 * 3D 交互：摇杆行走八处现场，辨析史料出处；史实不可更改。
 * 原生 JS + 本地 Three.js；Cloudflare Pages 静态托管 + Functions(/api/*)
 */

const SOURCES = [
  { id: 'S1', name: '《1936年12月12日 华清池里改变历史的枪声》', org: '人民网', year: '2016', url: 'https://m.people.cn/n4/2016/1212/c2771-8068873.html' },
  { id: 'S2', name: '《史海：张学良警卫营长忆西安事变捉蒋过程》', org: '中国新闻网', year: '2008', url: 'https://www.chinanews.com.cn/cul/news/2008/01-13/1132421.shtml' },
  { id: 'S3', name: '《揭秘西安事变前张学良等"捉蒋"方案形成始末》', org: '中国新闻网', year: '2014', url: 'https://www.chinanews.com.cn/mil/2014/01-23/5771391_3.shtml' },
  { id: 'S4', name: '《白凤翔：从"西安事变"捉蒋到抗日殉国》', org: '中国军网', year: '', url: 'https://www.81.cn/yl_208589/16376427.html' },
  { id: 'S5', name: '《西安半月记》', org: '蒋中正（日记）', year: '1937', url: 'https://news.sina.com.cn/c/2006-12-06/144511716692.shtml' },
  { id: 'S6', name: '《文化纵横｜华清宫五间厅的前世今生》', org: '西安市地方志办公室', year: '', url: 'https://xadfz.xa.gov.cn/xadq/yxxa/2132314173748580353.html' },
  { id: 'S7', name: '《西安事变旧址五间厅》', org: '陕西互联网+革命文物教育平台', year: '', url: 'http://www.sxgmww.com/show-3-287-1.html' },
  { id: 'S8', name: '《卧虎石》', org: '百度百科', year: '', url: 'https://baike.baidu.com/item/%E5%8D%A7%E8%99%8E%E7%9F%B3/11004564' },
  { id: 'S9', name: '《为什么有西安事变？张学良："实在是逼上梁山啊！"》', org: '澎湃新闻', year: '', url: 'https://www.thepaper.cn/newsDetail_forward_1914033' },
  { id: 'S10', name: '《文汇记忆》', org: '文汇网', year: '2018', url: 'https://wenhui.whb.cn/zhuzhan/xinwen/20181212/228807.html' },
  { id: 'S11', name: '《人物面对面：华清池抓蒋促抗日》', org: '金羊网·羊城晚报 / 新浪', year: '2005', url: 'https://news.sina.com.cn/o/2005-08-17/15516715988s.shtml' },
  { id: 'S12', name: '《张学良警卫忆捉蒋细节》', org: '现代快报', year: '2009', url: 'http://odz.xdkb.net//old/html/2009-07/04/content_71065343.htm' },
  { id: 'S13', name: '《我的祖父抗战骁将白凤翔》', org: '中国青年网', year: '2016', url: 'https://news.youth.cn/gn/201612/t20161206_8919745_1.htm' },
  { id: 'S14', name: '《历史丰碑·事变回顾》', org: '腾讯新闻', year: '2026', url: 'https://news.qq.com/rain/a/20261212A03TGV00' },
  { id: 'S15', name: '《风雨千秋——我的抗战、我的人生》(十) 亲历西安事变③', org: '天津台联·天津黄埔（吕瑞周回忆录）', year: '', url: 'https://mp.weixin.qq.com/s?__biz=Mzg3OTU1NDkzNA==&mid=2247492716&idx=8&sn=f709949f8a40c7cce76957d25fc4e4f4' },
  { id: 'S16', name: '《回溯历史｜抗日十四年：西安事变(二)：骊山枪声骤响》', org: '江城党史（中共吉林市委党史研究室）', year: '2025', url: 'https://mp.weixin.qq.com/s?__biz=MzI3Mzc1NzQ1Ng==&mid=2247505603&idx=3&sn=0e17cf4615f72d30c56a6ee571ffa7fc' }
];
const srcById = (ids) => ids.map((i) => SOURCES.find((s) => s.id === i)).filter(Boolean);

/* ---------------- 档案 ---------------- */

const PEOPLE = [
  ['蒋介石', '国民政府军事委员会委员长；12月4日再抵西安，仍下榻华清池五间厅', 'S7'],
  ['蒋孝镇', '蒋介石贴身侍卫、侄儿；背蒋上山，被俘后不肯说出方位，却朝山上斜乜一眼', 'S2'],
  ['随员 / 侍卫官', '部分记述称枪响后由随员搀扶从卧室后窗跳出；孙铭九回忆则明确为蒋孝镇背负上山、避于山洞', 'S1'],
  ['钱大钧', '侍从室第一处主任；华清池激战中胸部中弹重伤', 'S7'],
  ['蒋孝先', '宪兵团团长、蒋介石之侄；混战中被击毙', 'S4'],
  ['毛裕礼', '侍卫队长；院内战斗中被击毙', 'S11'],
  ['张学良', '西北"剿匪"副总司令、东北军领袖；11日夜下达兵谏命令', 'S14'],
  ['杨虎城', '西安绥靖公署主任、十七路军；同夜负责西安城内行动', 'S4'],
  ['白凤翔', '骑兵第6师师长，临潼捉蒋行动总指挥', 'S4'],
  ['刘桂五', '骑兵第6师团长，参与搜山', 'S4'],
  ['孙铭九', '张学良卫队第二营营长，突击队指挥；进五间厅、搜山、背蒋下山', 'S2'],
  ['王玉瓒', '卫队第一营营长，驻华清池，里应外合', 'S13'],
  ['刘多荃', '第105师师长，兵谏总指挥；下令搜山，后赴骊山迎蒋下山', 'S13'],
  ['陈思孝', '卫队二营八连班长；在半山腰先发现蒋介石藏身处', 'S2'],
  ['王协一', '连长；与孙铭九匍匐摸进五间厅', 'S12'],
  ['唐君尧 / 谭海', '押送蒋介石入城时同车人员（唐君尧在右、谭海在前座）', 'S2']
];

const PLACES = [
  ['华清池行辕', '临潼，骊山北麓；1936年10月22日设为行辕', 'S7'],
  ['五间厅', '一排五间坐南面北砖木平房，始建于清光绪二十六年（1900），又名桐阴轩；三号房为蒋居室', 'S6'],
  ['东侧后门', '五间厅靠东的后门，门锁着、仓促中找不到钥匙；另有记述称是单扇小门', 'S3'],
  ['后山墙 / 贵妃池围墙', '墙内高外低，墙外为警卫方便挖有深沟', 'S3'],
  ['骊山西北麓', '东北军沿此方向上山拉网搜查；西绣岭第三峰（玉蕊峰）山腰', 'S8'],
  ['虎斑石（卧虎石）', '形似蹲卧老虎的巨型岩石，金黄色菌锈成虎斑纹；又称笏板石。34.361033, 109.215888', 'S8'],
  ['兵谏亭', '虎斑石旁。初名正气亭，1946年改蒙难亭，1949年后改捉蒋亭，1986年12月定名兵谏亭。34.36077, 109.21593', 'S8'],
  ['绥靖公署新城大楼', '西安城内；蒋介石被扣押在大楼内东厢房', 'S2']
];

const OBJECTS = [
  ['古铜色绸袍 / 白色睡裤', '被发现时的衣着：光着头、光着脚，颤巍巍立在朔风之中', 'S2'],
  ['军帽、皮包、假牙', '留在五间厅卧房。人民网作假牙落在床头桌上；亲历者回忆作假牙泡在杯子里（S15）', 'S1'],
  ['上将军服、公文包、军帽', '留在五间厅卧房，未及穿戴；另有记述称衣架上挂着大衣', 'S9'],
  ['一只鞋', '翻墙跌沟时跑丢；后山墙下发现一只鞋，成为搜山的直接线索', 'S3'],
  ['白凤翔的狐皮大衣', '找到蒋介石后脱下披在其身上', 'S4'],
  ['敞篷轿车 1577', '送蒋入城的车，车牌号1577；由多辆载东北军士兵的大卡车护送', 'S2']
];

const TIMELINE = [
  { t: '12.11 22:00', label: '张学良召集王以哲、刘多荃、孙铭九等，下达兵谏部署；杨虎城同时在西安城内部署', ids: ['S16'] },
  { t: '12.12 02:00', label: '白凤翔召集刘桂五、孙铭九在金家巷会合，赴灞桥东王协一连队集结', ids: ['S13'] },
  { t: '约 04:00', label: '白凤翔、孙铭九率部抵华清池（另有记述作凌晨5时抵达）', ids: ['S13'] },
  { t: '05:00', label: '华清池大门方向枪声骤起，偷袭转为强攻', ids: ['S16', 'S14'] },
  { t: '其后不久', label: '蒋介石由后窗出，东侧后门上锁，翻后墙跌入墙外深沟，脊骨跌伤、脚破、失鞋', ids: ['S3'] },
  { t: '晨曦初露', label: '东北军进五间厅：被褥尚温、衣帽假牙俱在；下令封锁全院并搜山', ids: ['S1'] },
  { t: '约 08:00', label: '半山腰虎斑石岩隙发现蒋介石；天色微明', ids: ['S16', 'S2'] },
  { t: '约 09:00', label: '押送到西安，扣于绥靖公署新城大楼东厢房；张学良曾令9时前必须找到', ids: ['S1', 'S4'] },
  { t: '当日', label: '张、杨发出《对时局通电》（宥电），提出抗日救国八项主张', ids: ['S14'] }
];

/* ---------------- 八幕·史料正文 ---------------- */

const CHAPTERS = [
  {
    cn: '其一', time: '05:00', title: '被枪声惊醒',
    place: '华清池行辕 · 五间厅三号房', coord: '骊山北麓 · 临潼',
    scene: 'gun', mark: 0,
    text:
`一九三六年十二月十二日，凌晨五时许。

华清池行辕大门方向骤然枪声大作：东北军卫队营抵达，门卫拦车并开枪，袭击随即转为强攻。二道门前火力甚猛，侍卫与宪兵凭门窗抵抗。

五间厅三号房内，蒋介石被枪声惊醒。据孙铭九等当事人回忆，他一时不知突袭华清池行辕的是哪支部队——最担心的是红军发动袭击。

仓促之间来不及穿戴整齐：身上只着睡衣，外披一件古铜色绸袍。军帽、皮包、上将军服与那副形影不离的假牙，都留在了房内。`,
    quotes: [
      { who: '《西安半月记》· 十二月十一日', text: '早起在院中散步，见骊山上有二人，向余对立者约十分钟，心颇异之。', ids: ['S5'] }
    ],
    notes: [
      { tag: '时刻', text: '多数记述作「凌晨5时」；白凤翔家述回忆作「清晨4点多」抵达华清池。此处取通行记述。', ids: ['S1', 'S13', 'S14'] },
      { tag: '行辕', text: '五间厅为一排五间坐南面北的砖木平房，建于1900年，又名桐阴轩；1936年12月4日蒋介石再到西安，仍下榻于此。', ids: ['S6', 'S7'] },
      { tag: '遗物', text: '人民网引述：帽子、皮包都在，假牙落在床头桌上；另有亲历者回忆称假牙泡在杯子里、黑斗篷挂在衣架上。', ids: ['S1', 'S15'] },
      { tag: '异文', text: '跳窗时的搀扶者，人民网引述只作「在随员的搀扶下，从房间后窗跳出」；孙铭九回忆则明确是蒋孝镇背着他上山，避于山洞之中。', ids: ['S1', 'S2'] }
    ]
  },
  {
    cn: '其二', time: '05:0×', title: '从住处向外突围',
    place: '五间厅 · 东侧后门 → 后山墙', coord: '环园 · 贵妃池一带',
    scene: 'door', mark: 1,
    text:
`枪响后，蒋介石由卧室后窗跳出，往五间厅靠东的单扇小门跑。

那道后门上着锁，仓促中找不到钥匙。随行侍卫推着他改从后墙翻越——墙内高、外低，墙外是黑沉沉的乱草沟。

孙铭九绕过二道门前密集的弹雨，与连长王协一匍匐摸进五间厅时，床旁那扇窗还开着。`,
    quotes: [
      { who: '中新网《揭秘西安事变前张学良等"捉蒋"方案形成始末》', text: '蒋孝镇拉着蒋介石往后山墙门口跑，见门锁着，推着蒋介石从墙上跳过去，往骊山上跑。', ids: ['S3'] }
    ],
    notes: [
      { tag: '路径', text: '「后窗 → 东侧后门（锁）→ 翻后墙」为多份记述共有的路径；另有回忆作「翻越贵妃池的围墙，遁匿于贵妃池后的骊山」。', ids: ['S3', 'S15'] },
      { tag: '现场', text: '亲历者回忆五间厅内「小皮箱翻了，沙发也倒了，东西摔在地上」，士兵还敲墙查夹墙。', ids: ['S11'] },
      { tag: '战况', text: '蒋介石侍从室主任钱大钧胸部中弹重伤；宪兵团团长蒋孝先、侍卫队长毛裕礼在混战中被击毙。', ids: ['S16', 'S11'] }
    ]
  },
  {
    cn: '其三', time: '05:1×', title: '跌落墙外沟壑',
    place: '后墙外 · 乱草深沟', coord: '院内高 / 墙外低',
    scene: 'fall', mark: 2,
    text:
`一落地便出了事。

院墙内高外低，黑暗里看不清路，蒋介石跌进围墙外的乱草沟中：脊骨跌坏，脚也碰破，一只鞋跑丢。

蒋孝镇脱下自己的鞋给他穿上。蒋介石说两个人目标大，分开跑为好；蒋孝镇随后跑进一片荆棘地，两脚扎得钻心疼。

那只遗落的鞋，后来成了搜山最直接的线索——一名卫士向后山墙下报告：「发现一只鞋。」`,
    quotes: [
      { who: '中新网引述', text: '院墙内高外低，蒋介石一落地，脊骨跌坏了，脚也碰破了，鞋也跑丢了。', ids: ['S3'] },
      { who: '卫士报告', text: '在后山墙下发现一只鞋。', ids: ['S3'] }
    ],
    notes: [
      { tag: '伤势', text: '各本均记脊椎／脊背跌伤、脚部碰破；人民网引华清池研究者称「掉进围墙外的乱草沟中，脊椎还跌伤了」。', ids: ['S1', 'S3', 'S9'] },
      { tag: '异文', text: '蒋孝镇脱鞋相让、两人分开跑的细节见中新网记述；孙铭九回忆则称是蒋孝镇一路把蒋背上山，避于山洞之中。', ids: ['S3', 'S2'] },
      { tag: '线索', text: '白凤翔正在审问钱大钧时，士兵报告在华清池外发现蒋介石的一只鞋，随即命刘桂五、孙铭九、王玉瓒率兵搜山。', ids: ['S4'] }
    ]
  },
  {
    cn: '其四', time: '05:2×', title: '往后山北坡攀爬',
    place: '骊山 · 西北麓北坡', coord: '西绣岭第三峰（玉蕊峰）',
    scene: 'climb', mark: 3,
    text:
`不敢走大路。

由贴身侍卫搀扶、轮换背负，沿乱石、枯草与荆棘的坡面向上。亲历者记：「山上满是乱石、枯草和树杈子，但大家全然不顾荆棘扎手、坡陡难爬。」

卫队第一营从左侧上山，第二营从右侧上山，开始拉网式搜查——被搜的一方与搜山的一方，几乎在同一片坡面上移动。

此时天未放亮，寒风瑟瑟。蒋介石后来在《西安半月记》里写，藏身处上方曾有枪弹连发。`,
    quotes: [
      { who: '卫队一营亲历者回忆', text: '山上满是乱石、枯草和树杈子，但大家全然不顾荆棘扎手、坡陡难爬。', ids: ['S15'] },
      { who: '蒋介石回忆（卧虎石条引）', text: '手枪与轻机枪自巅上向余身上连发。', ids: ['S8'] }
    ],
    notes: [
      { tag: '地形', text: '虎斑石位于骊山西绣岭（第三峰、玉蕊峰）山腰东北方向，华清池之上；当年上山基本是一条脚踩出来的小径。', ids: ['S8', 'S1'] },
      { tag: '部署', text: '东北军沿骊山西北麓搜山，严格规定绝对不许伤害蒋介石；「谁活捉蒋介石，赏钱一万元」。', ids: ['S2', 'S13'] },
      { tag: '时限', text: '白凤翔电话报告「蒋介石还没捉到」，张学良指示：9点钟以前找不到委员长，提头来见我。', ids: ['S4', 'S13'] }
    ]
  },
  {
    cn: '其五', time: '天明前', title: '隐蔽躲藏',
    place: '半山腰 · 虎斑石岩隙', coord: '34.361033, 109.215888',
    scene: 'hide', mark: 4,
    text:
`爬到半山腰，蜷进虎斑石旁的岩隙。

此石形似蹲卧老虎，表面因金黄色菌锈形成虎斑纹，故又名卧虎石；近观如臣子朝王所执的象牙笏板，也称笏板石。两块巨石之间有两三尺宽的窄缝，缝外是没膝的乱草。

孙铭九赶到时，见到蒋介石从一山洞里出来，正扶着洞口的岩石站着：光着脚，光着头，上身穿一件古铜色绸袍，下身穿一件白色睡裤，颤巍巍立在朔风之中。此时天色微明。`,
    quotes: [
      { who: '孙铭九回忆', text: '蒋介石光着脚，光着头，上身穿一件古铜色绸袍，下身穿一件白色睡裤，颤巍巍立在朔风之中。', ids: ['S2', 'S10'] }
    ],
    notes: [
      { tag: '藏身', text: '人民网实地寻访：兵谏亭旁裸露的虎斑石，两块巨石之间有两三尺宽的窄缝，正是当年藏身之处。', ids: ['S1'] },
      { tag: '亭名沿革', text: '旁建钢筋水泥亭初名「正气亭」，1946年胡宗南重修改名「蒙难亭」；1949年后改「捉蒋亭」，1986年12月定名「兵谏亭」。', ids: ['S8', 'S1'] },
      { tag: '异文', text: '藏身位置有「山洞」「岩隙／石缝」「乱草丛中的洞口」「卧牛石旁夹缝」等表述，指向同一处虎斑石一带。', ids: ['S1', 'S2', 'S4', 'S8'] }
    ]
  },
  {
    cn: '其六', time: '晨曦初露', title: '房间被发现异常',
    place: '五间厅 · 三号房（同一时刻，另一视角）', coord: '插叙 · 倒叙视角',
    scene: 'enemy', mark: 5, interp: true,
    text:
`镜头回到五间厅。

孙铭九、王协一闯入卧室：人去房空。桌上放着军帽、皮包与假牙，床旁一扇窗开着；孙铭九伸手一摸被褥，还是温暖的。

白凤翔改道从假山石小道摸进五间厅，所见相同——衣帽、假牙都在，被窝尚有余热。判断一致：人没跑远。

院内先搜索，随后封锁院门、山口与各条大路。刘多荃下令「搜山」；刘桂五、孙铭九、王玉瓒率兵上山。晨曦初露，天已放亮。`,
    quotes: [
      { who: '孙铭九', text: '被窝是热的，他跑不远！肯定在后山！搜！', ids: ['S16'] },
      { who: '中国军网《白凤翔》', text: '他伸手摸了摸蒋介石睡过觉的被窝，尚有余热，判断蒋介石不会走得太远，即命令士兵在院内各处搜索。', ids: ['S4'] }
    ],
    notes: [
      { tag: '时序', text: '本幕为倒叙：卧房被发现与山上躲藏几乎同时发生，史料多按「冲进卧室 → 发现一只鞋 → 搜山 → 半山腰发现」顺序叙述。', ids: ['S1', 'S3', 'S13'] },
      { tag: '遗物清单', text: '军帽、皮包、假牙（一说泡在杯中）、上将军服、公文包；另在五间厅发现蒋介石致邵力子函，嘱《大公报》发表人事安排。', ids: ['S1', 'S7', 'S9'] },
      { tag: '报告', text: '兵谏总指挥刘多荃向张、杨报告蒋介石逃跑；张学良十分焦急，要求扩大搜索范围并截断一切出路。', ids: ['S11'] }
    ]
  },
  {
    cn: '其七', time: '约 08:00', title: '暴露被发现',
    place: '半山腰 · 大石夹缝', coord: '虎斑石 · 兵谏亭旁',
    scene: 'found', mark: 6,
    text:
`在半山腰，卫队二营八连班长陈思孝抓住一名蒋介石侍卫。

那侍卫在寒风中哆嗦着，不肯讲出蒋介石在哪里。事后才知，此人是贴身侍卫、侄儿蒋孝镇。孙铭九用手枪对着他的脑袋逼问，他仍不肯讲，却无意朝山上斜乜了一眼。

孙铭九敏锐察觉，指挥士兵朝那道视线所瞟的方向追索。没多久，陈思孝在前面大喊：「报告营长，委员长在这里呢！在这里呢！」

士兵围拢。蒋介石先问「你们是哪里来的」，听答「是东北军」后松了一口气，随即说：「哦，你是孙营长，孙铭九。」`,
    quotes: [
      { who: '孙铭九回忆', text: '蒋孝镇虽仍不肯讲，但无意朝山上斜乜了一眼。孙铭九敏锐地察觉，就指挥士兵朝他眼睛所瞟的方向追索。', ids: ['S2', 'S12'] },
      { who: '蒋介石', text: '哦，你是孙营长，孙铭九。……有人向我报告过。……你是好青年！', ids: ['S2'] },
      { who: '孙铭九', text: '是张副司令命令我们来保护委员长的，请委员长进城，领导我们抗日，打回东北去！', ids: ['S2'] }
    ],
    notes: [
      { tag: '时刻', text: '党史记述作「上午8时左右」，另有「天刚放亮」「天色微明」「此时天已放亮」等表述；9时前须找到的军令可视为时间上界。', ids: ['S16', 'S2', 'S9'] },
      { tag: '发现者', text: '陈思孝（二营八连班长）先喊出「委员长在这里」；卫队一营亲历者则记为「一排的刘班长大喊」。', ids: ['S2', 'S15'] },
      { tag: '异文', text: '藏身状态另有记述：中新网作「在乱草丛中的一个洞口里找到了吓得缩成一团的蒋介石」，与「扶着洞口岩石站着」为不同笔法。', ids: ['S3', 'S2'] },
      { tag: '对话', text: '「余即蒋委员长，尔等不得无礼。如尔等以余为俘虏，即可将余立即枪杀，但不得稍加侮辱。」见华清池文化研究所记述。', ids: ['S1'] }
    ]
  },
  {
    cn: '其八', time: '约 09:00', title: '被架下山带走',
    place: '骊山北坡下山道 → 西安', coord: '绥靖公署新城大楼',
    scene: 'down', mark: 7,
    text:
`蒋介石仍坐在大石上，说「把张少帅叫来，我就下山」；孙铭九请他下山，他答：「我腰痛不能走！」并要求派一匹马。

「这里没有马，」孙铭九说，「不过我可以背你下山。」他在蒋面前蹲下；蒋犹豫一会，吃力地趴在这位年轻军官背上。另一份亲历者回忆则是刘多荃一声令下「抬！」，士兵们把人架下骊山。

山下等仆人送来鞋子，白凤翔把狐皮大衣披在他身上。敞篷轿车车牌「1577」，由多辆载东北军士兵的大卡车护送，直奔绥靖公署新城大楼——蒋介石被扣押在大楼内东厢房。当日上午9时许，押送到西安。

同日，张学良、杨虎城发出《对时局通电》，提出抗日救国八项主张。`,
    quotes: [
      { who: '蒋介石 / 孙铭九', text: '「我腰痛不能走！」——「这里没有马，不过我可以背你下山。」', ids: ['S2', 'S10'] },
      { who: '蒋介石', text: '余即蒋委员长，尔等不得无礼。如尔等以余为俘虏，即可将余立即枪杀，但不得稍加侮辱。', ids: ['S1'] },
      { who: '刘多荃（亲历者回忆）', text: '此时，时间紧迫不能耽搁了，刘师长果断地命令「抬！」', ids: ['S15'] }
    ],
    notes: [
      { tag: '异文', text: '下山方式并存三说：孙铭九背下山、士兵「抬」架下山、被两名士兵架着；此处并列呈现，不择一为真。', ids: ['S2', 'S15', 'S12'] },
      { tag: '抗拒', text: '「我腰痛不能走」「把张少帅叫来，我就下山」「你是同志，就开枪把我打死算了」均见孙铭九回忆；另有「找你们副司令来！」「叛逆狂谬至此！」等语。', ids: ['S2', 'S1'] },
      { tag: '入城', text: '车上孙铭九坐左、唐君尧坐右，前座为司机与副官长谭海；扣于新城大楼内东厢房。', ids: ['S2'] },
      { tag: '后续', text: '12月25日张学良护送蒋介石离陕，事变和平落幕；1937年9月抗日民族统一战线形成。', ids: ['S14'] }
    ]
  }
];

/* ---------------- 考据题 ----------------
 * 题干、选项、正解、解析全部取自上列史料；干扰项也都是史料中出现过的
 * 真实人名、地名、器物或说法，只是归属、时序、口径不同。史实本身不因选择改变。
 */

const QUIZ = [
  {
    type: 'single', tag: '部队辨析',
    q: '当夜执行临潼「扣蒋」、冲进华清池的是哪支部队？',
    options: [
      { t: '东北军卫队第一、二营', ok: true },
      { t: '杨虎城十七路军' },
      { t: '红军' }
    ],
    fact: '白凤翔任临潼方向总指挥，孙铭九率卫队第二营突击，王玉瓒的卫队第一营在华清池里应外合；十七路军同夜负责西安城内，蒋介石最担心、也一度误判的才是红军。',
    src: ['S4', 'S16', 'S2']
  },
  {
    type: 'single', tag: '名物辨析',
    q: '蒋介石下榻的这排平房，旧名是什么？',
    options: [
      { t: '环园' },
      { t: '桐阴轩', ok: true },
      { t: '飞霞阁' }
    ],
    fact: '五间厅始建于清光绪二十六年（1900），又名桐阴轩；「环园」是它所在的庭园之名，「飞霞阁」是园内对面的一座方形楼阁，三者不可混同。',
    src: ['S6', 'S7']
  },
  {
    type: 'single', tag: '线索辨析',
    q: '哪件遗落物成了下令搜山的直接线索？',
    options: [
      { t: '假牙' },
      { t: '一只鞋', ok: true },
      { t: '皮包' }
    ],
    fact: '假牙、皮包留在卧房，只用来判断「人没跑远」；白凤翔正在审问钱大钧时，士兵报告在华清池外发现蒋介石的一只鞋，随即命刘桂五、孙铭九、王玉瓒率兵搜山。',
    src: ['S3', 'S4', 'S1']
  },
  {
    type: 'single', tag: '引文归属',
    q: '「山上满是乱石、枯草和树杈子，但大家全然不顾荆棘扎手、坡陡难爬」出自哪里？',
    options: [
      { t: '孙铭九回忆' },
      { t: '《西安半月记》' },
      { t: '卫队第一营亲历者回忆', ok: true }
    ],
    fact: '此句见吕瑞周回忆录整理的《风雨千秋》亲历西安事变篇，记述卫队一营从左侧上山、二营从右侧上山拉网搜查；孙铭九回忆与《西安半月记》另有各自笔法。',
    src: ['S15', 'S2', 'S5']
  },
  {
    type: 'single', tag: '沿革辨析',
    q: '虎斑石旁那座亭，1986年12月定名为？',
    options: [
      { t: '捉蒋亭' },
      { t: '蒙难亭' },
      { t: '兵谏亭', ok: true }
    ],
    fact: '三个名字都是真实的，只是年代不同：初名正气亭，1946年胡宗南重修改名蒙难亭，1949年后改捉蒋亭，1986年12月定名兵谏亭。',
    src: ['S8', 'S1']
  },
  {
    type: 'order', tag: '线索排序',
    q: '按史料叙述顺序，排好搜山这条线索链（依次点击）：',
    items: [
      '冲进卧室：被褥尚温、衣帽假牙俱在',
      '后山墙下发现一只鞋',
      '刘多荃下令搜山、封锁院门山口与各条大路',
      '半山腰虎斑石岩隙发现蒋介石'
    ],
    shuffle: [2, 0, 3, 1],
    fact: '史料多按「人去房空 → 一只鞋 → 下令搜山 → 半山腰发现」叙述；本幕为倒叙，卧房被发现与山上躲藏几乎同时发生。',
    src: ['S1', 'S3', 'S13', 'S16']
  },
  {
    type: 'single', tag: '人物辨析',
    q: '是谁的一瞥，让搜山队伍锁定了方向？',
    options: [
      { t: '陈思孝' },
      { t: '钱大钧' },
      { t: '蒋孝镇', ok: true }
    ],
    fact: '被陈思孝抓住、在寒风中哆嗦而不肯讲出方位的，是贴身侍卫、侄儿蒋孝镇；他无意朝山上斜乜一眼，孙铭九据此指挥追索。陈思孝是随后喊出「委员长在这里」的人，钱大钧则在院内激战中胸部中弹重伤。',
    src: ['S2', 'S12', 'S7']
  },
  {
    type: 'single', tag: '人物辨析',
    q: '找到蒋介石后，白凤翔做了什么？',
    options: [
      { t: '脱下自己的狐皮大衣披在他身上', ok: true },
      { t: '脱下自己的鞋给蒋穿上' },
      { t: '蹲下把蒋背下山' }
    ],
    fact: '三件事都见于史料，但主角不同：脱鞋相让的是蒋孝镇，背蒋下山的是孙铭九，脱狐皮大衣相披并命刘桂五、孙铭九陪护入城的是白凤翔。',
    src: ['S4', 'S3', 'S2']
  }
];

/* ---------------- 档案解锁 ---------------- */

const ARCHIVE_TOTAL = PEOPLE.length + PLACES.length + OBJECTS.length;
function unlocksFor(i) {
  const keys = [`p${2 * i}`, `p${2 * i + 1}`, `l${i}`];
  if (i < OBJECTS.length) keys.push(`o${i}`);
  return keys;
}
function unlockedCount() {
  return Math.min(ARCHIVE_TOTAL, state.chapter >= 0
    ? Array.from({ length: state.chapter + 1 }, (_, i) => unlocksFor(i)).flat().length
    : 0);
}

/* ---------------- 3D 版状态机 / UI 层 ---------------- */

import { createWorld, PATH } from './world3d.js';

const SAVE_KEY = 'wujianting_night_save_v4';
const SOUND_KEY = 'wujianting_night_sound_v1';
const MOTION_KEY = 'wujianting_night_motion_v1';
const API_RECORD = '/api/record';

function initialState() {
  return {
    chapter: 0, notesOpen: false,
    answers: [], orderDraft: [],
    streak: 0, bestStreak: 0,
    motion: localStorage.getItem(MOTION_KEY) === 'reduced' ? 'reduced' : 'full',
    started: false
  };
}
let state = initialState();
let world = null;
let mode = 'boot';                 // boot | explore | chapter | ending
let typingTimer = null, typedFull = '';
let awaitingContinue = false;
let archiveTab = 'timeline';
let nearIndex = -1;

let audioCtx = null;
let soundOn = localStorage.getItem(SOUND_KEY) === '1';

/* ---------------- 音效 / 触觉（三通道反馈） ---------------- */

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function noiseBurst(dur, gain, freq) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(filt).connect(g).connect(ctx.destination);
  src.start();
}
function sfx(kind) {
  if (!soundOn) return;
  try {
    if (kind === 'gun') { noiseBurst(0.3, 0.2, 1400); setTimeout(() => noiseBurst(0.2, 0.1, 900), 160); }
    else if (kind === 'fall') noiseBurst(0.5, 0.13, 320);
    else if (kind === 'wind') noiseBurst(1.6, 0.03, 260);
    else if (kind === 'step') noiseBurst(0.09, 0.045, 420);
    else if (kind === 'click') noiseBurst(0.05, 0.03, 1800);
    else if (kind === 'right') noiseBurst(0.12, 0.06, 1100);
    else if (kind === 'wrong') noiseBurst(0.18, 0.06, 380);
    else if (kind === 'arrive') noiseBurst(0.35, 0.07, 720);
  } catch (e) { /* 静默降级 */ }
}
function haptic(pattern) {
  if (state.motion === 'reduced') return;
  try { navigator.vibrate && navigator.vibrate(pattern); } catch (e) {}
}

/* ---------------- DOM ---------------- */

const $ = (id) => document.getElementById(id);
const els = {};
['world', 'loading', 'loadingText', 'loadFill', 'boot', 'bootNew', 'bootResume',
 'hud', 'clock', 'place', 'coord', 'quizScore', 'archiveBtn', 'soundBtn', 'motionBtn',
 'progress', 'objName', 'objDist', 'controls', 'stick', 'stickHead', 'autoBtn', 'interactBtn',
 'chapter', 'chapterPanel', 'chapterNo', 'chapterTime', 'chapterTitle', 'sceneBadge',
 'narrative', 'quotes', 'notesToggle', 'notes', 'quiz', 'continueBtn',
 'archive', 'archiveClose', 'archiveTabs', 'archiveBody',
 'ending', 'endingBody', 'endingRestart'].forEach((k) => { els[k] = $(k); });

function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function srcChips(ids) {
  return srcById(ids || []).map((s) =>
    `<a class="chip" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(s.org)} ${escapeHtml(s.name)}">${s.id}</a>`).join('');
}
function score() { return state.answers.filter((a) => a && a.ok).length; }

/* ---------------- HUD ---------------- */

function renderHud() {
  const ch = CHAPTERS[state.chapter];
  els.clock.textContent = ch.time;
  els.place.textContent = ch.place;
  els.coord.textContent = ch.coord;
  els.quizScore.textContent = `考据 ${score()}/${QUIZ.length}`;
  els.progress.innerHTML = CHAPTERS.map((c, i) =>
    `<i class="dot ${i < state.chapter ? 'done' : ''} ${i === state.chapter ? 'now' : ''}" title="${c.cn} ${c.title}"></i>`
  ).join('');
}
function animateScore(to) {
  if (state.motion === 'reduced') { els.quizScore.textContent = `考据 ${to}/${QUIZ.length}`; return; }
  const from = Math.max(0, to - 1), t0 = performance.now();
  els.quizScore.classList.add('bump');
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 600);
    const e = 1 - Math.pow(1 - k, 3);
    els.quizScore.textContent = `考据 ${Math.round(from + (to - from) * e)}/${QUIZ.length}`;
    if (k < 1) requestAnimationFrame(step); else els.quizScore.classList.remove('bump');
  };
  requestAnimationFrame(step);
}
function updateObjective() {
  if (!world || mode !== 'explore') return;
  const ch = CHAPTERS[state.chapter];
  els.objName.textContent = `${ch.cn} · ${ch.title}`;
  const d = world.distanceTo(state.chapter);
  els.objDist.textContent = nearIndex === state.chapter
    ? '已到达 · 点击交互' : `距现场约 ${Math.max(1, Math.round(d))} 步 · 走向金色光柱`;
  els.interactBtn.disabled = !(nearIndex === state.chapter);
}

/* ---------------- 章节文本 / 引文 / 史料注 ---------------- */

function renderQuotes(ch) {
  els.quotes.innerHTML = ch.quotes.map((q) => `
    <blockquote class="quote">
      <p>${escapeHtml(q.text)}</p>
      <cite>${escapeHtml(q.who)} ${srcChips(q.ids)}</cite>
    </blockquote>`).join('');
}
function renderNotes(ch) {
  els.notes.innerHTML = `<div class="notes-inner">
    <p class="notes-lead">本幕史料出处与异文并存说明 · ${ch.notes.length} 条</p>
    ${ch.notes.map((n) => `
      <div class="note">
        <span class="note-tag">${escapeHtml(n.tag)}</span>
        <p>${escapeHtml(n.text)}</p>
        <div class="note-src">${srcChips(n.ids)}</div>
      </div>`).join('')}
    <p class="notes-foot">编号对应页末「史料索引」；异文处并列呈现，不择一为真。</p>
  </div>`;
}
function typeText(text) {
  clearInterval(typingTimer);
  typedFull = text;
  els.narrative.textContent = '';
  els.narrative.classList.add('typing');
  let i = 0;
  typingTimer = setInterval(() => {
    i = Math.min(text.length, i + 2);
    els.narrative.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(typingTimer); typingTimer = null;
      els.narrative.classList.remove('typing');
      revealAfterTyping();
    }
  }, 18);
}
function skipTyping() {
  if (!typingTimer) return;
  clearInterval(typingTimer); typingTimer = null;
  els.narrative.textContent = typedFull;
  els.narrative.classList.remove('typing');
  revealAfterTyping();
}
function revealAfterTyping() {
  awaitingContinue = false;
  els.quotes.classList.remove('show');
  els.notes.classList.remove('show');
  state.notesOpen = false;
  els.notesToggle.textContent = '史料注 · 展开';
  els.notesToggle.setAttribute('aria-expanded', 'false');
  requestAnimationFrame(() => els.quotes.classList.add('show'));
  setContinueLabel();
  awaitingContinue = true;
}

/* ---------------- 考据题 ---------------- */

function quizHead(q, i) {
  return `<div class="quiz-head"><span class="quiz-tag">考据 · ${escapeHtml(q.tag)}</span>
    <span class="quiz-num">${i + 1} / ${QUIZ.length}</span></div>
    <p class="quiz-q">${escapeHtml(q.q)}</p>`;
}
function quizFact(q, ok) {
  return `<div class="quiz-fact ${ok ? 'right' : 'wrong'}">
    <b>${ok ? '✓ 考据无误' : '✗ 再看一眼'}</b>
    <p>${escapeHtml(q.fact)}</p>
    <div class="quiz-fact-src">依据 ${srcChips(q.src)}</div>
  </div>`;
}
function renderQuiz() {
  const i = state.chapter;
  const q = QUIZ[i];
  const ans = state.answers[i];
  if (ans) {
    if (q.type === 'single') {
      els.quiz.innerHTML = `<div class="quiz done">${quizHead(q, i)}
        <div class="quiz-opts">${q.options.map((o, j) => `
          <div class="qopt locked ${o.ok ? 'right' : ''} ${ans.picked === j && !o.ok ? 'bad' : ''}">
            <span class="qopt-idx">${'ABC'[j]}</span><span>${escapeHtml(o.t)}</span>
            <span class="qopt-mark">${o.ok ? '✓' : (ans.picked === j ? '✗' : '')}</span>
          </div>`).join('')}</div>${quizFact(q, ans.ok)}</div>`;
    } else {
      els.quiz.innerHTML = `<div class="quiz done">${quizHead(q, i)}
        <ol class="quiz-order">${ans.order.map((k, n) => `
          <li class="${q.items[k] === q.items[n] ? 'right' : 'bad'}">
            <span>${n + 1}</span>${escapeHtml(q.items[k])}</li>`).join('')}</ol>
        ${quizFact(q, ans.ok)}</div>`;
    }
    return;
  }
  if (q.type === 'single') {
    els.quiz.innerHTML = `<div class="quiz">${quizHead(q, i)}
      <div class="quiz-opts">${q.options.map((o, j) => `
        <button class="qopt" data-act="pick" data-i="${j}">
          <span class="qopt-idx">${'ABC'[j]}</span><span>${escapeHtml(o.t)}</span><span class="qopt-mark">›</span>
        </button>`).join('')}</div>
      <p class="quiz-tip">三选项都是史料中出现过的说法 · 作答后立即给出依据</p></div>`;
  } else {
    const draft = state.orderDraft;
    els.quiz.innerHTML = `<div class="quiz">${quizHead(q, i)}
      <ol class="quiz-order draft">${draft.map((k, n) => `
        <li class="picked"><span>${n + 1}</span>${escapeHtml(q.items[k])}</li>`).join('')}</ol>
      <div class="quiz-opts">${q.shuffle.map((k, j) => `
        <button class="qopt ${draft.includes(k) ? 'used' : ''}" data-act="ord" data-i="${k}" ${draft.includes(k) ? 'disabled' : ''}>
          <span class="qopt-idx">${'ABCD'[j]}</span><span>${escapeHtml(q.items[k])}</span><span class="qopt-mark">${draft.includes(k) ? '✓' : '›'}</span>
        </button>`).join('')}</div>
      <div class="quiz-foot"><button class="qreset" data-act="reset">重排</button>
        <span>${draft.length} / ${q.items.length} 已排</span></div></div>`;
  }
}
function recordAnswer(ok, payload) {
  const i = state.chapter;
  state.answers[i] = Object.assign({ ok }, payload);
  state.streak = ok ? state.streak + 1 : 0;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.orderDraft = [];
  sfx(ok ? 'right' : 'wrong');
  haptic(ok ? 18 : [10, 30, 10]);
  if (ok && world) { world.burst(i, 10); }
  saveLocal();
  renderQuiz();
  if (ok) animateScore(score()); else els.quizScore.textContent = `考据 ${score()}/${QUIZ.length}`;
  setContinueLabel();
  if (ok && state.streak >= 3) {
    const tag = document.createElement('span');
    tag.className = 'streak'; tag.textContent = `连对 ${state.streak} 题`;
    els.quiz.appendChild(tag);
  }
}
function onQuizClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b || state.answers[state.chapter]) return;
  const q = QUIZ[state.chapter];
  const act = b.dataset.act;
  if (act === 'pick') {
    const j = Number(b.dataset.i);
    recordAnswer(!!q.options[j].ok, { picked: j });
  } else if (act === 'ord') {
    const k = Number(b.dataset.i);
    if (state.orderDraft.includes(k)) return;
    state.orderDraft.push(k);
    if (state.orderDraft.length === q.items.length) {
      const ok = state.orderDraft.every((v, n) => v === n);
      recordAnswer(ok, { order: state.orderDraft.slice() });
    } else { sfx('click'); haptic(8); renderQuiz(); }
  } else if (act === 'reset') {
    state.orderDraft = [];
    sfx('click'); renderQuiz();
  }
}
function setContinueLabel() {
  const answered = !!state.answers[state.chapter];
  els.continueBtn.textContent = state.chapter === CHAPTERS.length - 1
    ? (answered ? '天亮了 · 查看考据结果' : '跳过考据 · 查看结果')
    : (answered ? `继续 · ${CHAPTERS[state.chapter + 1].cn}` : `跳过考据 · 继续 · ${CHAPTERS[state.chapter + 1].cn}`);
}

/* ---------------- 档案浮层 ---------------- */

const ARCHIVE = {
  timeline: () => TIMELINE.map((e) => `
    <li class="tl-item"><span class="tl-time">${escapeHtml(e.t)}</span>
      <p>${escapeHtml(e.label)}</p><div class="tl-src">${srcChips(e.ids)}</div></li>`).join(''),
  people: () => PEOPLE.map((p, i) => arItem(`p${i}`, p)).join(''),
  places: () => PLACES.map((p, i) => arItem(`l${i}`, p)).join(''),
  objects: () => OBJECTS.map((p, i) => arItem(`o${i}`, p)).join(''),
  sources: () => SOURCES.map((s) => `
    <li class="ar-item src-item"><b>${s.id} · ${escapeHtml(s.org)}</b>
      <p>${escapeHtml(s.name)}${s.year ? ' · ' + escapeHtml(s.year) : ''}</p>
      <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">查看原文 ↗</a></li>`).join('')
};
function arItem(key, p) {
  const got = Array.from({ length: state.chapter + 1 }, (_, i) => unlocksFor(i)).flat().includes(key);
  return `<li class="ar-item ${got ? 'got' : 'togo'}"><b>${escapeHtml(p[0])}<span class="ar-badge">${got ? '已解锁' : '未至'}</span></b>
    <p>${escapeHtml(p[1])}</p>${srcChips([p[2]])}</li>`;
}
function renderArchive() {
  els.archiveTabs.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('on', b.dataset.tab === archiveTab);
    b.setAttribute('aria-selected', String(b.dataset.tab === archiveTab));
  });
  const cls = archiveTab === 'timeline' ? 'tl-list' : 'ar-list';
  const head = ['people', 'places', 'objects'].includes(archiveTab)
    ? `<p class="ar-progress">档案解锁 ${unlockedCount()} / ${ARCHIVE_TOTAL} · 随幕次点亮</p>` : '';
  els.archiveBody.innerHTML = head + `<ul class="${cls}">${ARCHIVE[archiveTab]()}</ul>`;
}
function toggleArchive(open) {
  els.archive.hidden = !open;
  els.archiveBtn.setAttribute('aria-expanded', String(open));
  if (open) { renderArchive(); sfx('click'); haptic(8); }
}

/* ---------------- 存档 / 结算 ---------------- */

function saveLocal() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}
function loadLocal() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (typeof s.chapter !== 'number' || s.chapter < 0 || s.chapter >= CHAPTERS.length) return null;
    return Object.assign(initialState(), s, {
      answers: Array.isArray(s.answers) ? s.answers : [],
      orderDraft: Array.isArray(s.orderDraft) ? s.orderDraft : []
    });
  } catch (e) { return null; }
}
function rankOf(n) {
  if (n === QUIZ.length) return ['异文辨析者', '八题全中，且已能分辨回忆录之间的彼此出入'];
  if (n >= 6) return ['史料熟读者', '出处与归属大体不错，再看一遍异文条即可'];
  if (n >= 3) return ['初读者', '线索记得几处，档案里还有不少可翻'];
  return ['重读者', '不妨从其一再走一遍，顺手展开每幕史料注'];
}
function pushRecord() {
  fetch(API_RECORD, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      at: new Date().toISOString(),
      event: '1936-12-12', mode: '3d',
      chapters: CHAPTERS.length, sources: SOURCES.length,
      quiz: QUIZ.length, score: score(), bestStreak: state.bestStreak,
      unlocked: unlockedCount(), finishedChapter: CHAPTERS[state.chapter].title
    })
  }).then((r) => r.ok ? r.json() : null)
    .then((d) => { if (d && d.stored === false) els.ending.dataset.server = 'local'; })
    .catch(() => {});
}
function showEnding() {
  mode = 'ending';
  els.hud.hidden = true; els.controls.hidden = true; els.ending.hidden = false;
  if (world) world.setEnabled(false);
  const n = score(), [rank, desc] = rankOf(n);
  const missed = QUIZ.map((q, i) => ({ q, i })).filter((x) => !state.answers[x.i] || !state.answers[x.i].ok);
  els.endingBody.innerHTML = `
    <div class="result">
      <div class="result-score"><span>考据</span><b>${n}<i>/${QUIZ.length}</i></b></div>
      <div class="result-rank"><span>评级</span><b>${rank}</b><p>${desc}</p></div>
    </div>
    <div class="result-grid">
      <div><span>最长连对</span><b>${state.bestStreak} 题</b></div>
      <div><span>档案解锁</span><b>${unlockedCount()} / ${ARCHIVE_TOTAL}</b></div>
      <div><span>史料来源</span><b>${SOURCES.length} 种</b></div>
      <div><span>行走现场</span><b>8 / 8</b></div>
    </div>
    ${missed.length ? `<h3>可再翻的 ${missed.length} 处</h3><ul class="miss-list">${missed.map((x) => `
      <li><span>${CHAPTERS[x.i].cn}</span>${escapeHtml(x.q.q)}<div>${srcChips(x.q.src)}</div></li>`).join('')}</ul>` : '<p class="perfect">八题全中 · 异文并存处也都对上了。</p>'}
    <p class="end-lead">一九三六年十二月十二日，凌晨五时至上午九时许。从华清池五间厅三号房，到骊山西绣岭虎斑石岩隙，再到西安绥靖公署新城大楼东厢房。</p>
    <h3>当日时间轴</h3>
    <ul class="tl-list end-tl">${ARCHIVE.timeline()}</ul>
    <h3>史料索引 · ${SOURCES.length} 种</h3>
    <ul class="ar-list end-src">${ARCHIVE.sources()}</ul>
    <p class="end-note">本作八幕依给定节点展开，叙述、人名、番号、地名、器物、时刻与引语均取自上列公开史料及亲历者回忆；回忆录彼此出入处，以「异文」并列标注，不作取舍。3D 场景为按真实地名与相对方位程序化生成的示意复原，非测绘图；建筑、山形、植被为氛围表达，不作文物考据依据。考据题的干扰项同样取自史料，仅归属、时序或口径不同，选择不改变史实。时刻中带「约」「×」者为史料未载精确分钟，仅据「凌晨五时」「晨曦初露」「天色微明」「上午9时许」等表述推定。音效为程序生成的环境氛围音，非史料录音。</p>
  `;
  pushRecord();
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  sfx('wind');
}

/* ---------------- 场景交互 ---------------- */

function openChapter() {
  if (mode !== 'explore' || !world) return;
  mode = 'chapter';
  world.setEnabled(false);
  world.cancelAuto();
  els.controls.hidden = true;
  els.chapter.hidden = false;
  requestAnimationFrame(() => els.chapter.classList.add('show'));
  const ch = CHAPTERS[state.chapter];
  els.chapterNo.textContent = ch.cn;
  els.chapterTime.textContent = ch.time;
  els.chapterTitle.textContent = ch.title;
  els.sceneBadge.textContent = ch.interp ? '倒叙 · 回望卧房 · 另一视角' : `第 ${state.chapter + 1} / ${CHAPTERS.length} 处现场 · 史料纪事`;
  els.chapterPanel.querySelector('.panel-scroll').scrollTop = 0;
  renderHud(); renderQuotes(ch); renderNotes(ch); renderQuiz();
  setContinueLabel();
  sfx(ch.scene === 'gun' ? 'gun' : ch.scene === 'fall' ? 'fall' : ch.scene === 'enemy' ? 'step' : 'wind');
  haptic([12, 40, 18]);
  world.burst(state.chapter, 18); world.shake(0.22);
  saveLocal();
  typeText(ch.text);
}
function closeChapter() {
  if (mode !== 'chapter') return;
  awaitingContinue = false;
  clearInterval(typingTimer); typingTimer = null;
  els.chapter.classList.remove('show');
  setTimeout(() => { els.chapter.hidden = true; }, state.motion === 'reduced' ? 1 : 140);
  if (state.chapter >= CHAPTERS.length - 1) { showEnding(); return; }
  state.chapter += 1;
  world.setActive(state.chapter);
  world.teleport(state.chapter);
  world.setEnabled(true);
  els.controls.hidden = false;
  mode = 'explore';
  nearIndex = -1;
  renderHud(); updateObjective(); saveLocal();
  sfx('step');
}

/* ---------------- 摇杆 / 输入 ---------------- */

function bindStick() {
  let sid = null;
  const apply = (e) => {
    const r = els.stick.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 26;
    const d = Math.hypot(dx, dy);
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    els.stickHead.style.transform = `translate(${dx}px, ${dy}px)`;
    let nx = dx / max, ny = dy / max;
    if (Math.hypot(nx, ny) < 0.15) { nx = 0; ny = 0; }
    world.setStick(nx, ny);
  };
  const release = () => {
    sid = null;
    els.stickHead.style.transform = '';
    els.stick.classList.remove('active');
    if (world) world.setStick(0, 0);
  };
  els.stick.addEventListener('pointerdown', (e) => {
    if (mode !== 'explore') return;
    sid = e.pointerId;
    els.stick.setPointerCapture(e.pointerId);
    els.stick.classList.add('active');
    apply(e); sfx('click');
  });
  els.stick.addEventListener('pointermove', (e) => { if (sid === e.pointerId) apply(e); });
  els.stick.addEventListener('pointerup', release);
  els.stick.addEventListener('pointercancel', release);
}
function bindButtons() {
  // 按下即反馈（<=90ms 形变）+ 音 + 触觉，三态在 CSS 中
  document.querySelectorAll('button').forEach((b) => {
    b.addEventListener('pointerdown', () => { if (!b.disabled) { sfx('click'); haptic(8); } });
  });
  els.bootNew.addEventListener('click', () => { ensureAudio(); startGame(true); });
  els.bootResume.addEventListener('click', () => { ensureAudio(); startGame(false); });
  els.interactBtn.addEventListener('click', openChapter);
  els.autoBtn.addEventListener('click', () => {
    if (mode !== 'explore' || !world) return;
    world.autoTo(state.chapter);
    els.objDist.textContent = '正在沿山路前往…';
  });
  els.continueBtn.addEventListener('click', () => { sfx('step'); closeChapter(); });
  els.narrative.addEventListener('click', skipTyping);
  els.quiz.addEventListener('click', onQuizClick);
  els.notesToggle.addEventListener('click', () => {
    state.notesOpen = !state.notesOpen;
    els.notes.classList.toggle('show', state.notesOpen);
    els.notesToggle.textContent = state.notesOpen ? '史料注 · 收起' : '史料注 · 展开';
    els.notesToggle.setAttribute('aria-expanded', String(state.notesOpen));
  });
  els.archiveBtn.addEventListener('click', () => toggleArchive(els.archive.hidden));
  els.archiveClose.addEventListener('click', () => toggleArchive(false));
  els.archiveTabs.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    archiveTab = b.dataset.tab; renderArchive();
  });
  els.soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
    els.soundBtn.classList.toggle('on', soundOn);
    els.soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) ensureAudio();
  });
  els.motionBtn.addEventListener('click', () => {
    state.motion = state.motion === 'full' ? 'reduced' : 'full';
    localStorage.setItem(MOTION_KEY, state.motion);
    applyMotion();
  });
  els.endingRestart.addEventListener('click', () => {
    els.ending.hidden = true;
    startGame(true);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!els.archive.hidden) toggleArchive(false); return; }
    if (e.key.toLowerCase() === 'e' && mode === 'explore' && !els.interactBtn.disabled) openChapter();
    if (e.key === 'Enter' && mode === 'chapter') closeChapter();
  });
  document.addEventListener('visibilitychange', () => {
    if (!world) return;
    if (document.hidden) { world.setEnabled(false); saveLocal(); }
    else if (mode === 'explore') world.setEnabled(true);
  });
}
function applyMotion() {
  const reduced = state.motion === 'reduced';
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  els.motionBtn.classList.toggle('on', !reduced);
  els.motionBtn.setAttribute('aria-pressed', String(!reduced));
  if (world) world.setMotion(state.motion);
}
function bindSoundLabel() {
  els.soundBtn.classList.toggle('on', soundOn);
  els.soundBtn.setAttribute('aria-pressed', String(soundOn));
}

/* ---------------- 启动 ---------------- */

function startGame(fresh) {
  state = fresh ? initialState() : (loadLocal() || initialState());
  state.started = true;
  els.boot.hidden = true;
  els.ending.hidden = true;
  els.chapter.hidden = true; els.chapter.classList.remove('show');
  els.loading.hidden = false;
  els.loadingText.textContent = '正在生成骊山地形…';
  els.loadFill.style.width = '28%';
  applyMotion();
  renderHud();

  // 加载 >400ms 必须有可见进度；分步让出一帧再建场景
  setTimeout(() => {
    els.loadingText.textContent = '正在标注八处现场…';
    els.loadFill.style.width = '62%';
    setTimeout(() => {
      if (!world) {
        try {
          world = createWorld(els.world, {
            labelOf: (i) => `${CHAPTERS[i].cn} · ${CHAPTERS[i].title}`,
            onProximity: (near) => {
              nearIndex = near;
              if (mode === 'explore') updateObjective();
            },
            onArrive: () => {
              sfx('arrive'); haptic(15);
              if (mode === 'explore') updateObjective();
            }
          });
          world.setMotion(state.motion);
          bindStick();
        } catch (e) {
          els.loadingText.textContent = '此设备无法启动 3D 场景，请更新浏览器后重试';
          els.loadFill.style.width = '100%';
          return;
        }
      }
      els.loadFill.style.width = '100%';
      els.loadingText.textContent = '就绪';
      setTimeout(() => {
        els.loading.hidden = true;
        els.hud.hidden = false; els.controls.hidden = false;
        world.setActive(state.chapter);
        world.teleport(state.chapter);
        world.setEnabled(true);
        mode = 'explore';
        nearIndex = -1;
        renderHud(); updateObjective(); saveLocal();
        setInterval(() => { if (mode === 'explore') updateObjective(); }, 320);
      }, state.motion === 'reduced' ? 0 : 180);
    }, state.motion === 'reduced' ? 0 : 260);
  }, state.motion === 'reduced' ? 0 : 200);
}

function init() {
  const saved = loadLocal();
  els.bootResume.hidden = !saved;
  if (saved) els.bootResume.textContent = `续读 · ${CHAPTERS[saved.chapter].cn} ${CHAPTERS[saved.chapter].title}`;
  els.bootNew.textContent = saved ? '从其一重新开始' : '进入骊山';
  bindButtons(); bindSoundLabel(); applyMotion();
  fetch('/api/meta').then((r) => r.ok ? r.json() : null).then((d) => {
    if (d && d.chapters) document.title = `${d.title} · ${d.subtitle}`;
  }).catch(() => {});
}

init();
