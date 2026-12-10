# 七位红颜专属支线（上篇 · 太素三姝：沈砚秋、姜知微、苏晚星）

> **对应代码映射**：`src/games/wendao-hongchen/data/events.ts`（`type: 'romance'`）  
> **设计规范**：每位红颜均包含 **3 阶段递进长剧本**（好感 20 初识破冰 → 好感 45 深度揭秘 `secretHook` → 好感 70 破局定情），每幕 7~12 节拍完整戏剧演出，所有旁白标注 `hidePortrait: true`，选项文案纯净无元标签。

---

## 一、沈砚秋（`shen_yanqiu`）· 听雪剑坪的百年旧誓

### 阶段 1 · 雪峰热茶与鹅绒道袍图纸（`bond_shen_01`）
```yaml
id: bond_shen_01
type: romance
characterId: shen_yanqiu
location: snow_sword_peak
conditions:
  minRelation: { shen_yanqiu: 20 }
onTriggerFlags: { shen_bond_1_done: true }
```
1. `[shen_yanqiu | neutral | hidePortrait: true | speakerLabel: "剑雪峰 · 暮雪初降"]`  
   深秋刚过，太素山脚尚暖，万仞之上的剑雪峰却已漫天飞雪。你拎着一壶刚温好的桂花热灵茶、揣着两块姜知微烤的焦糖灵糕，深一脚浅一脚地爬上古剑台。风雪尽头，月白身影如松孤立，霜雪剑光每划过一寸，纷飞雪片便被整齐劈成两半。
2. `[shen_yanqiu | neutral]`  
   剑锋骤停，归鞘清鸣。沈砚秋连呼吸都未乱半分，转身望见冻得鼻尖发红的你，眉梢微微一蹙：“剑雪峰地脉极寒，寻常内门弟子无令尚且不敢久留。你一个炼气期的新人，大冷天拎着食盒往这儿跑做什么？”
3. `[shen_yanqiu | surprised | hidePortrait: true | speakerLabel: "你的借口"]`  
   你把热气腾腾的茶壶往石桌上一放，哈了口白气：“顾长老说外门弟子要多向优秀先进员工学习！我看师姐每天天不亮就在雪地里加班练剑，顺路给你送点下午茶补充热量。”
4. `[shen_yanqiu | neutral]`  
   她垂眸瞥了一眼冒着暖雾的茶盏，原本要下逐客令的话在舌尖绕了一圈，终究没说出口，只淡淡道：“……剑修以灵力周天御寒，无需外物取暖。”
5. `[shen_yanqiu | surprised]`  
   话音刚落，一阵山风吹开你宽大的袖口，一张画得歪歪扭扭、却标注着详细尺寸与夹层结构的炭笔草图飘落石桌！沈砚秋伸手按住纸页，越看眉头皱得越紧：“这是什么奇门法器图纸？画得圆滚滚如同一只雪球，旁边还写着‘充绒量 300 克、防风高领、零下三十度保命神装’？”
6. `[shen_yanqiu | happy | hidePortrait: true | speakerLabel: "你的科普"]`  
   你一拍大腿：“这叫‘修仙界限定版白鹅绒防寒羽绒服’！穿上去比灵力护体省蓝一百倍，夜里守阵都不怕冻僵手指头！”
