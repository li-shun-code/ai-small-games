import { Flame, Heart, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHARACTER_DEFS } from '../data/characters';
import type { CharacterId } from '../types';

interface Props {
  pair: [CharacterId, CharacterId] | null;
  onResolve: (choice: 'left' | 'right' | 'both') => void;
}

interface ShuraScriptPreset {
  title: string;
  sceneHint: string;
  leftLine: string;
  rightLine: string;
  leftChoiceLabel: string;
  rightChoiceLabel: string;
  bothChoiceLabel: string;
}

function getShuraPreset(leftId: CharacterId, rightId: CharacterId): ShuraScriptPreset {
  const pairSet = new Set([leftId, rightId]);

  if (pairSet.has('shen_yanqiu') && pairSet.has('jiang_zhiwei')) {
    const isShenLeft = leftId === 'shen_yanqiu';
    const shenLine =
      '“哦？前日在剑雪峰喝着桂花茶、信誓旦旦说‘只喜欢我泡的清茶、绝不碰外头甜腻茶水’的人，又是哪位？”';
    const jiangLine =
      '“咦？沈师姐怎么也挑这时候来星台呀？师弟昨晚明明发玉简说好了，今天一整个下午都只陪我试珍珠凝星灵茶的呢……”';
    return {
      title: '突发修罗场 · 剑雪峰与百草悬圃的“灵茶之争”',
      sceneHint: '太素星台 · 双姝堵门',
      leftLine: isShenLeft ? shenLine : jiangLine,
      rightLine: isShenLeft ? jiangLine : shenLine,
      leftChoiceLabel: isShenLeft
        ? '拉着沈砚秋：“我约知微是想请师姐一起品鉴护脉新茶——开个星潮联防茶话会！”'
        : '迎向姜知微：“先试知微刚研发的少糖珍珠灵茶！剑雪峰晚间再去补练剑！”',
      rightChoiceLabel: isShenLeft
        ? '滑跪向姜知微：“对不起知微，今天先帮搬十筐星露草试新茶！”'
        : '站定沈砚秋：“误会！我约师姐请教剑阵，晚间再来剑雪峰喝桂花茶！”',
      bothChoiceLabel:
        '作死端水：“别争了！你们俩一个是我的左翼冰剑、一个是我的右翼暖茶，都是我的翅膀！”',
    };
  }

  if (pairSet.has('xie_fuguang') && pairSet.has('murong_fei')) {
    const isXieLeft = leftId === 'xie_fuguang';
    const xieLine =
      '“哎呀，绯月少宫主火气怎么这么大，小心长皱纹哦。小道友可是我珍宝阁占股三成的合伙人，领张黑金卡有什么不对吗？”';
    const murongLine =
      '“好啊你个负心小道士！背着本宫跑来跟沧溟蜃楼的狐狸精逛夜市收黑金卡？！他还是本宫盖过血月印章的人呢！”';
    return {
      title: '突发修罗场 · 云崖夜市的“谁才是你的金主”',
      sceneHint: '云崖夜市 · 财神与魔主',
      leftLine: isXieLeft ? xieLine : murongLine,
      rightLine: isXieLeft ? murongLine : xieLine,
      leftChoiceLabel: isXieLeft
        ? '商业和解：“谢老板，我们正要把魔宫极品魔矿免税引进夜市——赚了全给少宫主买糖葫芦！”'
        : '顺毛哄魔主：“糖葫芦我只认少宫主亲自买的那家！谢老板账本明日再对！”',
      rightChoiceLabel: isXieLeft
        ? '偏心哄魔主：“生意归生意，糖葫芦可只认少宫主买的那串！”'
        : '安抚谢老板：“珍宝阁合伙人绝不跑路，明天一早就去对账！”',
      bothChoiceLabel:
        '作死端水：“一个管钱一个管打架，你们俩都是我的翅膀，不如现在结拜姐妹吧！”',
    };
  }

  if (pairSet.has('pei_shuying') && pairSet.has('su_wanxing')) {
    const isPeiLeft = leftId === 'pei_shuying';
    const peiLine =
      '“好小子！说好今天去百炼试剑台陪老娘试 RGB 发光重剑，你倒躲在这儿陪苏晚星偷偷通宵画图纸？！”';
    const suLine =
      '“是、是他先答应帮我重构太素星盘高并发模块的！而且你那把重剑的七彩跑马灯驱动代码，也是我熬夜写的接口！”';
    return {
      title: '突发修罗场 · 器阁与锻庭的“头号技术搭档之争”',
      sceneHint: '天机器阁 · 暴力拆门',
      leftLine: isPeiLeft ? peiLine : suLine,
      rightLine: isPeiLeft ? suLine : peiLine,
      leftChoiceLabel: isPeiLeft
        ? '现场联调：“疏影把重剑插进器阁测试台！晚星刚写好 2.0 声控爆闪固件，咱仨一起联调！”'
        : '科学排期：“今天先帮晚星把星盘补丁上线，明天全天归疏影试剑喝酒！”',
      rightChoiceLabel: isPeiLeft
        ? '力挺苏晚星：“星盘重构关系宗门安危，明天一定陪疏影试重剑！”'
        : '跟着裴疏影：“走，去百炼试剑台把 2.0 声控灯光跑马灯测一遍！”',
      bothChoiceLabel:
        '作死端水：“物理输出和底层代码都是我的翅膀，你们俩我都舍不得放手！”',
    };
  }

  if (pairSet.has('shen_yanqiu') && pairSet.has('murong_fei')) {
    const isShenLeft = leftId === 'shen_yanqiu';
    const shenLine =
      '“绯月魔宫少宫主，深夜私闯我太素剑雪峰，意欲何为？……昨晚，你什么时候答应陪她吃宵夜的？”';
    const murongLine =
      '“沈大剑仙紧张什么？本宫只是来找小道士兑现昨晚陪我吃宵夜的约定罢了——太素连弟子晚上吃什么都要管？”';
    return {
      title: '突发修罗场 · 星台月夜的“正魔修罗场”',
      sceneHint: '剑雪峰 · 冰火相撞',
      leftLine: isShenLeft ? shenLine : murongLine,
      rightLine: isShenLeft ? murongLine : shenLine,
      leftChoiceLabel: isShenLeft
        ? '急中生智：“师姐别误会！少宫主冒风险来送萧沉的绝密线报，宵夜只是接头暗号！”'
        : '护住慕容绯：“师姐息怒，少宫主此番真是来互通魔宫与萧沉的情报的！”',
      rightChoiceLabel: isShenLeft
        ? '拉住慕容绯：“少宫主先吃串糖葫芦消消气，情报咱们进亭细谈！”'
        : '坚定站沈砚秋：“剑雪峰重地不可久留，我替师姐送少宫主下山！”',
      bothChoiceLabel:
        '作死端水：“正道师姐和魔道少主都是我的翅膀，咱们三个一起赏雪多和谐！”',
    };
  }

  return {
    title: `【${CHARACTER_DEFS[leftId].name}】与【${CHARACTER_DEFS[rightId].name}】同时堵在了你房门口！`,
    sceneHint: '突发高能 · 道侣吃醋修罗场',
    leftLine:
      '“听说你昨晚又去陪别人唠嗑了？行啊，今天你当面说清楚，到底先陪我去逛星台，还是去她那儿？”',
    rightLine:
      '“哼，我特意带了最珍贵的灵茶找你，结果撞见某人也在——你今天选谁，可想好了再答！”',
    leftChoiceLabel: `坚定走向【${CHARACTER_DEFS[leftId].name}】：“当然先陪你，别吃醋啦！”`,
    rightChoiceLabel: `坚定走向【${CHARACTER_DEFS[rightId].name}】：“你的灵茶我最爱，走！”`,
    bothChoiceLabel:
      '硬着头皮端水：“小孩子才做选择，你们都是我的翅膀！”（高危：大概率翻车触发搞笑 BE！）',
  };
}

