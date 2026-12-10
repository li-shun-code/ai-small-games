import { useMemo, useState } from 'react';
import { Shield, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, ROMANCE_IDS } from '../data/characters';
import {
  DESTINY_PERKS,
  getTribulationQuestionForRealm,
  type DestinyPerkDef,
} from '../data/expansions';
import type { CharacterId, CharacterRuntime } from '../types';

interface Props {
  open: boolean;
  nextRealmIndex: number;
  nextRealmLabel: string;
  characters: Record<CharacterId, CharacterRuntime>;
  ownedPerkIds: string[];
  onComplete: (payload: {
    protectorId: CharacterId;
    bonusMindset: number;
    perkId: string;
  }) => void;
}

export function BreakthroughTribulationModal({
  open,
  nextRealmIndex,
  nextRealmLabel,
  characters,
  ownedPerkIds,
  onComplete,
}: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [protectorId, setProtectorId] = useState<CharacterId>('shen_yanqiu');
  const [bonusMindset, setBonusMindset] = useState(12);
  const [outcomeMsg, setOutcomeMsg] = useState('');

  const question = useMemo(() => getTribulationQuestionForRealm(nextRealmIndex), [nextRealmIndex]);

  const candidatePerks: DestinyPerkDef[] = useMemo(() => {
    const pool = DESTINY_PERKS.filter((p) => !ownedPerkIds.includes(p.id));
    const source = pool.length >= 3 ? pool : DESTINY_PERKS;
    return [...source].sort(() => Math.random() - 0.5).slice(0, 3);
  }, [ownedPerkIds, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-400/50 bg-[#0b1022]/98 shadow-[0_0_60px_rgba(251,191,36,0.3)]">
        <div className="relative h-36 w-full overflow-hidden border-b border-amber-400/30">
          <img
            src="./assets/games/wendao-hongchen/bg_tribulation_peak.webp"
            alt="渡劫灵台"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1022] via-[#0b1022]/45 to-transparent" />
          <div className="absolute bottom-3 left-5">
            <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
              大境界渡劫仪式 · 冲击【{nextRealmLabel}】
            </span>
            <h3 className="mt-1 font-serif-cn text-xl font-bold text-amber-100">
              {step === 1 && '第一步 · 选择护法红颜'}
              {step === 2 && `第二步 · ${question.realmLabel}`}
              {step === 3 && '第三步 · 凝聚先天本命词条（三选一）'}
            </h3>
          </div>
        </div>

        <div className="p-5">
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-300">
                天劫将至，挑选一位红颜为你护法（该红颜好感度额外 +10，并在心魔关替你稳固道心）：
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROMANCE_IDS.map((id) => {
                  const def = CHARACTER_DEFS[id];
                  const rel = characters[id]?.relation ?? 0;
                  const active = protectorId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setProtectorId(id);
                      }}
                      className={`flex items-center gap-2 rounded-xl border p-2 text-left transition cursor-pointer ${
                        active
                          ? 'border-amber-400 bg-amber-500/20'
                          : 'border-white/10 bg-white/5 hover:border-amber-400/40'
                      }`}
                    >
                      <img
                        src={def.portraitUrl}
                        alt={def.name}
                        className="h-10 w-10 rounded-lg object-cover object-top"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-serif-cn text-xs font-bold text-amber-100">
                          {def.name}
                        </p>
                        <p className="text-[10px] text-emerald-300">好感 {rel}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <Button
                size="lg"
                onClick={() => {
                  sfx.pageTurn();
                  setStep(2);
                }}
                className="w-full gap-2 bg-gradient-to-r from-amber-400 to-amber-300 font-serif-cn font-bold text-slate-950"
              >
                <Shield className="h-4 w-4" />
                请 {CHARACTER_DEFS[protectorId].name} 护法，引动天劫！
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="rounded-xl border border-rose-400/30 bg-rose-950/25 p-3.5 text-sm leading-relaxed text-amber-50">
                {question.prompt}
              </p>
              <div className="space-y-2">
                {question.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sfx.breakthrough();
                      setBonusMindset(opt.bonusMindset);
                      setOutcomeMsg(opt.outcomeText);
                      setStep(3);
                    }}
                    className="w-full rounded-xl border border-amber-400/35 bg-white/5 px-4 py-3 text-left text-xs font-medium text-amber-100 hover:border-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              {outcomeMsg && (
                <p className="rounded-lg border border-emerald-400/30 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
                  <Zap className="mr-1 inline h-3.5 w-3.5" />
                  {outcomeMsg}（心境 +{bonusMindset}）
                </p>
              )}
              <p className="text-xs text-slate-300">
                天劫散尽、道果初成！从以下 3 枚先天词条中择一融入命格（永久生效）：
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {candidatePerks.map((perk) => (
                  <button
                    key={perk.id}
                    type="button"
                    onClick={() => {
                      sfx.victory();
                      onComplete({ protectorId, bonusMindset, perkId: perk.id });
                    }}
                    className="flex flex-col justify-between rounded-xl border border-amber-400/40 bg-white/5 p-3 text-left transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-500/15 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                          {perk.rarity}
                        </span>
                        <span className="text-[10px] text-emerald-300">{perk.tag}</span>
                      </div>
                      <h4 className="mt-2 font-serif-cn text-sm font-bold text-amber-100">
                        {perk.name}
                      </h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{perk.desc}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                      <Sparkles className="h-3 w-3" />
                      选择此本命词条
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