7. `[shen_yanqiu | shy]`  
   沈砚秋盯着纸上那个被你画成 Q 版小人、穿着蓬松雪球衣还一本正经抱剑的简笔画，清冷的凤眸微微睁大，嘴角控制不住地轻抽了一下：“……简直有辱剑修清雅风范。谁会穿得像只胖雪团上阵杀敌？”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +9`）**：“灵力御寒终究费心神。师姐每天替全宗守阵，总得有人替你操心夜里冷不冷。”
    - `[shen_yanqiu | shy]` 沈砚秋执盏的手指明显一顿。她垂下眼帘，长睫在眼下投出一片柔和阴影，极轻地啜了一口温热的桂花茶，喉间溢出极浅的叹息：“……百年来，门中长老只夸我剑道精进，同门只敬我严苛冷峻，还是头一回有人操心我冷不冷。”
    - `[shen_yanqiu | neutral]` 她竟不动声色地把那张“雪球羽绒服草图”折整齐收进了袖袋：“茶不错。下次上山，自己记得多披一件厚氅，别冻病了反倒要我去百草悬圃给你讨药。”
  - **贰（`alignmentKey: cunning`, `relationBonus: +7`）**：“师姐别急着嫌弃！回头我找苏晚星在夹层里刻个恒温星阵，保证既显瘦又保暖，绝对卖爆太素观星阁！”
    - `[shen_yanqiu | happy]` 沈砚秋终究没忍住，清冷唇角弯起一抹极浅却惊艳的笑意：“满脑子奇思妙想，倒也不算无趣。若是真能做出既轻便又御寒的冬袍……分给剑坪外门巡山弟子倒是不错。”

---

### 阶段 2 · 雨夜剑煞：地底镇压的裂星剑魄（`bond_shen_02`）
```yaml
id: bond_shen_02
type: romance
characterId: shen_yanqiu
location: snow_sword_peak
conditions:
  minRelation: { shen_yanqiu: 45 }
  requiredFlags: [shen_bond_1_done]
onTriggerFlags: { shen_bond_2_done: true, knows_shen_secret: true }
```
1. `[shen_yanqiu | worried | hidePortrait: true | speakerLabel: "剑雪峰 · 深夜雷暴"]`  
   子夜雷雨倾盆，狂风卷着冰雹砸在屋檐上啪啪作响。你正准备睡下，怀里的折叠屏玉简突然发出前所未有的刺耳红光警报，定位光标死死锁在【剑雪峰】地底！你心头咯噔一下，抓起雨伞便冒着暴雨冲上山巅！
2. `[shen_yanqiu | worried | hidePortrait: true | speakerLabel: "古剑台 · 血色裂纹"]`  
   推开剑台石门的瞬间，刺骨寒气混合着狂暴的暗红剑煞迎面扑来！平日里整洁冷肃的古剑台青石板寸寸龟裂，一道道暗红如血的裂纹正从地底疯狂向上蔓延。阵眼中央，沈砚秋单膝跪在积水中，素白长袍早已被冷雨浸透，唇角溢出一缕触目惊心的猩红血丝！
3. `[shen_yanqiu | angry]`  
   听见你的脚步声，她猛地抬头，一向沉稳的眸中首次露出近乎失控的焦急与严厉：“谁准你上来的？！立刻退出剑雪峰百丈之外！！”
4. `[shen_yanqiu | worried]`  
   “地底镇压着百年前碎裂的太素星盘残片——【裂星剑魄】！每逢星潮异动、雷雨交加之夜，它便会掀起滔天剑煞反噬守阵人！”她死死按住剧烈震颤的听雪长剑，指节因过度用力而惨白发抖，“百年前师尊便是为了强行压制它才道消身陨……这本就是听雪代执剑一个人的宿命！你修为浅薄，再靠近半步就会被剑煞撕碎经脉！”
5. `[shen_yanqiu | neutral | hidePortrait: true | speakerLabel: "折叠屏玉简的共振"]`  
   就在此时，你怀里滚烫的折叠屏玉简突然自动浮出半空，散发出柔和的蔚蓝星芒——竟在狂暴的暗红剑煞中硬生生撑开了一方三尺安稳空间！你瞬间明白了：不是沈砚秋弱，而是她这十年来一直在用血肉之躯孤身硬扛本该由整座星盘分担的煞气！
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +14`）**：大步冲进阵眼，双手稳稳覆上她冰冷发抖的剑柄：“什么一个人的宿命？十年硬扛你累不累啊！从今晚起，这破剑魄归我们两个人一起管！”
    - `[shen_yanqiu | surprised]` “你疯了么？！”沈砚秋瞳孔骤缩，想把你推开，却发现狂暴的剑煞在触及你掌心星芒与折叠玉简的刹那，竟然温顺地分流了一半过去，原本压得她喘不过气的剧痛瞬间减轻了大半！
    - `[shen_yanqiu | worried]` 暴雨顺着她苍白的脸颊滑落，混着不知是雨水还是泪水的微光。这位在全宗门面前从未低过头的冷面代执剑，声音第一次出现了破碎的颤抖：“……为什么不逃？万一你的玉简撑不住呢？”
    - `[shen_yanqiu | shy]` 听见你笑着回一句“因为上面住着我最在乎的师姐啊”，她死死咬住下唇，最终轻轻将额头抵在你肩头借力稳住阵眼，许久才极轻地吐出两个字：“……傻瓜。”
  - **贰（`alignmentKey: righteous`, `relationBonus: +10`）**：迅速取出护心丹渡给她，同时借玉简星辉按星盘导流阵纹补齐地脉缺口：“师姐别硬抗！我懂星盘分流原理，听我口令，咱们把煞气导回地底！”
    - `[shen_yanqiu | surprised]` 沈砚秋依言收剑导流，不到半炷香，肆虐多年的裂星剑煞竟真的被稳稳压回阵眼！她喘息着靠在石柱上，久久凝视着你浑身湿透的模样：“……百年来，无数人称赞听雪剑坪风光无限，唯独你是第一个在暴雨夜没有退后、替我分担剑魄反噬的人。”