/**
 * 参考《不问凡尘》「道侣之间互相吃醋」突发修罗场 + 新版4场剧场版剧本
 */
export function ShuraEventModal({ pair, onResolve }: Props) {
  if (!pair) return null;
  const [leftId, rightId] = pair;
  const left = CHARACTER_DEFS[leftId];
  const right = CHARACTER_DEFS[rightId];
  if (!left || !right) return null;

  const preset = getShuraPreset(leftId, rightId);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl border-2 border-rose-400/70 bg-[#120b18]/98 p-6 shadow-[0_0_60px_rgba(244,63,94,0.32)]">
        <div className="mb-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-200">
            <Flame className="h-3.5 w-3.5" />
            {preset.sceneHint}
          </span>
          <h3 className="mt-2 font-serif-cn text-xl sm:text-2xl font-bold text-amber-100">
            {preset.title}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-300/35 bg-white/5 p-3.5">
            <div className="flex items-center gap-2.5">
              <img
                src={left.portraitUrl}
                alt={left.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-12 w-12 rounded-full border-2 border-amber-300 object-cover object-top"
              />
              <div>
                <p className="font-serif-cn text-sm font-bold text-amber-100">{left.name}</p>
                <p className="text-[11px] text-slate-400">{left.title}</p>
              </div>
            </div>
            <p className="mt-2.5 font-serif-cn text-xs leading-relaxed text-amber-50/95">
              {preset.leftLine}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-300/35 bg-white/5 p-3.5">
            <div className="flex items-center gap-2.5">
              <img
                src={right.portraitUrl}
                alt={right.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-12 w-12 rounded-full border-2 border-rose-300 object-cover object-top"
              />
              <div>
                <p className="font-serif-cn text-sm font-bold text-rose-100">{right.name}</p>
                <p className="text-[11px] text-slate-400">{right.title}</p>
              </div>
            </div>
            <p className="mt-2.5 font-serif-cn text-xs leading-relaxed text-rose-50/95">
              {preset.rightLine}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <Button
            size="lg"
            onClick={() => onResolve('left')}
            className="h-auto whitespace-normal py-2.5 text-left justify-start gap-2 bg-gradient-to-r from-amber-500/90 to-amber-300 font-serif-cn text-xs sm:text-sm font-bold text-slate-950"
          >
            <Heart className="h-4 w-4 shrink-0" />
            <span>
              {preset.leftChoiceLabel}（{left.name} +12）
            </span>
          </Button>
          <Button
            size="lg"
            onClick={() => onResolve('right')}
            className="h-auto whitespace-normal py-2.5 text-left justify-start gap-2 bg-gradient-to-r from-rose-500/90 to-pink-300 font-serif-cn text-xs sm:text-sm font-bold text-slate-950"
          >
            <Heart className="h-4 w-4 shrink-0" />
            <span>
              {preset.rightChoiceLabel}（{right.name} +12）
            </span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => onResolve('both')}
            className="h-auto whitespace-normal py-2.5 text-left justify-start gap-2 border-rose-400/50 bg-rose-950/40 font-serif-cn text-xs sm:text-sm text-rose-100 hover:bg-rose-500/20"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{preset.bothChoiceLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
