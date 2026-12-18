// Pudding Grant （創造 MOD): a test-creation panel for oorz0121's own
// single-player fork. Generate equipment, edit affixes / refine / quality /
// cards on existing pieces, and add Kafra Points, dust, ores and
// cards — everything a
// tester needs without farming. It only edits the local guest save in this
// browser and reloads so the game picks the changes up.
// Disable the whole MOD any time with ?nomod=pudding-grant in the URL.

const ACCOUNT_KEY = "ro-survivors.account.v1";
const ORES = [
  [1010, "強化武器金屬-級數一"], [1011, "強化武器金屬-級數二"],
  [984, "神之金屬"], [985, "鋁"],
  [7620, "濃縮神之金屬"], [7619, "濃縮鋁"],
];
const PRESET_ITEMS = [1163, 1105, 1117, 1252, 1806, 2103, 2311, 2303,
  2235, 2404, 2609, 5038, 5528];
const ITEM_NAMES = {"501":"紅色藥水","502":"赤色藥水","503":"黃色藥水","504":"白色藥水","505":"藍色藥水","506":"綠色藥水","522":"瑪絲黛拉果實","525":"萬能藥","526":"蜂膠","545":"紅色纖細藥水","546":"黃色纖細藥水","547":"白色纖細藥水","554":"甜米糕","607":"天地樹果實","645":"集中藥水","656":"覺醒藥水","657":"菠色克藥水","686":"地震術等級3","715":"黃色魔力礦石","717":"藍色魔力礦石","944":"馬蹄","984":"神之金屬","985":"鋁","1010":"強化武器金屬-級數一","1011":"強化武器金屬-級數二","1101":"長劍","1104":"圓月刀","1105":"圓月刀","1107":"厚刃劍","1108":"厚刃劍","1110":"擊刺長劍","1117":"武士刀","1118":"武士刀","1124":"獸人刀","1125":"圓柄馬刀","1126":"騎兵之劍","1127":"騎兵之劍","1128":"海東劍","1131":"水靈之刀","1133":"火靈之劍","1135":"狂擊之劍","1138":"妖劍 弒光","1152":"雙手劍","1158":"Two-Handed Sword","1163":"十字巨劍","1166":"龍牙劍","1189":"克拉斯拿雅劍","1201":"短劍","1202":"短劍","1207":"笨拙短劍","1208":"笨拙短劍","1209":"笨拙短劍","1210":"德克短劍","1213":"大駒短劍","1214":"大駒短劍","1216":"雙刃短劍","1217":"雙刃短劍","1218":"雙刃短劍","1219":"長柄短劍","1220":"長柄短劍","1221":"長柄短劍","1222":"大馬士革短劍","1228":"戰鬥短劍","1234":"月靈短劍","1250":"拳刃","1252":"拳刃","1253":"拳刃","1254":"秘刃 闇嘯","1256":"冰靈拳刃","1258":"火靈拳刃","1261":"刺殺拳刃","1262":"洛奇的指甲","1265":"血拳刃","1277":"火靈拳刃","1301":"斧","1302":"斧","1304":"獸人斧","1309":"獸人斧","1351":"巨斧","1352":"巨斧","1355":"鋼斧","1370":"超重雙手斧","1377":"狂暴颶風斧","1401":"長戟","1402":"長戟","1405":"長矛","1407":"步兵長矛","1408":"步兵長矛","1409":"步兵長矛","1413":"剛尼爾長矛","1416":"Tjungkuletti","1452":"彎刃長矛","1460":"德瑞尹長戟","1461":"德瑞尹長戟","1466":"死神之鐮","1477":"妖怪的槍","1479":"妖怪的槍","1501":"木錘","1502":"木錘","1504":"鐵錘","1505":"鐵錘","1506":"鐵錘","1508":"粉碎錘","1511":"流星錘","1513":"日星錘","1517":"尖刃鐵錘","1518":"尖刃鐵錘","1519":"鏈錘","1524":"黃金之錘","1525":"秘銀長錘","1528":"聖錘 十字星","1530":"雷神之錘","1550":"書","1553":"水靈之書","1555":"火靈之書","1557":"預言錄","1558":"日記本","1601":"手杖","1602":"手杖","1604":"橡木魔杖","1607":"智慧魔杖","1610":"言靈魔杖","1612":"言靈魔杖","1613":"巫杖 魂咬","1648":"波爾多之杖","1663":"波爾多之杖","1701":"弓","1702":"弓","1704":"坎普茲弓","1707":"克羅伊特弓","1708":"克羅伊特弓","1710":"十字弓","1711":"十字弓","1718":"獵人之弓","1722":"貝利斯塔強弩","1724":"天龍之翼","1734":"獸人弓箭手之弓","1801":"虎爪拳套","1803":"鋼鐵拳套","1805":"賀勒拳套","1806":"賀勒拳套","1809":"龍爪拳套","1812":"鷹爪拳套","1813":"風靈拳套","1901":"小提琴","1905":"魯特琴","1909":"豎琴","1913":"電子吉他","1950":"鞭子","1954":"鋼鐵鞭子","1958":"幸運鞭子","1964":"秘鞭 眷戀","2101":"鐵盾","2102":"鐵盾","2103":"圓盾","2104":"圓盾","2107":"鏡盾","2108":"鏡盾","2110":"聖耀之盾","2114":"石製圓盾","2115":"巴基力亞鋼盾","2116":"天使之保護","2124":"刺針盾牌","2201":"太陽眼鏡","2203":"眼鏡","2205":"泳鏡","2206":"婚禮頭紗","2207":"花朵頭飾","2208":"紫蝶髮帶","2209":"紫蝶髮帶","2210":"髮箍","2211":"方頭巾","2212":"獨眼龍眼罩","2213":"貓耳髮圈","2214":"兔耳髮圈","2220":"漁夫帽","2221":"漁夫帽","2226":"無邊帽","2227":"無邊帽","2234":"后冠","2235":"王冠","2244":"紅蝶髮帶","2245":"紳士帽","2246":"黃金帽","2247":"回憶帽","2248":"牛仔帽","2250":"粉紗髮圈","2251":"神聖之帽","2252":"魔法帽","2253":"向日葵","2254":"天使髮圈","2255":"惡魔髮圈","2256":"山羊頭盔","2257":"獸角頭飾","2260":"迷你眼鏡","2262":"小丑鼻子","2263":"蘇洛面具","2264":"殭屍帽","2265":"Gangster Mask","2268":"煙斗","2270":"草葉","2272":"停止標誌頭飾","2274":"亡者髮箍","2275":"紅色頭巾","2276":"Eagle Eyes","2277":"護士帽","2280":"草帽","2282":"光環","2285":"蘋果頭飾","2286":"妖精長耳朵飾","2287":"海盜頭巾","2288":"整人面具","2289":"糞便帽","2291":"蝴蝶假面","2292":"鋼鐵面具","2296":"望遠鏡","2297":"哥布靈面具","2298":"觸角頭飾","2299":"獸人頭盔","2301":"棉襯衫","2302":"棉襯衫","2303":"皮製外套","2304":"皮製外套","2305":"冒險衣","2306":"冒險衣","2307":"大衣","2308":"大衣","2310":"長大衣","2311":"毛皮大衣","2314":"鋼鐵鎖子甲","2316":"鋼鐵鎧甲","2320":"西裝外套","2321":"絲質外袍","2322":"絲質外袍","2323":"聖職之袍","2324":"聖職之袍","2328":"木製鎧甲","2329":"木製鎧甲","2330":"緊身便衣","2333":"秘銀之衣","2335":"盜賊之衣","2336":"盜賊之衣","2337":"忍服 血櫻","2353":"奧丁的祝福","2355":"天使之守護","2357":"巴基力的鎧甲","2359":"忍服 血櫻","2367":"剪裁服裝","2399":"暴躁龍內衣","2401":"輕便鞋","2402":"輕便鞋","2403":"長靴","2404":"長靴","2405":"戰士長靴","2406":"戰士長靴","2410":"史雷普尼爾之靴","2411":"重靴","2418":"迪塔樂長靴","2419":"哥夫內軍靴","2420":"天使之降臨","2424":"防水長靴","2501":"連帽披肩","2502":"連帽披肩","2503":"披肩","2504":"披肩","2505":"斗篷","2506":"斗篷","2507":"伯爵斗篷","2509":"生存斗篷","2511":"邪骸戰士的斗篷","2515":"老鷹之翅膀","2526":"龍鱗外套","2527":"龍的呼吸","2553":"暴躁龍斗篷","2601":"力量戒指","2602":"智力耳環","2603":"體力項鏈","2604":"防禦手套","2605":"敏捷別針","2607":"髮夾","2608":"幸運珠鏈","2609":"骷髏戒指","2610":"金戒指","2611":"銀戒指","2612":"花戒指","2614":"永恆戒指","2615":"防禦戒指","2616":"潛能戒指","2617":"智慧手套","2619":"神射手套","2620":"怪盜戒指","2623":"體力項鏈","2625":"敏捷別針","2626":"幸運珠鏈","2627":"皮帶","2629":"雷神腰帶","2630":"女神頸鍊","2666":"希望之燈","2678":"火焰國王戒指","2679":"共鳴戒指","2700":"封印的紅色綢緞","2708":"中華手工藝品","2715":"骷髏戒指","2986":"蛇戒","5008":"花冠","5010":"印地安髮帶","5012":"學士帽","5013":"卡浩之角","5017":"骨製頭盔","5019":"海盜船長帽","5035":"波利帽","5038":"小惡魔帽","5046":"妖道帽","5062":"遮陽帽","5064":"變身樹葉","5087":"撲克臉面具","5088":"驚訝面具","5089":"生氣面具","5090":"哥布靈首領面具","5092":"修女的帽子","5098":"老虎面具","5113":"憤怒之嘴","5126":"摩菲斯的頭巾","5132":"天使波利帽子","5149":"銀色提阿拉","5167":"殭屍帽","5177":"獅子假面","5213":"兔女郎髮圈","5214":"月夜貓帽子","5252":"下垂的九尾狐","5254":"惡魔波利帽子","5255":"三層波利帽子","5285":"風車頭飾","5312":"哎喲泰雅霸王帽","5360":"修咖巴殷的黑貓耳朵","5364":"墨蛇君帽子","5366":"國王帽子","5367":"妖君帽","5370":"蘭花頭飾","5380":"魚頭帽子","5411":"白蛇帽子","5451":"黃金龍頭盔","5452":"白銀龍頭盔","5453":"青銅龍頭盔","5464":"素貞娃娃頭飾","5473":"螃蟹鉗髮夾","5498":"流浪之王頭盔","5504":"RO 五週年紀念頭紗","5508":"鯊魚帽子","5527":"瘋兔帽子","5528":"青蛙王子頭飾","5531":"寶寶龍帽子","5554":"章魚帽子","5678":"音符頭箍","5867":"睡貓","5870":"兔耳蛋殼帽","5911":"(服飾)皇家羽飾","6481":"神聖岩石碎片","6599":"福金之魂","6600":"霧尼之魂","7019":"傲慢之像","7058":"魔法鐵鏈","7164":"石榴桃","7308":"魔女藥水","7433":"大卷軸","7555":"Green Incense","7619":"濃縮鋁","7620":"濃縮神之金屬","9001":"波利寵物蛋","9002":"土波利寵物蛋","9003":"波波利寵物蛋","9004":"瘋兔寵物蛋","9005":"小雞寵物蛋","9009":"小野豬寵物蛋","9010":"沙漠幼狼寵物蛋","9011":"搖滾蝗蟲寵物蛋","9012":"魔菇寵物蛋","9013":"毒魔菇寵物蛋","9015":"貍貓寵物蛋","9018":"殭屍寵物蛋","9019":"土人寵物蛋","9020":"鬼女寵物蛋","9022":"小龍寵物蛋","9025":"妖道寵物蛋","9045":"白幽靈寵物蛋","9046":"哥布靈首領寵物蛋","9069":"波利之王寵物蛋","9088":"天使波利寵物蛋","9093":"妖君寵物蛋","9095":"九尾狐寵物蛋","9096":"狂暴月夜貓寵物蛋","9103":"樹精寵物蛋","9112":"月夜貓寵物蛋","9138":"吸血蝙蝠寵物蛋","9148":"Dark Lord Egg","9149":"蟻后寵物蛋","10003":"潛水頭盔","10005":"三色假髮","10007":"寵物髮帶","10008":"體罰棒","10011":"星星髮夾","10012":"寵物蛋殼帽","10013":"寵物書包","10014":"蝗蟲眼鏡","10015":"寵物圍兜兜","10016":"寵物鈴鐺","10017":"樹皮褲","10019":"紅色領巾","10020":"靈幻道士之劍","10023":"綠色福袋","10027":"寵物靈環","10028":"漂亮徽章","10031":"死亡之扣環","10040":"紅色鈴鐺項圈","11723":"綠色水晶碎片","12016":"移速變化藥水","12114":"火 肯貝特","12202":"力量料理","12203":"敏捷料理","12204":"智力料理","12205":"靈巧料理","12206":"幸運料理","12207":"體力料理","12215":"天使之賜福 10等級卷軸","12216":"加速術 10等級卷軸","12219":"風之步 10等級卷軸","12220":"速度激發Lv.5卷軸","12259":"幻想的靈藥","12279":"不死屬性卷軸","12299":"強效抗性藥水","12303":"水之祝福","12315":"祝福女神","13001":"天龍短劍","13006":"庫克力彎刀","13007":"破刃劍","13011":"阿修羅","13030":"天龍短劍","13046":"刺針短劍","13101":"六輪發手槍","13104":"加立遜手槍","13150":"布林其來福槍","13151":"風暴來福槍","13152":"風暴來福槍","13156":"守門霰彈槍","13160":"破壞者榴彈槍","13301":"風魔輪飛鏢","13303":"風魔熱火飛鏢","13420":"紅蓮劍","13435":"火靈之劍","18555":"龍將軍頭盔","18655":"蜻蜓單片眼鏡","18677":"嘴刁櫻花樹枝","18691":"昇天黑龍","18703":"草梗","18707":"食人花頭飾","18713":"猴子毛帽","18718":"玫瑰花髮圈","18725":"兔耳針織帽","18753":"肉粽帽子","18893":"龍之爪頭盔","19023":"女王聖甲蟲頭冠","19040":"竹葉帽子","19103":"古王的王冠","19465":"黃色櫻花帽","19998":"(服飾)龍龜帽","19999":"(服飾)大耳鼠帽","20033":"(服飾)道士冠","20081":"(服飾)金屬龍頭盔","20110":"(服飾)盤蜷蛇帽","20450":"(服飾)魅力牡丹頭飾","20490":"(服飾)浮華浪漫髮簪(藍)","20813":"生存斗篷","22682":"紅色水晶碎片","22847":"普隆德拉卷軸","25759":"綠龍魔珠","25761":"赤龍魔珠","25764":"銀龍魔珠","28560":"太極護符","31123":"(服飾)藍幽靈長帽","31766":"(服飾)大牡丹花髮飾","31798":"(服飾)貓熊寶貝","31799":"(服飾)北極熊髮箍","31865":"(服飾)日系公主波浪雙髮辮(紫)","49001":"嗜血狂戰士頭盔","49002":"嗜血狂戰士眼罩","49003":"嗜血狂戰士圍巾","400374":"善惡冠冕(盧恩龍爵)","400633":"(服飾)牡丹帽","400725":"(服飾)幽靈船的船長帽子","400745":"(服飾)神龍大俠帽","400919":"(服飾)花瓣兜帽","400965":"(服飾)神聖面紗","410212":"(服飾)深淵湖水龍寶寶","410229":"(服飾)蛇神的水晶","420225":"章魚腿","4001":"波利卡片","4002":"綠棉蟲卡片","4003":"蟲蛹卡片","4004":"土波利卡片","4006":"瘋兔卡片","4007":"大嘴鳥蛋卡片","4008":"小雞卡片","4009":"蒼蠅卡片","4010":"樹精卡片","4012":"盜蟲卵卡片","4014":"羅達蛙卡片","4015":"禿鷹卡片","4016":"盜蟲卡片","4017":"小野豬卡片","4019":"蜂兵卡片","4020":"吸血蝙蝠卡片","4021":"搖滾蝗蟲卡片","4022":"魔菇卡片","4023":"沙漠幼狼卡片","4024":"漂浮蟲卡片","4025":"邪骸戰士卡片","4026":"浮勒盜蟲卡片","4027":"庫克雷卡片","4028":"白鼠卡片","4029":"狼卡片","4030":"曼陀蘿魔花卡片","4033":"波波利卡片","4034":"森靈卡片","4035":"海葵卡片","4037":"青蛇卡片","4038":"腐屍卡片","4040":"克瑞米卡片","4041":"可可卡片","4044":"狸貓卡片","4047":"幽靈波利卡片","4048":"毒魔菇卡片","4049":"螃蟹卡片","4052":"長老樹精卡片","4054":"天使波利卡片","4055":"水母卡片","4060":"哥布靈卡片","4061":"卡那多斯卡片","4066":"獸人戰士卡片","4069":"紅蝙蝠卡片","4073":"邪骸海盜卡片","4074":"大腳熊卡片","4075":"毒蜘蛛卡片","4077":"劍魚卡片","4079":"Mantis Card","4080":"食人花卡片","4084":"氣泡蟲卡片","4085":"邪骸獸人卡片","4086":"邪骸士兵卡片","4089":"異變魚卡片","4090":"殭屍卡片","4091":"犬妖卡片","4093":"人魚卡片","4094":"邪骸弓箭手卡片","4095":"烏賊卡片","4098":"土人卡片","4100":"鬼女卡片","4102":"白幽靈卡片","4103":"鬼火卡片","4110":"Ghoul Card","4111":"海神卡片","4114":"巨蜈蚣卡片","4115":"吸血蝙蝠卡片","4117":"Side Winder Card","4118":"地小龍卡片","4120":"天小龍卡片","4123":"虎王卡片","4125":"狄奧斯卡片","4128":"黃金蟲卡片","4129":"Baphomet Jr. Card","4131":"月夜貓卡片","4136":"Khalitzburg Card","4137":"海盜之王卡片","4140":"Abysmal Knight Card","4143":"獸人英雄卡片","4144":"俄塞里斯卡片","4146":"Maya Card","4147":"巴風特卡片","4155":"哥布靈首領卡片","4156":"蒸汽哥布靈卡片","4157":"哥布靈弓箭手卡片","4159":"九尾狐卡片","4168":"黑暗之王卡片","4172":"紙妖卡片","4174":"惡魔波利卡片","4178":"刺尾蜻蜓卡片","4179":"龍蠅卡片","4183":"流浪之狼卡片","4190":"Wraith Card","4195":"群葉貓卡片","4197":"波利之王卡片","4199":"人魚士兵卡片","4210":"邪骸浪人卡片","4211":"蝗蟲之王卡片","4212":"妖道卡片","4217":"猴桃木卡片","4221":"邪骸戰士長卡片","4224":"Stem Worm Card","4225":"石砲火樹卡片","4227":"彈簧兔卡片","4239":"鐵蠍卡片","4255":"Orc Lady Card","4256":"Orc Archer Card","4259":"機木人卡片","4266":"藍瘋兔卡片","4283":"將軍魔碑卡片","4287":"釣魚河童卡片","4290":"狂暴月夜貓卡片","4291":"犬妖首領卡片","4292":"弓箭犬妖卡片","4296":"藍鼠卡片","4301":"Killer Mantis Card","4306":"蛙王卡片","4314":"梅納海葵卡片","4322":"High Orc Card","4328":"妖君卡片","4330":"墨蛇君卡片","4372":"白素貞卡片","4375":"Orc Baby Card","4524":"大腳龍蝦卡片","4525":"魔鬼大烏賊卡片","300297":"哥布靈王卡片","4113":"Marionette Card","4122":"Deviruchi Card","4127":"Nightmare Card","4166":"Nightmare Terror Card","4204":"Mini Demon Card","4142":"Doppelganger Card","4313":"Punk Card","4185":"Rideword Card","4299":"Clock Card","4244":"Alarm Card","4251":"Elder Card","4626":"Angry Clock Card","4229":"Clock Tower Manager Card","4625":"Timeholder Card"};
const itemName = id => {
  if (ITEM_NAMES[id]) return ITEM_NAMES[id];
  if (id >= 900000) {
    const grade = id % 10, baseId = 4000 + Math.floor((id - 900000) / 10);
    if (ITEM_NAMES[baseId] && grade >= 1 && grade <= 5) {
      return `${ITEM_NAMES[baseId]} 改${grade}`;
    }
  }
  return `物品 ${id}`;
};
const PRESET_CARDS = [4001, 4003, 4004, 4115, 4168];
// Chapter 2 grade cards: variant id formula shared with standalone-chapter2.js.
const cardVariantId = (baseId, grade) =>
  grade === 0 ? baseId : 900000 + (baseId - 4000) * 10 + grade;
