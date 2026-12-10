# 七位红颜专属支线（下篇 · 四宗红颜：谢扶光、裴疏影、云清洛、慕容绯）

> **对应代码映射**：`src/games/wendao-hongchen/data/events.ts`（`type: 'romance'`）  
> **设计规范**：延续上篇电影级剧本密度，完整展开沧溟蜃楼谢扶光、烬火锻庭裴疏影、幽微斋云清洛、绯月魔宫慕容绯各自 3 阶段专属支线，深度回收四人的 `secretHook`。

---

## 四、谢扶光（`xie_fuguang`）· 蜃海棋局的破局者

### 阶段 1 · 云崖夜市 VIP 黑金卡商业风暴（`bond_xie_01`）
```yaml
id: bond_xie_01
type: romance
characterId: xie_fuguang
location: mirage_treasure_hall
conditions:
  minRelation: { xie_fuguang: 20 }
onTriggerFlags: { xie_bond_1_done: true }
```
1. `[xie_fuguang | happy | hidePortrait: true | speakerLabel: "蜃楼珍宝阁 · 贵宾雅间"]`  
   刚踏进蜃楼珍宝阁三楼雅间，便见整张紫檀木长桌上堆满了闪闪发光的中品灵石与烫金账簿！谢扶光斜倚在软榻上，一双明艳凤眸笑得弯如新月，见你进来直接一挥玉骨折扇：“小财神，快来看看咱们联手掀起的九霄商业奇迹！”
2. `[xie_fuguang | happy]`  
   “照你教的那套‘充一千灵石赠尊贵 VIP 黑金卡 + 消费积分享限量原石盲盒 + 好友砍一刀免运费’组合拳，昨夜整条云崖夜市从街头排到街尾！珍宝阁一晚上的流水顶得上过去整整三个月！”
3. `[xie_fuguang | happy]`  
   她忍俊不禁地掩唇轻笑：“最逗的是，太素观星阁那位天天喊着勤俭节约的顾长风长老，今早居然戴着斗笠偷偷摸摸跑来办了张黑金卡，还顺手抽了三发赌石盲盒！”
- **抉择分支**：
  - **壹（`alignmentKey: cunning`, `relationBonus: +9`）**：“这才哪到哪！等咱们把会员积分打通到烬火锻庭修兵器、幽微斋算卦，那才叫真正的九霄跨宗商业帝国！”
    - `[xie_fuguang | happy]` 谢扶光拍案叫绝，纤手一推，将一只沉甸甸的紫玉储物袋推到你面前：“好大的魄力！姐姐这辈子最欣赏有野心又有脑子的聪明人。这三成干股分红先算你的，以后沧溟商盟的半壁江山，咱们联手打下来！”
  - **贰（`alignmentKey: romantic`, `relationBonus: +9`）**：“灵石确实好赚，不过能看到谢大掌柜卸下防备笑得这么开心，比赚一万块灵石都划算。”
    - `[xie_fuguang | shy]` 谢扶光摇扇的动作猛地一慢，凤眸里掠过一丝罕见的动容。她轻哼一声用扇面遮住泛红的唇角：“年纪不大，偏偏句句都能戳进人心窝子里……真不怕姐姐把你扣在珍宝阁，当一辈子压寨二当家？”

---

### 阶段 2 · 听潮茶寮的暗涌：祭品宿命与虚伪婚约（`bond_xie_02`）
```yaml
id: bond_xie_02
type: romance
characterId: xie_fuguang
location: tingchao_teahouse
conditions:
  minRelation: { xie_fuguang: 45 }
  requiredFlags: [xie_bond_1_done]
onTriggerFlags: { xie_bond_2_done: true, knows_xie_secret: true }
```
1. `[xie_fuguang | worried | hidePortrait: true | speakerLabel: "听潮茶寮 · 临崖冷月"]`  
   海风呼啸，浪涛拍崖。深夜的听潮茶寮早已打烊，唯有临海露台孤零零点着一盏防风灯。谢扶光独自倚栏独酌，平日里滴水不漏的妩媚假面尽数褪去，绛紫云纱在夜风中显得格外单薄落寞。