---

### 阶段 3 · 听雪长明：不再独守的寒夜（`bond_shen_03`）
```yaml
id: bond_shen_03
type: romance
characterId: shen_yanqiu
location: snow_sword_peak
conditions:
  minRelation: { shen_yanqiu: 70 }
  requiredFlags: [shen_bond_2_done]
onTriggerFlags: { shen_heart_unlocked: true }
```
1. `[shen_yanqiu | happy | hidePortrait: true | speakerLabel: "剑雪峰 · 晴雪初霁"]`  
   雨雪初歇的清晨，朝阳给整座剑雪峰镀上一层温暖的金边。你上山复诊阵眼时，意外发现沈砚秋平日里冷清肃杀的石屋檐下，竟亲手挂起了一盏精致的暖黄色星纹长明灯，屋檐下还多了一张可供两人对坐的小茶桌。
2. `[shen_yanqiu | shy]`  
   沈砚秋正站在廊下替长明灯添灵油，回头望见你，素来清冷的眉眼如冰雪消融般彻底舒展开来：“来了？剑魄今晨已经完全归于平静，连苏晚星都说这十年内不会再反噬了。”
3. `[shen_yanqiu | neutral]`  
   她倒了两杯热茶，轻轻推了一盏到你面前，声音柔和得宛如春夜落雪：“从前我总觉得，听雪剑坪就该终年寒冷孤寂，才配得上剑修二字、才对得起师尊遗志。直到那天暴雨夜你冲进阵眼，我才想明白——”
4. `[shen_yanqiu | shy]`  
   “守住剑阵，本就是为了护住山下温暖的烟火，而不是把自己活生生冻成一块没有七情六欲的寒石。”
5. `[shen_yanqiu | happy]`  
   她从袖中解下那枚随身佩戴了十年的【冰晶听雪剑穗】，轻轻系在你的佩剑剑柄上，耳尖微红却目光坚定地望进你眼底：“这盏长明灯，以后每个夜晚都会为你亮着。无论你在九霄浮洲走得多远，只要抬头看见剑雪峰上的光，就知道这里……一直有人在等你回来。”

---

## 二、姜知微（`jiang_zhiwei`）· 百草悬圃的续命星花

### 阶段 1 · 修仙界第一位米其林三星炼丹师（`bond_jiang_01`）
```yaml
id: bond_jiang_01
type: romance
characterId: jiang_zhiwei
location: herb_garden
conditions:
  minRelation: { jiang_zhiwei: 20 }
onTriggerFlags: { jiang_bond_1_done: true }
```
1. `[jiang_zhiwei | happy | hidePortrait: true | speakerLabel: "百草悬圃 · 午后茶香"]`  
   午后的百草悬圃阳光慵懒，奇花异草随风摇曳。你刚踏进药园拱门，一股极其熟悉、香甜浓郁得让人瞬间梦回现代商业街的焦糖奶香扑面而来！