const PRESET_CARD_OPTIONS = PRESET_CARDS.flatMap(baseId =>
  [0, 1, 2, 3, 4, 5].map(grade => cardVariantId(baseId, grade)));
const AFFIX_STATS = ["str", "agi", "vit", "int", "dex", "luk",
  "basic", "cd", "skill"];

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const readAccount = () => {
  const account = readJson(ACCOUNT_KEY, {});
  account.inventory = Array.isArray(account.inventory) ? account.inventory : [];
  account.cards ??= {};
  account.materials ??= {};
  return account;
};
const panelStyle = [
  "position:fixed", "left:1em", "top:1em", "z-index:9999",
  "color:#fff7e6", "background:rgba(43,30,18,.94)",
  "border:1px solid rgba(255,205,120,.8)", "border-radius:12px",
  "padding:.6em .8em", "font:600 13px/1.7 system-ui,sans-serif",
  "text-shadow:0 1px 2px #000", "max-width:19em",
  "max-height:92vh", "overflow:auto",
].join(";");
const btnStyle = [
  "color:#fff7e6", "background:rgba(120,72,30,.9)",
  "border:1px solid rgba(255,205,120,.7)", "border-radius:8px",
  "padding:.15em .55em", "font:700 13px/1.5 system-ui,sans-serif",
  "cursor:pointer",
].join(";");
const inputStyle = "width:5.2em";