2. `[xie_fuguang | neutral]`  
   听见你的脚步声，她并未回头，只淡淡斟满第二杯烈酒：“九娘把沧溟本宗刚刚加急送来的长老密令交给我了。想听听沧溟蜃楼的‘尊贵少主’值多少钱吗？”
3. `[xie_fuguang | angry]`  
   她猛地仰头饮尽杯中酒，冷笑一声，眼中燃起压抑多年的寒意：“大长老下令，命我三日内交出云崖夜市全部财权，回本宗履行与萧沉那个笑里藏刀的伪君子的家族婚约——不仅如此，九娘偷偷打听到，大长老真正的打算，是在星潮大潮日用我这具天生雾隐灵体作活祭，去强行修补沧溟破损的【蜃海星仪】！”
4. `[xie_fuguang | worried]`  
   她转过身，月光映着她微红的眼尾，一向掌控全局的她第一次流露出近乎孤注一掷的脆弱：“外人只道我谢扶光八面玲珑、算无遗策，其实在那群老家伙眼里，我不过是一枚养肥了随时能丢进火坑的棋子。小道友，这趟浑水牵扯到沧溟化神长老，你现在抽身回太素，还来得及。”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +14`）**：大步上前夺过她手里的酒壶，牢牢握住她冰凉的手指直视她：“抽身？我这人最护短，也最讨厌别人欺负我的人。大长老想拿你当棋子下棋，咱俩就把他的棋盘连桌子一块儿掀翻！”
    - `[xie_fuguang | shy]` 谢扶光呼吸骤然一滞。她从未想过，在这个处处讲利益交换的修仙界，竟真有人愿意为了她硬刚沧溟本宗长老！她眸中瞬间绽放出炽烈如火的光芒，反手十指紧扣握住你：“……好！既然小道友敢陪姐姐疯这一回，我谢扶光这条命，连同这颗心，全都押在你身上了！”
  - **贰（`alignmentKey: cunning`, `relationBonus: +11`）**：“掀翻大长老未必非要拼命！萧沉勾结劫修的罪证在我们手里，加上夜市九成商会的财权都在你手上——咱们完全可以召开沧溟长老院股东大会，反向罢免大长老！”
    - `[xie_fuguang | happy]` 谢扶光愣了半秒，随即放声大笑，眼底阴霾一扫而空：“用资本和实权把老古董踢出长老会？哈哈哈！不愧是我的小财神，姐姐听你的，咱们干票大的！”

---

### 阶段 3 · 执扇江湖：沧溟新主（`bond_xie_03`）
```yaml
id: bond_xie_03
type: romance
characterId: xie_fuguang
location: mirage_treasure_hall
conditions:
  minRelation: { xie_fuguang: 70 }
  requiredFlags: [xie_bond_2_done]
onTriggerFlags: { xie_heart_unlocked: true }
```
1. `[xie_fuguang | happy | hidePortrait: true | speakerLabel: "沧溟浮舟 · 月下清风"]`  
   随着萧沉阴谋败露、夜市商盟集体倒戈，沧溟大长老被迫交出星仪大权闭关思过，谢扶光以雷霆手段正式执掌雾隐楼与沧溟商盟新规！
2. `[xie_fuguang | shy]`  
   庆功夜宴散去，她拉着你溜上停泊在云海边缘的月下浮舟。没有账本，没有算计，也没有勾心斗角。谢扶光收起从不离身的玉骨折扇，轻轻将脑袋靠在你肩头，声音慵懒而温柔：“以前总觉得江湖太大、人心太冷，一个人走着很累。”
3. `[xie_fuguang | happy]`  
   “现在不一样了。等星潮彻底平息，咱们丢下账房和长老，乘着这艘浮舟去把九霄三千海市挨个逛一遍，好不好？”

---

## 五、裴疏影（`pei_shuying`）· 烬火锻庭的重燃之焰

### 阶段 1 · RGB 七彩跑马灯重剑黑科技（`bond_pei_01`）
```yaml
id: bond_pei_01
type: romance
characterId: pei_shuying
location: bailian_sword_stage
conditions:
  minRelation: { pei_shuying: 20 }