2. `[jiang_zhiwei | happy]`  
   “师弟快过来快过来！！”姜知微系着一条沾了点灵粉的小围裙，双手捧着两只剔透玉杯小跑过来，眼里亮得像装满了小星星，“我照着你上次随手画在宣纸上的那个叫‘珍珠奶茶’的古怪秘方，用灵鹿鲜奶、凝星茶底、再加上灵糯搓成的黑玉星珠熬了一大锅——”
3. `[jiang_zhiwei | happy]`  
   她捂嘴笑得前仰后合：“刚才藏经阁的白芷师姐路过喝了一杯，当场震惊得把《太素药典》都拿反了！顾长老闻着香味飘过来蹭了两杯，连说比仙酿还好喝！你快替我尝尝正不正宗！”
4. `[jiang_zhiwei | surprised | hidePortrait: true | speakerLabel: "品尝体验"]`  
   你接过玉杯猛吸一口——温润奶香混着凝星茶独有的清冽灵气，Q弹的黑玉星珠在舌尖爆开丝丝甘甜，修为居然还跟着涨了一小截！这哪是普通奶茶，这分明是修仙界降维打击级“灵气快乐水”！
- **抉择分支**：
  - **壹（`alignmentKey: cunning`, `relationBonus: +9`）**：“七分甜、灵气满分！咱俩把灵草配比精确到克，以后你就是修仙界第一位米其林三星炼丹师！”
    - `[jiang_zhiwei | surprised]` 姜知微瞪大杏眼：“米其林三星？听起来比金丹大能、丹道宗师还要威风一百倍呀！”
    - `[jiang_zhiwei | happy]` 她立刻伸出白皙的小拇指晃了晃：“那说好了！以后我负责研发各种神仙灵茶和极品丹药，你负责当我的终身首席试茶官兼合伙人，不许跳槽去给别人试茶哦，拉钩！”
  - **贰（`alignmentKey: romantic`, `relationBonus: +9`）**：“茶确实比我老家最火的网红店还好喝一万倍，但最甜的还是知微亲手泡的这份心意。”
    - `[jiang_zhiwei | shy]` 姜知微脸颊瞬间红透，双手捧住发烫的脸蛋轻哼：“哎呀，师弟怎么越来越会哄女孩子开心啦……嘴这么甜，罚你明天、后天、大后天都得来百草悬圃陪我喝茶！”

---

### 阶段 2 · 深夜暖房的秘密：残缺灵脉与枯萎星草（`bond_jiang_02`）
```yaml
id: bond_jiang_02
type: romance
characterId: jiang_zhiwei
location: herb_garden
conditions:
  minRelation: { jiang_zhiwei: 45 }
  requiredFlags: [jiang_bond_1_done]
onTriggerFlags: { jiang_bond_2_done: true, knows_jiang_secret: true }
```
1. `[jiang_zhiwei | worried | hidePortrait: true | speakerLabel: "百草悬圃 · 深夜秘室"]`  
   这天夜里你从外域采回一壶清冽的晨露灵泉，打算悄悄放在百草悬圃石亭给姜知微一个惊喜。可走到药园最深处的玻璃暖房外时，却透过微弱烛火听见里面传来压抑而痛苦的咳嗽声。
2. `[jiang_zhiwei | surprised | hidePortrait: true | speakerLabel: "撞破心事"]`  
   你心头一紧推门而入——只见平日里总是无忧无虑、笑语盈盈的姜知微，此刻正独自蜷缩在暖房花架旁，苍白着脸颤抖着吞下一颗泛苦的压煞丹药。她面前的白玉花盆里，那株极其珍贵的【九转凝星草】正被一缕暗灰煞气缠绕，叶片日渐发黑枯萎。
3. `[jiang_zhiwei | surprised]`  
   见你突然推门进来，姜知微像是被抓包的受惊小鹿，慌忙把药瓶往背后一藏，手忙脚乱擦去额角冷汗，硬挤出一个灿烂的笑：“呀、师弟怎么大半夜还没睡呀？我、我就是晚上风凉着凉了，喝口药就好……”
