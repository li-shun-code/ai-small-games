import { useState } from 'react';
import { CheckCircle2, Heart, Lock, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { PET_DEFS, type PetDef, type PetId } from '../data/petsAndPuzzles';
import type { PetRuntimeState } from '../types';

interface Props {
  open: boolean;
  pets: Record<string, PetRuntimeState>;
  activePetId?: string | null;
  spiritStones: number;
  onClose: () => void;
  onUnlockPet: (petId: PetId) => void;
  onSetActivePet: (petId: PetId | null) => void;
  onFeedPet: (petId: PetId) => void;
}

export function PetPalaceModal({
  open,
  pets,
  activePetId,
  spiritStones,
  onClose,
  onUnlockPet,
  onSetActivePet,
  onFeedPet,
}: Props) {
  const [selectedId, setSelectedId] = useState<PetId>('pet_fox');
  const [puzzlePetId, setPuzzlePetId] = useState<PetId | null>(null);

  // 1. 绒绒：四象镜阵 (东 -> 南 -> 中 -> 西，跳过北)
  const [mirrorSeq, setMirrorSeq] = useState<string[]>([]);
  // 2. 充宝：四柱灵压 [2,5,3,6] -> [4,4,4,4]
  const [pillars, setPillars] = useState<[number, number, number, number]>([2, 5, 3, 6]);
  // 3. 小天：三重逻辑门
  const [switches, setSwitches] = useState<{ a: boolean; b: boolean; c: boolean }>({
    a: false,
    b: false,
    c: true,
  });
  // 4. 招财：天平称重
  const [toadPick, setToadPick] = useState<string>('');
  // 5. 星宝：四位天干星数 3723
  const [starCode, setStarCode] = useState<string>('');
  const [puzzleMsg, setPuzzleMsg] = useState<string>('');

  if (!open) return null;

  const selectedDef: PetDef = PET_DEFS.find((p) => p.id === selectedId) ?? PET_DEFS[0];
  const rt = pets[selectedDef.id] ?? {
    id: selectedDef.id,
    unlocked: false,
    intimacy: 0,
    evolutionStage: 1 as const,
  };
  const stageIdx = Math.min(2, Math.max(0, (rt.evolutionStage || 1) - 1));

  const openPuzzle = (petId: PetId) => {
    sfx.click();
    setPuzzlePetId(petId);
    setMirrorSeq([]);
    setPillars([2, 5, 3, 6]);
    setSwitches({ a: false, b: false, c: true });
    setToadPick('');
    setStarCode('');
    setPuzzleMsg('');
  };

  const handleMirrorClick = (dir: string) => {
    const target = ['东', '南', '中', '西'];
    const next = [...mirrorSeq, dir];
    const idx = next.length - 1;
    if (dir !== target[idx]) {
      sfx.defeat();
      setMirrorSeq([]);
      setPuzzleMsg('顺序不对，镜面灵光散乱重置！提示：按「东 → 南 → 中 → 西」顺时针点亮，跳过北位。');
      return;
    }
    sfx.click();
    setMirrorSeq(next);
    if (next.length === 4) {
      sfx.victory();
      onUnlockPet('pet_fox');
      setPuzzlePetId(null);
    }
  };

  const applyPillarOp = (op: '甲' | '乙' | '丙') => {
    sfx.click();
    const next: [number, number, number, number] = [...pillars] as [number, number, number, number];
    if (op === '甲') {
      next[0] += 1;
      next[1] -= 1;
    } else if (op === '乙') {
      next[2] += 1;
      next[3] -= 1;
    } else {
      next[0] += 1;
      next[3] -= 1;
    }
    setPillars(next);
    if (next[0] === 4 && next[1] === 4 && next[2] === 4 && next[3] === 4) {
      sfx.victory();
      onUnlockPet('pet_dragon');
      setPuzzlePetId(null);
    }
  };

  const checkSparrowLogic = () => {
    if (switches.a && switches.b && !switches.c) {
      sfx.victory();
      onUnlockPet('pet_sparrow');
      setPuzzlePetId(null);
    } else {
      sfx.defeat();
      setPuzzleMsg('逻辑校验未通过！要求：(A 且 B) 为真，且 非C 为真，即 A=开、B=开、C=关。');
    }
  };

  const checkToadPuzzle = (ans: string) => {
    setToadPick(ans);
    if (ans === '2') {
      sfx.victory();
      onUnlockPet('pet_toad');
      setPuzzlePetId(null);
    } else {
      sfx.defeat();
      setPuzzleMsg('不对哦！8枚分成 3-3-2 三组：先称 3 对 3，1次即可锁定所在组；再称 1 对 1，共只需 2 次！');
    }
  };

  const checkStarCode = () => {
    if (starCode.trim() === '3723') {
      sfx.victory();
      onUnlockPet('pet_star');
      setPuzzlePetId(null);
    } else {
      sfx.defeat();
      setPuzzleMsg('星数密匣纹丝不动！提示：三青(3) · 七玄(7) · 二仪(2) · 三曜(3)。');
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-400/45 bg-[#0b1224]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.25)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="font-serif-cn text-xl font-bold text-amber-100">🐾 灵宠仙苑 · 契约解谜与进化</h3>
            <p className="text-xs text-slate-400">
              破解机巧谜题收养 5 大灵宠，出战提供战斗 Buff 并每旬带来奇遇游历日记
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-4 overflow-y-auto md:grid-cols-[240px_1fr]">
          {/* 左侧 5 宠列表 */}
          <div className="space-y-2">
            {PET_DEFS.map((pet) => {
              const prt = pets[pet.id];
              const isUnlocked = Boolean(prt?.unlocked);
              const isActive = activePetId === pet.id;
              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setSelectedId(pet.id);
                    setPuzzlePetId(null);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    selectedId === pet.id
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-white/10 bg-white/5 hover:border-amber-400/40'
                  }`}
                >
                  <img
                    src={pet.imageUrl}
                    alt={pet.name}
                    className={`h-11 w-11 rounded-lg object-cover ${!isUnlocked ? 'grayscale opacity-60' : ''}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-serif-cn text-sm font-bold text-amber-100">
                        {pet.name}
                      </span>
                      {isActive && (
                        <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          出战中
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-400">
                      {isUnlocked ? `亲密 ${prt.intimacy}/100 · ${pet.stageNames[(prt.evolutionStage || 1) - 1]}` : '未契约 · 待解谜'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 右侧详情与解谜区 */}
          <div className="rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <img
                src={selectedDef.imageUrl}
                alt={selectedDef.name}
                className={`h-24 w-24 shrink-0 rounded-2xl border border-amber-400/40 object-cover ${
                  !rt.unlocked ? 'grayscale opacity-70' : ''
                }`}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif-cn text-lg font-bold text-amber-100">
                    {selectedDef.name} · {selectedDef.title}
                  </h4>
                  <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">
                    {rt.unlocked ? selectedDef.stageNames[stageIdx] : selectedDef.species}
                  </span>
                </div>
                <p className="mt-1 text-xs text-emerald-200/90">{selectedDef.passiveDesc}</p>
                <p className="mt-1 text-[11px] text-slate-400">解锁方式：{selectedDef.unlockHint}</p>
              </div>
            </div>

            {!rt.unlocked ? (
              <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-950/20 p-4">
                {puzzlePetId !== selectedDef.id ? (
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-xs text-amber-100">
                      <Lock className="h-4 w-4 text-amber-300" />
                      <span>尚未契约该灵宠，完成对应机关解谜即可收养！</span>
                    </div>
                    <Button
                      onClick={() => openPuzzle(selectedDef.id)}
                      className="bg-gradient-to-r from-amber-400 to-amber-300 font-serif-cn font-bold text-slate-950"
                    >
                      <Sparkles className="mr-1.5 h-4 w-4" />
                      开启解谜契约
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDef.id === 'pet_fox' && (
                      <>
                        <p className="text-xs text-amber-100">
                          【四象镜阵】请依次点击「东 → 南 → 中 → 西」唤醒绒绒（切勿点北）：
                          <span className="ml-2 text-emerald-300">
                            当前：{mirrorSeq.length > 0 ? mirrorSeq.join(' → ') : '未开始'}
                          </span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {['东', '南', '中', '西', '北'].map((d) => (
                            <Button
                              key={d}
                              size="sm"
                              variant="outline"
                              onClick={() => handleMirrorClick(d)}
                              className="border-amber-400/40 bg-black/40 text-amber-100"
                            >
                              {d}位镜面
                            </Button>
                          ))}
                        </div>
                      </>
                    )}

                    {selectedDef.id === 'pet_dragon' && (
                      <>
                        <p className="text-xs text-amber-100">
                          【四柱灵压调平】目标将四根灵柱全调至 <strong className="text-emerald-300">[4, 4, 4, 4]</strong>：
                        </p>
                        <div className="grid grid-cols-4 gap-2 text-center">
                          {pillars.map((val, i) => (
                            <div
                              key={i}
                              className="rounded-lg border border-sky-400/35 bg-black/45 py-2 text-sm font-bold text-sky-200"
                            >
                              柱{i + 1}: {val}
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => applyPillarOp('甲')}>
                            符甲（柱1 +1，柱2 -1）
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => applyPillarOp('乙')}>
                            符乙（柱3 +1，柱4 -1）
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => applyPillarOp('丙')}>
                            符丙（柱1 +1，柱4 -1）
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setPillars([2, 5, 3, 6])}>
                            重置
                          </Button>
                        </div>
                      </>
                    )}

                    {selectedDef.id === 'pet_sparrow' && (
                      <>
                        <p className="text-xs text-amber-100">
                          【三重星阵逻辑门】苏晚星要求输出 <code className="text-emerald-300">(A AND B) AND (NOT C) = 真</code>：
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(['a', 'b', 'c'] as const).map((k) => (
                            <Button
                              key={k}
                              size="sm"
                              variant="outline"
                              onClick={() => setSwitches((s) => ({ ...s, [k]: !s[k] }))}
                              className={
                                switches[k]
                                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                                  : 'border-white/20 bg-black/40 text-slate-300'
                              }
                            >
                              开关 {k.toUpperCase()}：{switches[k] ? 'ON' : 'OFF'}
                            </Button>
                          ))}
                          <Button size="sm" onClick={checkSparrowLogic} className="bg-amber-400 text-slate-950 font-bold">
                            校验激活
                          </Button>
                        </div>
                      </>
                    )}

                    {selectedDef.id === 'pet_toad' && (
                      <>
                        <p className="text-xs text-amber-100">
                          【九娘天平智斗】8枚外形一样的灵石铜钱里有 1 枚较轻的假币，用无砝码天平最少称几次必能找出？
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {['1', '2', '3', '4'].map((ans) => (
                            <Button
                              key={ans}
                              size="sm"
                              variant="outline"
                              onClick={() => checkToadPuzzle(ans)}
                              className={toadPick === ans ? 'border-amber-400' : ''}
                            >
                              最少 {ans} 次
                            </Button>
                          ))}
                        </div>
                      </>
                    )}

                    {selectedDef.id === 'pet_star' && (
                      <>
                        <p className="text-xs text-amber-100">
                          【藏经阁星辰密匣】口诀：“三青映东、七玄镇北、二仪定中、三曜归西”，输入四位星数密码：
                        </p>
                        <div className="flex gap-2">
                          <input
                            value={starCode}
                            onChange={(e) => setStarCode(e.target.value)}
                            placeholder="4位数字"
                            maxLength={4}
                            className="w-32 rounded-lg border border-amber-400/40 bg-black/50 px-3 py-1.5 text-sm text-amber-100 outline-none"
                          />
                          <Button size="sm" onClick={checkStarCode} className="bg-amber-400 text-slate-950 font-bold">
                            开启密匣
                          </Button>
                        </div>
                      </>
                    )}

                    {puzzleMsg && <p className="text-xs text-rose-300">{puzzleMsg}</p>}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                  <div>
                    <p className="text-xs text-slate-300">
                      亲密度：<strong className="text-amber-300">{rt.intimacy} / 100</strong>
                      <span className="ml-2 text-[11px] text-slate-400">
                        （40 二阶进化 · 80 三阶终极形态）
                      </span>
                    </p>
                    <div className="mt-1.5 h-2 w-48 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-rose-400 to-amber-300"
                        style={{ width: `${Math.min(100, rt.intimacy)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={spiritStones < 25 || rt.intimacy >= 100}
                      onClick={() => onFeedPet(selectedDef.id)}
                      className="gap-1 bg-rose-500/20 text-rose-100 border border-rose-400/40 hover:bg-rose-500/30"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      投喂灵果 (25灵石/+15亲密)
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onSetActivePet(activePetId === selectedDef.id ? null : selectedDef.id)}
                      className={
                        activePetId === selectedDef.id
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-amber-400 text-slate-950 font-bold'
                      }
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                      {activePetId === selectedDef.id ? '取消出战' : '设为出战灵宠'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