onTriggerFlags: { pei_bond_1_done: true }
```
1. `[pei_shuying | happy | hidePortrait: true | speakerLabel: "百炼试剑台 · 火花四溅"]`  
   西南赤谷百炼试剑台上热浪滚滚。红衣高马尾的裴疏影一记霸道重劈将三尺厚的测试玄铁桩斩成两截，豪爽地抹了把额头汗珠，回头冲你挑眉大笑：“喂！听说你在太素观星阁跟人吹牛，说能给本小姐这把玄铁重剑设计一种‘挥剑自带七彩神光’的锻造黑科技？今天正好试剑，快说来听听！”
2. `[pei_shuying | surprised | hidePortrait: true | speakerLabel: "你的魔改方案"]`  
   你一脸严肃地掏出草图：“这叫**【RGB 电竞跑马灯星纹】**！在剑脊嵌入三色聚光晶石，平时待机是呼吸灯效果，一旦挥剑斩击，按连击速度自动切换烈焰红、紫霄紫、炫彩霓虹七色光浪——不仅帅出天际，夜战还能当闪光弹直接晃瞎敌人双眼！”
3. `[pei_shuying | happy]`  
   裴疏影愣了整整三秒，脑补了一下自己挥舞七彩霓虹大宝剑砍翻妖兽的拉风画面，猛地一拍大腿放声大笑：“听着离谱得要命……但怎么觉得帅爆了啊！！走！别练了，跟我去赤炎锻魂殿开炉试试！”
- **抉择分支**：
  - **壹（`alignmentKey: cunning`, `relationBonus: +9`）**：“再配个苏晚星的声控阵纹，你一喊大招名字剑身就自动爆灯配音，保证全九霄回头率百分百！”
    - `[pei_shuying | happy]` 裴疏影两眼放光：“好主意！回头让我哥裴烈也眼馋死！以后你就是我烬火锻庭的荣誉首席设计师了！”
  - **贰（`alignmentKey: romantic`, `relationBonus: +9`）**：“其实加不加发光阵纹都无所谓，疏影红衣执剑的样子，本来就已经是九霄最耀眼的风景了。”
    - `[pei_shuying | shy]` 飒爽大小姐瞬间被这记直球击沉，耳根红得比赤谷熔岩还烫，手忙脚乱把百斤重剑扛上肩头掩饰：“少、少在试剑台说这种肉麻话！打完这架请我喝三坛烈酒再说！”

---

### 阶段 2 · 熄灭的地火与傲娇大小姐的隐忍（`bond_pei_02`）
```yaml
id: bond_pei_02
type: romance
characterId: pei_shuying
location: jinhuo_forge_hall
conditions:
  minRelation: { pei_shuying: 45 }
  requiredFlags: [pei_bond_1_done]
onTriggerFlags: { pei_bond_2_done: true, knows_pei_secret: true }
```
1. `[pei_shuying | worried | hidePortrait: true | speakerLabel: "赤炎锻魂殿 · 炉火渐微"]`  
   你提着两坛好酒来赤炎锻魂殿找裴疏影商量新剑图纸，却意外发现平日里热浪逼人、熔岩奔涌的巨型炼器神殿，此刻竟然冷清得透出一股刺骨寒意！正中央那座号称“百年不熄”的祖传星炉，火苗已黯淡得只剩最后一点残红。
2. `[pei_shuying | worried]`  
   裴疏影独自坐在冰冷的青石锻台边，红衣垂落，脚边摆着一坛一滴未动的烈酒。听见脚步声，她迅速抹了把眼角，勉强扯出一抹僵硬的笑：“哟，怎么不打招呼就进来了？本小姐……只是嫌今天太热，把炉火调小了点。”
3. `[pei_shuying | worried]`  
   你在她身旁坐下，沉默地帮她拍开酒坛封泥。在温和的沉默中，这位从来只肯逞强的红衣大小姐终于卸下盔甲，低声坦白：“……别笑话我。我前阵子天天摆出趾高气昂的样子去太素观星阁讨要百年星铁旧契，其实是因为烬火锻庭的地脉快彻底枯竭了。”
4. `[pei_shuying | angry]`  
   “我哥裴烈天天在东荒险境拼命找矿，身上全是暗伤；我也快守不住祖宗传下来的百炼星炉了……可我怕一低头求太素帮忙，别人就会看轻我们烬火锻庭，以为我们没落了……”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +14`）**：举起酒坛与她重重一碰，笑着看进她眼底：“在别人面前你想怎么傲气都行，但在我面前，永远不用一个人硬撑。太素星盘和玄冥蛟晶都能导引地火，咱们一起把这座百年炉火烧得比以前更旺！”
    - `[pei_shuying | shy]` 裴疏影眼眶瞬间通红，狠狠仰头灌了一大口烈酒，随即用力捶了下你的肩膀，声音带着鼻音却满是暖意：“……行！你小子说话算话！那这辈子本小姐就赖上你了，以后不许嫌我脾气爆、酒量大！”
  - **贰（`alignmentKey: righteous`, `relationBonus: +11`）**：“星铁旧契本就是四宗同舟共济的誓约，根本不是低头求人！我这就联系太素真人和苏晚星，用星阵导流帮锻庭重接灵脉！”
    - `[pei_shuying | happy]` 她长舒一口憋了数月的闷气，重新焕发出耀眼的英气：“好！这份天大的恩情，我裴疏影和整个烬火锻庭记一辈子！”