4. `[jiang_zhiwei | worried]`  
   你没有拆穿她的强撑，只是安静走过去蹲在她面前，轻轻握住她微凉颤抖的手腕，指尖正好触及那道蔓延的淡青色暗伤。姜知微的笑容终于彻底垮了下来，大颗泪珠再也忍不住滚落衣襟。
5. `[jiang_zhiwei | worried]`  
   “对不起……我不是故意瞒着你的。”她低着头，声音轻得让人心碎，“我出生那年正好赶上星陨煞气余波，先天灵脉碎了三成。太素真人说，若赶在百年星潮彻底爆发前炼不出【九转凝星露】重塑灵脉，我的修为不仅会尽数散尽，连寿元都撑不过二十五岁……”
6. `[jiang_zhiwei | worried]`  
   “我每天拼命种花、拉大家喝茶、研究新丹药，就是想在剩下的日子里多留点开心回忆，不想让沈师姐和大家替我难过……可是星潮提前了，这株凝星草也快被煞气侵蚀枯死了……”
- **抉择分支**：
  - **壹（`alignmentKey: romantic`, `relationBonus: +14`）**：轻轻替她擦掉眼泪，语气坚定得不容置疑：“傻瓜，这种事怎么能一个人偷偷扛？别说什么二十五岁，从今晚起，你的灵脉和这株凝星草，我管定了！”
    - `[jiang_zhiwei | shy]` 姜知微怔怔望着你坚定的眉眼，压抑了数年的委屈与恐惧瞬间决堤。她终于卸下所有懂事的伪装，扑进你怀里紧紧抓着你的衣襟小声抽泣：“……真的吗？师弟不会嫌弃我灵脉残缺是个累赘吗？”
    - `[jiang_zhiwei | happy]` 听见你拍胸脯保证“我可是穿越来的科学丹尊，区区灵脉暗伤包在我身上”，她终于破涕为笑，靠在你肩头轻声道：“嗯……有师弟在，我再也不偷偷害怕了。”
  - **贰（`alignmentKey: cunning`, `relationBonus: +11`）**：“别哭别哭！这株草发黑是因为星煞浓度过高导致灵气酸碱失衡！咱用现代恒温无菌温室 + 分段控温萃取法，保证三天把它救活！”
    - `[jiang_zhiwei | surprised]` 姜知微顶着红通通的鼻尖愣住了：“酸碱失衡？无菌温室？……师弟，你每次说这些听不懂的词时，都好像真的什么奇迹都能变出来一样！”

---

### 阶段 3 · 九转星露成：漫山星花为你开（`bond_jiang_03`）
```yaml
id: bond_jiang_03
type: romance
characterId: jiang_zhiwei
location: herb_garden
conditions:
  minRelation: { jiang_zhiwei: 70 }
  requiredFlags: [jiang_bond_2_done]
onTriggerFlags: { jiang_heart_unlocked: true }
```
1. `[jiang_zhiwei | happy | hidePortrait: true | speakerLabel: "百草悬圃 · 奇迹绽放"]`  
   经过七天七夜的恒温灵雾培植与苏晚星友情赞助的星辉补光阵，枯萎的九转凝星草竟在黎明前轰然绽放出九片晶莹剔透的星钻花瓣！随后在你的 92℃ 科学分段控火下，一滴璀璨生辉的【九转凝星露】完美凝成！
2. `[jiang_zhiwei | happy]`  
   姜知微服下星露的瞬间，一道柔和温暖的碧绿星辉自她周身绽放，腕间纠缠了十余年的枯枝状暗伤彻底消融无踪！更神奇的是，整座百草悬圃仿佛感应到主人的新生，上万株灵花在同一刻迎着朝阳齐齐盛放，化作一片美得令人失语的漫山星海！