export const puddingGrant = {
  id: "pudding-grant",
  apiVersion: 1,
  hooks: {
    ready() {
      const panel = document.createElement("div");
      panel.id = "pudding-grant-panel";
      panel.style.cssText = panelStyle;
      const num = (id, value, min = 0) =>
        `<input id="${id}" type="number" value="${value}" min="${min}" style="${inputStyle}">`;
      const sel = (id, options, selected) =>
        `<select id="${id}">` + options.map(([value, label]) =>
          `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`)
          .join("") + "</select>";
      const counts = [1, 3, 5, 10, 20, 50, 100].map(n => [n, `${n} 件`]);
      const tiers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, `T${n}`]).concat([[11, "T11（第五章）"]]);
      const qualities = [0, 1, 2, 3, 4, 5].map(n => [n, `品質${n}`]);
      const refines = Array.from({ length: 11 }, (_, n) => [n, `+${n}`]);
      const affixValues = [1, 2, 3, 5, 10, 20, 50, 99].map(n => [n, `+${n}`])
        .concat([0.05, 0.1, 0.15, 0.2, 0.5].map(n => [n, `${n * 100}%`]));
      const cardOptions = [[0, "空"]]
        .concat(PRESET_CARD_OPTIONS.map(id => [id, itemName(id)]));
      panel.innerHTML =
        '<button type="button" id="pg-toggle">🍮 創造 MOD（點開）</button>' +
        '<div id="pg-body" style="display:none;flex-direction:column;gap:.3em">' +
        "<b>裝備生成</b>" +
        '<label>種類 <select id="pg-item">' +
        PRESET_ITEMS.map(id =>
          `<option value="${id}">${itemName(id)}</option>`).join("") +
        '</select></label>' +
        `<label>自訂 itemId ${num("pg-item-custom", 0)}（0=用上面）</label>` +
        `<label>數量 ${sel("pg-count", counts, 1)} 階級 ${sel("pg-tier", tiers, 4)}</label>` +
        `<label>品質 ${sel("pg-quality", qualities, 4)} 精煉 ${sel("pg-refine", refines, 0)}</label>` +
        '<label>附帶詞條 <select id="pg-affix-stat">' +
        '<option value="">無</option>' +
        AFFIX_STATS.map(stat => `<option value="${stat}">${stat}</option>`).join("") +
        `</select> 數值 ${sel("pg-affix-value", affixValues, 10)}</label>` +
        '<button type="button" id="pg-create">生成裝備</button>' +
        '<button type="button" id="pg-quick">快速：100 件裝備＋1000 萬卡普拉</button>' +
        '<button type="button" id="pg-clear">清除測試裝備</button>' +
        "<b>裝備修改</b>" +
        '<label>選擇裝備 <select id="pg-edit-item" style="max-width:16em"></select></label>' +
        '<button type="button" id="pg-refresh-items">重新整理裝備清單</button>' +
        `<label>精煉 ${sel("pg-edit-refine", refines, 10)} 品質 ${sel("pg-edit-quality", qualities, 4)}` +
        ` 階級 ${sel("pg-edit-tier", tiers, 4)}</label>` +
        '<button type="button" id="pg-apply-gear">套用精煉/品質/階級</button>' +
        '<label>詞條 <select id="pg-edit-stat">' +
        AFFIX_STATS.map(stat => `<option value="${stat}">${stat}</option>`).join("") +
        `</select> 數值 ${sel("pg-edit-value", affixValues, 10)}</label>` +
        '<label>技能詞條用 skill id <input id="pg-edit-skill" type="text" placeholder="bash" style="width:7em"></label>' +
        '<button type="button" id="pg-add-affix">新增詞條到所選裝備</button>' +
        '<button type="button" id="pg-clear-affix">清空所選裝備詞條</button>' +
        `<label>卡片插槽 ${sel("pg-card1", cardOptions, 0)} ${sel("pg-card2", cardOptions, 0)} ${sel("pg-card3", cardOptions, 0)}</label>` +
        '<button type="button" id="pg-apply-cards">套用卡片插槽</button>' +
        '<button type="button" id="pg-duplicate">複製所選裝備</button>' +
        '<button type="button" id="pg-delete">刪除所選裝備</button>' +
        "<b>金錢與材料</b>" +
        `<label>卡普拉點數 +${sel("pg-kafra", [[100000,"10萬"],[1000000,"100萬"],[10000000,"1000萬"],[100000000,"1億"]], 10000000)}</label>` +
        '<button type="button" id="pg-add-kafra">增加卡普拉</button>' +
        `<label>粉塵 dust +${sel("pg-dust", [100,1000,10000,100000].map(n=>[n,n]), 10000)}</label>` +
        '<button type="button" id="pg-add-dust">增加粉塵</button>' +
        `<label>每種礦石 +${sel("pg-ore", [50,100,500,1000].map(n=>[n,n]), 500)}</label>` +
        '<button type="button" id="pg-add-ore">增加全部礦石</button>' +
        `<label>卡片 ${sel("pg-card-id", PRESET_CARD_OPTIONS.map(id=>[id,itemName(id)]), 4001)} 數量 +${sel("pg-card-count", [1,5,10,50,100].map(n=>[n,n]), 10)}</label>` +
        '<button type="button" id="pg-add-card">增加卡片</button>' +
        '<label><input type="checkbox" id="pg-reload" checked> 套用後自動重新整理</label>' +
        '<span id="pg-status"></span>' +
        "</div>";
      for (const button of panel.querySelectorAll("button")) {
        button.style.cssText = btnStyle;
      }
      document.body.append(panel);

      const $ = id => panel.querySelector(`#${id}`);
      const val = id => Number($(id).value) || 0;
      const status = text => { $("pg-status").textContent = text; };
      const save = account => {
        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
        if ($("pg-reload").checked) {
          status("已套用，重新整理中…");
          setTimeout(() => location.reload(), 500);
        } else {
          status("已寫入存檔（未重新整理，遊玩前請手動重新整理）");
          refreshLists();
        }
      };
      const twoClick = (button, label, run) => {
        let armed = false;
        button.addEventListener("click", () => {
          if (!armed) {
            armed = true;
            button.textContent = `確定${label}？再點一次`;
            setTimeout(() => { armed = false; }, 15000);
            return;
          }
          armed = false;
          run();
        });
      };

      function refreshLists() {
        const account = readAccount();
        $("pg-edit-item").innerHTML = account.inventory.map((item, index) =>
          `<option value="${index}">#${index} +${item.refine ?? 0} ` +
          `${itemName(item.itemId)} T${item.tier ?? "-"} ` +
          `Q${item.quality ?? "-"} 詞條${item.affixes?.length ?? 0} ` +
          `(${item.itemId})</option>`).join("");
      }
      const pickedItem = account =>
        account.inventory[Number($("pg-edit-item").value)];

      $("pg-toggle").addEventListener("click", () => {
        const body = $("pg-body");
        const open = body.style.display === "none";
        body.style.display = open ? "flex" : "none";
        $("pg-toggle").textContent = open ? "🍮 創造 MOD（點收合）" : "🍮 創造 MOD（點開）";
        if (open) refreshLists();
      });

      const makeGear = (itemId, tier, quality, refine, affixes) => ({
        uid: `pudding-test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        itemId, tier, quality, refine, affixes, cards: [null, null, null],
      });
      $("pg-create").addEventListener("click", () => {
        const account = readAccount();
        const itemId = val("pg-item-custom") || Number($("pg-item").value);
        const stat = $("pg-affix-stat").value;
        const affixes = stat
          ? [{ stat, value: val("pg-affix-value") }] : [];
        for (let i = 0; i < Math.max(1, val("pg-count")); i += 1) {
          account.inventory.push(makeGear(itemId, val("pg-tier"),
            val("pg-quality"), val("pg-refine"), structuredClone(affixes)));
        }
        save(account);
      });
      twoClick($("pg-quick"), "生成", () => {
        const account = readAccount();
        account.kafra = (Number(account.kafra) || 0) + 10_000_000;
        const ids = [1105, 1163, 2404];
        for (let i = 0; i < 100; i += 1) {
          account.inventory.push(makeGear(ids[i % ids.length],
            (i % 4) + 1, 3, 0, []));
        }
        save(account);
      });
      twoClick($("pg-clear"), "清除", () => {
        const account = readAccount();
        account.inventory = account.inventory
          .filter(item => !String(item.uid).startsWith("pudding-test-"));
        save(account);
      });

      $("pg-refresh-items").addEventListener("click", refreshLists);
      $("pg-apply-gear").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        item.refine = val("pg-edit-refine");
        item.quality = val("pg-edit-quality");
        item.tier = val("pg-edit-tier");
        save(account);
      });
      $("pg-add-affix").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        const stat = $("pg-edit-stat").value;
        const affix = { stat, value: val("pg-edit-value") };
        if (stat === "skill") affix.skill = $("pg-edit-skill").value || "bash";
        item.affixes = [...(item.affixes ?? []), affix];
        save(account);
      });
      $("pg-clear-affix").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        item.affixes = [];
        save(account);
      });
      $("pg-apply-cards").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        item.cards = [val("pg-card1") || null, val("pg-card2") || null,
          val("pg-card3") || null];
        save(account);
      });
      $("pg-duplicate").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        const copy = structuredClone(item);
        copy.uid = `pudding-test-${Date.now()}-copy`;
        account.inventory.push(copy);
        save(account);
      });
      twoClick($("pg-delete"), "刪除", () => {
        const account = readAccount();
        account.inventory.splice(Number($("pg-edit-item").value), 1);
        save(account);
      });

      $("pg-add-kafra").addEventListener("click", () => {
        const account = readAccount();
        account.kafra = (Number(account.kafra) || 0) + val("pg-kafra");
        save(account);
      });
      $("pg-add-dust").addEventListener("click", () => {
        const account = readAccount();
        account.dust = (Number(account.dust) || 0) + val("pg-dust");
        save(account);
      });
      $("pg-add-ore").addEventListener("click", () => {
        const account = readAccount();
        for (const [id] of ORES) {
          account.materials[id] = (account.materials[id] || 0) + val("pg-ore");
        }
        save(account);
      });
      $("pg-add-card").addEventListener("click", () => {
        const account = readAccount();
        const id = val("pg-card-id");
        account.cards[id] = (account.cards[id] || 0) + val("pg-card-count");
        save(account);
      });

      refreshLists();
      return () => panel.remove();
    },
  },
};