---

### 阶段 3 · 熔炉双刃：问道与红尘（`bond_pei_03`）
```yaml
id: bond_pei_03
type: romance
characterId: pei_shuying
location: jinhuo_forge_hall
conditions:
  minRelation: { pei_shuying: 70 }
  requiredFlags: [pei_bond_2_done]
onTriggerFlags: { pei_heart_unlocked: true }
```
1. `[pei_shuying | happy | hidePortrait: true | speakerLabel: "赤炎锻魂殿 · 烈焰冲霄"]`  
   随着玄冥蛟晶投入炉心与太素星辉导流接入，沉寂多时的百年星炉轰然爆发出万丈赤金烈焰，整座赤谷重现往日鼎盛辉煌！
2. `[pei_shuying | happy]`  
   火光映照着裴疏影明艳肆意的笑颜。她双手捧出一对刚刚淬火出炉、剑身流转着星辰霓虹阵纹的绝世星铁双剑，郑重将其中一柄递到你掌心：“左边这柄归你，叫【红尘】；右边这柄归我，叫【问道】！不仅真给你加上了发光阵纹，还灌注了本小姐三成剑魂！”
3. `[pei_shuying | shy]`  
   她傲娇地扬起下巴，耳尖却在火光下悄悄透红：“以后在九霄浮洲，谁敢欺负你，先问过本小姐手里的重剑答不答应！”

---

## 六、云清洛（`yun_qingluo`）· 逆转燃命死卦的变数

### 阶段 1 · 星盘连不上股市与热搜（`bond_yun_01`）
```yaml
id: bond_yun_01
type: romance
characterId: yun_qingluo
location: youwei_star_pavilion
conditions:
  minRelation: { yun_qingluo: 20 }
onTriggerFlags: { yun_bond_1_done: true }
```
1. `[yun_qingluo | happy | hidePortrait: true | speakerLabel: "幽微斋 · 水镜观星秘阁"]`  
   北境幽微斋隐于云雾古松之间，观星秘阁地面是一面澄澈如镜的天然灵泉，完美倒映着漫天星河。云清洛素纱赤足轻立水镜边缘，手捧青铜星仪，安静得像一幅水墨仙画。
2. `[yun_qingluo | surprised]`  
   你陪她看了一会儿星星，忍不住犯了现代人的好奇病：“清洛仙子，你这青铜星仪这么厉害，能不能帮我连一下我老家的网络热搜，顺便看看今天大 A 股市涨了还是跌了？”
3. `[yun_qingluo | surprised]`  
   万万没想到，极其认真的司命圣女居然真的纤指轻拨了三圈星环，凝神细看片刻后歪了歪头，满脸纯真疑惑：“‘股市’是东荒之外哪一座仙洲的灵脉呀？怎么我方才起卦感应过去，卦象里一片幽幽绿光、哀鸿遍野……呀，道友，你的脸色怎么突然变得这么苍白？”
4. `[yun_qingluo | happy | hidePortrait: true | speakerLabel: "你的惨痛回忆"]`  
   你捂着心口差点一口老血喷出来：“停停停！别算了仙子！连修仙界星仪都算出一片绿光，看来我老家那点股票真是彻底套牢了！”