3. `[jiang_zhiwei | shy]`  
   她站在漫天飞舞的星光花瓣雨中转了个圈，笑得明媚灿烂，摘下开得最盛的一朵星花轻轻别在你衣襟前：“师弟你看，我的灵脉全好啦！以后我再也不用偷偷数着日子过活了。”
4. `[jiang_zhiwei | shy]`  
   她踮起脚尖，眼底盛满柔情与星光：“往后千年万里，我的首席试茶搭子兼专属炼丹搭档——可不许中途跑掉哦！”

---

## 三、苏晚星（`su_wanxing`）· 折叠屏玉简与天道架构师

### 阶段 1 · 灵犀原型机 0.1 版的跨界秘密（`bond_su_01`）
```yaml
id: bond_su_01
type: romance
characterId: su_wanxing
location: tianji_workshop
conditions:
  minRelation: { su_wanxing: 20 }
onTriggerFlags: { su_bond_1_done: true }
```
1. `[su_wanxing | surprised | hidePortrait: true | speakerLabel: "天机器阁 · 仙侠极客工坊"]`  
   踏入天机器阁的那一刻，你仿佛穿越回了某个赛博朋克硬件实验室：满屋子悬浮旋转的青铜齿轮、刻满二进制般发光符文的阵法电路板、墙角还堆着七八只正在自动端茶扫地的呆萌机关木偶。
2. `[su_wanxing | happy]`  
   苏晚星戴着单片灵镜，兴奋地把你的折叠屏玉简架在扫描台上，手里噼里啪啦拨着青铜算盘，嘴里语速快得像开了二倍速：“天呐天呐！底板编号确实是 `TX-001`！真的是我三年前做跨界传音实验时，一不小心炸炉飞进空间裂缝的【灵犀原型机 0.1 版】！”
3. `[su_wanxing | surprised]`  
   她猛地转过头，隔着灵镜不可思议地盯着你：“它的空间锚点在失控后居然精准锁定了另一个位面的你，把你的灵魂无损传输到了太素星台！最离谱的是——你居然听得懂我说的‘并发阻塞’、‘内存泄漏’和‘热更新’？！”
4. `[su_wanxing | worried]`  
   苏晚星突然垮下肩膀，顶着淡淡的黑眼圈委屈巴巴地吐槽：“我跟太素观星阁的长老们解释‘聚灵阵底层架构耦合度太高需要解耦重构’，他们全都抚着胡子夸我‘道语玄奥’，结果根本没人听懂！我在这个修仙界当了五年独行侠架构师，连个能一起 Code Review 阵法图的人都没有……”
- **抉择分支**：
  - **壹（`alignmentKey: cunning`, `relationBonus: +10`）**：“何止听得懂！我还懂微服务拆分、负载均衡和熔断降级！走，今天咱俩就把太素聚灵阵升级成 2.0 高可用版本！”
    - `[su_wanxing | happy]` 苏晚星瞳孔瞬间亮起万丈光芒，激动得差点一把抱住你转三圈：“知音！！你就是天道派来拯救我发际线的超级搭档！！快坐快坐，我这就把太素星盘的全套源码图纸展开，咱们先从消除单点故障开始！”
  - **贰（`alignmentKey: romantic`, `relationBonus: +9`）**：“架构升级不急，我先关心一下苏首席的黑眼圈——来，喝杯刚泡好的 65 度热灵茶，不许再当修仙界 007 了。”
    - `[su_wanxing | shy]` 苏晚星捧着温度恰到好处的青瓷茶杯，耳根以肉眼可见的速度涨红，小声结巴道：“才、才没有 007……我就是昨晚改个小 Bug 不小心改到了天亮而已……不过 65 度刚好不烫嘴又不失茶香，你怎么连我最喜欢的温度都算得这么准呀……”

---