- **抉择分支**：
  - **壹（`alignmentKey: cunning`, `relationBonus: +9`）**：“股市就算了，仙子快帮我算算这周末去云崖赌石坊，哪块原石里藏着太古星髓！”
    - `[yun_qingluo | happy]` 云清洛终于明白你在逗她玩，忍不住掩唇轻笑，清冷的眉眼弯出极其动人的弧度：“师门有训，天机星仪不可泄于坊市赌局。不过……若你今夜肯留下来多给我讲几个你老家的星座故事，下山前我可以悄悄指点你今日财位方向。”
  - **贰（`alignmentKey: romantic`, `relationBonus: +9`）**：“管它股市红不红，只要能陪清洛仙子一起看这片星河，我的人生就已经天天涨停板了。”
    - `[yun_qingluo | shy]` 水镜星光轻晃，映出云清洛骤然染红的双颊。她轻轻垂眸，指尖无意识地摩挲着青铜星仪边缘：“虽仍不甚明白‘涨停板’是何意……但听你的语气，定是世间极欢喜、极圆满的事吧。”

---

### 阶段 2 · 墨影藏经楼的百年死卦（`bond_yun_02`）
```yaml
id: bond_yun_02
type: romance
characterId: yun_qingluo
location: moying_library
conditions:
  minRelation: { yun_qingluo: 45 }
  requiredFlags: [yun_bond_1_done]
onTriggerFlags: { yun_bond_2_done: true, knows_yun_secret: true }
```
1. `[mo_xuanzi | neutral | hidePortrait: true | speakerLabel: "墨影藏经楼 · 残酷命书"]`  
   你在墨影藏经楼帮白芷查找星陨古籍时，一向神出鬼没的幽微斋游方卦师墨玄子突然现身，意味深长地留下一卷封着血印的古玉册：“太素小子，你既与我清洛师妹走得这么近，有些幽微斋的规矩，还是早些看清为好。”
2. `[yun_qingluo | worried | hidePortrait: true | speakerLabel: "触目惊心的真相"]`  
   展开玉册的刹那，你如坠冰窟——幽微斋历代【司命圣女】，自诞生起便与天机星仪绑定。每逢百年星潮大潮日，掌教皆须命圣女**燃尽自身全部寿元与神魂**作为引子，强行推演天机以保幽微斋万年不倒！而这一代的献祭名录上，赫然写着三个字：**云清洛**！
3. `[yun_qingluo | worried]`  
   你冲回观星秘阁时，云清洛正静静立在孤灯下。看见你手里攥得发皱的血印玉册，她并未惊慌，只是露出一抹温柔得令人心碎的淡笑：“墨玄子师兄……终究还是给你看了。”
4. `[yun_qingluo | worried]`  
   “我自六岁被选入幽微斋起，便知道自己注定活不过这次星潮，从前从未怨过天命。只是……”她眼角滑落一滴晶莹清泪，声音轻得几乎被风吹散，“自从在卦象里看见你这个毫无轨迹的‘无命变数’，我第一次生出了不该有的私心——我不想燃命成灰，我想活下去，想和你一起看看卦象之外的明天。”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +14`）**：当着她的面将血印命书折成两半，牢牢牵住她冰凉纤细的手：“什么狗屁燃命死卦，我撕了它！既然我是天道算不到的天外变数，那我就亲手替你把这贼老天的命盘改写！”
    - `[yun_qingluo | shy]` 云清洛怔怔看着断成两截的命书，又抬头望进你炽热坚定的眼眸，积攒了十八年的孤寂瞬间土崩瓦解。她反手用力回握住你的掌心，泪中带笑：“……那请你一定抓紧我的手，无论发生什么，都不要放开。”
  - **贰（`alignmentKey: righteous`, `relationBonus: +11`）**：“拿弟子的命换天机算什么狗屁名门正派！只要我们抢在星潮前重铸太素星盘，根本不需要燃命推演——幽微斋掌教敢逼你，我带你杀出北境！”
    - `[mo_xuanzi | happy]` 门外古松阴影里，暗中旁听的墨玄子长叹一声，轻轻捏碎了掌教赐予的监视玉符，低语道：“好一个逆天改命的变数……师妹，这一局，师兄赌你们赢。”

---

### 阶段 3 · 无命双星：走出既定星轨（`bond_yun_03`）
```yaml
id: bond_yun_03
type: romance
characterId: yun_qingluo
location: youwei_star_pavilion
conditions:
  minRelation: { yun_qingluo: 70 }
  requiredFlags: [yun_bond_2_done]
onTriggerFlags: { yun_heart_unlocked: true }
```
1. `[yun_qingluo | surprised | hidePortrait: true | speakerLabel: "观星秘阁 · 死卦碎裂"]`  
   在你以折叠屏玉简与太素星脉共振注入青铜星仪后，缠绕在星环之上、象征司命死劫的血色裂纹发出一声清脆玉鸣，彻底碎裂消散！取而代之的，是两颗在浩瀚星图中紧紧相依、并肩旋转的全新银色双星！
2. `[yun_qingluo | shy]`  
   云清洛第一次真正放下从未离手的青铜星仪，赤足踩过星光水镜，轻轻投入你的怀抱。她仰起清丽绝伦的脸庞，眉眼弯起前所未有的温柔弧度：“原来我苦苦等了十八年的天外变数，从来不是为了拯救幽微斋的天机——只是为了让我遇见你。”

---

## 七、慕容绯（`murong_fei`）· 绯月少宫主的反差纯情

### 阶段 1 · 夜市抓包：糖葫芦与魔宫免费空调（`bond_murong_01`）
```yaml
id: bond_murong_01
type: romance
characterId: murong_fei
location: mirage_market
conditions:
  minRelation: { murong_fei: 20 }
onTriggerFlags: { murong_bond_1_done: true }
```
1. `[murong_fei | surprised | hidePortrait: true | speakerLabel: "云崖夜市 · 角落抓包"]`  
   华灯初上，你在云崖夜市最偏僻的一家老字号糖葫芦摊前，极其精准地抓包了那位裹着黑红鎏金斗篷、正在跟老板认真商量“多裹一层焦糖、不要山楂籽”的绯月魔宫少宫主！
2. `[murong_fei | angry]`  
   听见你憋着笑的咳嗽声，慕容绯浑身一僵，猛地转身，眼尾朱砂泪痣在灯光下闪着羞恼的红光，指尖“腾”地窜起一缕炽热魔焰：“小道士！又是你！鬼鬼祟祟盯着本少宫主看什么——信不信本宫现在就把你打包抓回绯月魔宫，罚你天天给本宫端茶倒水当炉鼎？！”
3. `[murong_fei | neutral | hidePortrait: true | speakerLabel: "你的冷静拆台"]`  
   你扫了一眼她手里藏都没藏住、已经咬掉两颗的大糖葫芦，悠哉游哉地摊手：“大名鼎鼎、令正道闻风丧胆的绯月少宫主，原来威震九州的秘密武器就是夜市两文钱一串的糖葫芦啊？”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +10`）**：顺手把刚在旁边买的、裹满桂花蜜的加长版糖葫芦递到她嘴边：“抓我回魔宫也行，不过少宫主先尝尝这串刚出锅的桂花山楂，比你手里那串更脆更甜。”
    - `[murong_fei | shy]` 嚣张跋扈的魔道大小姐瞬间当机，瞪大漂亮的凤眼愣了两秒，白皙的耳尖以肉眼可见的速度烧成一片绯红！她别扭地偏过头，却还是忍不住伸手接过去“咔嚓”咬了一口，声音小得像蚊子哼哼：“……哼！看在你这么有眼力见的份上，今夜就饶你一命！……确实挺脆的。”
  - **贰（`alignmentKey: cunning`, `relationBonus: +9`）**：“说实话，少宫主天天乔装来正道坊市闲逛，是不是因为绯月魔宫大殿太阴森，跑来云崖夜市蹭烟火气和美食的？”
    - `[murong_fei | happy]` 慕容绯被戳中心事，挑眉冷哼却藏不住上扬的嘴角：“嘴这么欠，迟早被人套麻袋！不过……你这家伙确实比魔宫那帮只会拍马屁的老东西有趣多了。”