### 阶段 2 · 通宵 Debug：太素星盘的“内存泄漏”危机（`bond_su_02`）
```yaml
id: bond_su_02
type: romance
characterId: su_wanxing
location: tianji_workshop
conditions:
  minRelation: { su_wanxing: 45 }
  requiredFlags: [su_bond_1_done]
onTriggerFlags: { su_bond_2_done: true, knows_su_secret: true }
```
1. `[su_wanxing | worried | hidePortrait: true | speakerLabel: "天机器阁 · 满墙红光警报"]`  
   深夜，天机器阁突然响起急促的蜂鸣警报！你推门而入，只见整面阵法投影墙上跳动着密密麻麻的刺眼红字，苏晚星头发乱糟糟地趴在堆满草稿玉简的桌案前，眼圈红得像小兔子，声音带着崩溃边缘的疲惫。
2. `[su_wanxing | worried]`  
   “完蛋了……我查清楚星潮提前暴动的底层原因了。”她指着投影墙上疯狂暴涨的暗红曲线，“百年前星陨之变后，太素星盘底层阵纹就一直在发生‘灵气内存泄漏’。原本靠历代长老手动重启还能撑三十年，可萧沉那帮混蛋暗中往外围阵眼塞了一段恶意【死循环魔纹】！”
3. `[su_wanxing | worried]`  
   “现在星盘灵力占用率已经飙到了 98%！如果赶在星潮大潮日前重构不了底层清理模块，整个太素星盘就会直接死机崩毁！可这段核心算法太复杂了，我一个人连续熬了五天五夜，死活过不了编译测试……”
- **抉择分支**：
  - **壹（`alignmentKey: cunning`, `relationBonus: +13`）**：拉过一把凳子坐到她身旁，自信挽起袖子：“别慌，结对编程我在行！你负责重写底层灵气回收阵纹，我来设计限流熔断和死循环拦截防火墙——今晚咱俩通宵把它干上线！”
    - `[su_wanxing | happy]` 苏晚星原本黯淡无光的眼睛瞬间重新燃起熊熊斗志，用力擦了擦眼角：“对啊，我不再是一个人孤军奋战了！来，咱们拆成两个模块并行开发，天亮前一定让它全绿通过！”
  - **贰（`alignmentKey: romantic`, `relationBonus: +12`）**：温柔地拿掉她手里发抖的玉笔，指了指自己的肩膀：“大脑过载写出来的代码全是 Bug。听话，先靠我肩上睡半个时辰，剩下的逻辑草图我替你先梳理好。”
    - `[su_wanxing | shy]` 苏晚星本想倔强拒绝，可刚一靠上你温暖安稳的肩膀，紧绷了五天的神经瞬间松弛下来，小声嘟囔着“那……就睡半个时辰，记得叫我……”不到十息便发出了均匀香甜的呼吸声。

---

### 阶段 3 · 5G 灵气物联网与置顶唯一联系人（`bond_su_03`）
```yaml
id: bond_su_03
type: romance
characterId: su_wanxing
location: tianji_workshop
conditions:
  minRelation: { su_wanxing: 70 }
  requiredFlags: [su_bond_2_done]
onTriggerFlags: { su_heart_unlocked: true }
```
1. `[su_wanxing | happy | hidePortrait: true | speakerLabel: "天机器阁 · 架构上线"]`  
   随着最后一枚星纹校验符稳稳落位，天机器阁整面投影墙轰然亮起纯净的翡翠绿光！不仅困扰百年的太素星盘内存泄漏被彻底修复，连宗门灵气吞吐率都暴涨了 200%！你腰间的折叠屏玉简也顺势升级成了满格信号的“九霄 5G 灵犀 Pro”！
2. `[su_wanxing | happy]`  
   久违睡了个美容觉的苏晚星终于彻底消了黑眼圈，换上一身清爽的青白星纹裙，比平日里美得动人心魄。她拿着升级后的玉简，红着脸递到你眼前：“呐，我给你的玉简加了全九霄最高优先级的专属信道——不管你在哪个秘境，发消息给我永远 0 毫秒延迟。”
3. `[su_wanxing | shy]`  
   你低头一看，她把自己玉简里的唯一置顶联系人悄悄改成了你的名字，后面还缀着一颗发光的小星星。苏晚星耳根通红地小声笑道：“以后天道再出 Bug，我们一起通宵修；不出 Bug 的时候……你就陪我一起摸鱼喝茶，好不好？”