---

### 阶段 2 · 血月秘坛的宫变暗杀（`bond_murong_02`）
```yaml
id: bond_murong_02
type: romance
characterId: murong_fei
location: feiyue_main_hall
conditions:
  minRelation: { murong_fei: 45 }
  requiredFlags: [murong_bond_1_done]
onTriggerFlags: { murong_bond_2_done: true, knows_murong_secret: true }
```
1. `[murong_fei | worried | hidePortrait: true | speakerLabel: "绯月魔宫 · 血月杀机"]`  
   一封沾着暗红血渍的绯月飞书突然落在你窗前。你心头大震，连夜御剑奔赴西北赤渊【绯月魔宫】。刚冲进玄黑玉柱林立的绯月大殿，便见殿内魔焰四溅、尸横阶前！
2. `[murong_fei | angry]`  
   王座台阶上，慕容绯左肩被一道淬毒剑气划开长口，黑红长裙染血，却依然高昂着骄傲的头颅，冷笑俯视着下方将她团团围住的叛军：“二长老，你暗中勾结沧溟蜃楼的萧沉，趁本宫外出寻访太素星盘密匙之际发动宫变，真以为本宫今日插翅难飞？！”
3. `[murong_fei | surprised]`  
   眼看叛军蜂拥而上，你破窗而入稳稳落在她身前！慕容绯瞬间睁大眼睛，又惊又怒地拽了你一把：“笨蛋小道士！我发飞书只是让你小心萧沉的暗算，谁让你一个正道弟子孤身闯进绯月魔宫替我挡刀的？！被太素真人知道了，你会被四宗联合通缉的！”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +14`）**：反手把她护在身后，长剑出鞘回头冲她灿烂一笑：“什么正魔不两立、什么四宗通缉？敢动我罩着的人，天王老子来了我也照砍不误！”
    - `[murong_fei | shy]` 慕容绯眸光剧烈震颤，向来冷硬傲娇的心防彻底崩塌。她眼尾泛红，嘴硬地把一颗极品九转魔莲丹强行塞进你嘴里，紧握血月长刃与你背靠背而立：“……蠢货！既然你连命都敢赌给本宫，那就睁大眼睛看看——咱俩今天怎么把这群叛徒烧成灰！”
  - **贰（`alignmentKey: cunning`, `relationBonus: +11`）**：“别紧张少宫主，进来前我顺手用折叠玉简群发了一百份‘二长老私吞魔宫军饷勾结正道萧沉’的留影账本，外头魔宫卫队已经反水把他退路堵死了！”
    - `[murong_fei | happy]` 殿外果然瞬间爆出震天喊杀声，二长老手下叛军当场乱作一团！慕容绯先是一愣，随即放声畅快大笑：“哈哈哈！好一招攻心计，比本宫的血月魔焰还毒辣！不愧是本宫看上的人！”

---

### 阶段 3 · 红尘入魔：少宫主的专属盖章（`bond_murong_03`）
```yaml
id: bond_murong_03
type: romance
characterId: murong_fei
location: blood_moon_altar
conditions:
  minRelation: { murong_fei: 70 }
  requiredFlags: [murong_bond_2_done]
onTriggerFlags: { murong_heart_unlocked: true }
```
1. `[murong_fei | happy | hidePortrait: true | speakerLabel: "血月秘坛 · 尘埃落定"]`  
   魔宫叛党尽数伏诛，慕容绯以铁血手腕彻底坐稳绯月少宫主之位，并正式切断了魔宫与萧沉的一切暗线。血月悬空的古祭坛上，她褪去满身凌厉杀气，亲手替你包扎好手臂擦伤。
2. `[murong_fei | shy]`  
   她故意板着脸，伸出纤细手指勾起你的下巴，自己却先从耳根红到了眼尾的朱砂泪痣：“听清楚了小道士！以后每次逛云崖夜市都必须叫上我，糖葫芦每次必须给我买两串，而且不许再帮别的女人挡刀！”
3. `[murong_fei | happy]`  
   “你是我慕容绯亲手盖过血月印章的人。往后在九霄浮洲，正道不敢保你，我绯月魔宫保你；天道敢动你，本宫陪你一起掀了这片天！”
