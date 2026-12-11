/**
 * 《问道红尘》Gemini 对话页一键批量下载美术素材脚本
 * 用法：
 * 1. 在 Gemini 对话页将整段对话从顶部滚动到底部，确保全部 173 张 AI 生成图均已加载进 DOM。
 * 2. 打开浏览器开发者工具 Console（Chrome 首次粘贴需先手动输入 allow pasting 回车）。
 * 3. 复制本文件全部内容粘贴到 Console 回车，点击右上角悬浮条「选目录直存」选择
 *    public/assets/games/wendao-hongchen 目录即可自动无损导出（自动覆盖旧版表情，最终落盘 171 张）。
 */
(() => {
  const HEROINE_SUFFIXES = [
    '', '_combat', '_dual', '_expr', '_expr_extra',
    '_outfit_festival', '_outfit_bond', '_outfit_casual'
  ];
  const fullSet = name => HEROINE_SUFFIXES.map(s => name + s);

  const ORDERED_IDS = [
    // Batch 1 (7)
    'cover', 'map_jiuxiao_world',
    'shen_yanqiu', 'shen_yanqiu_combat', 'shen_yanqiu_dual',
    'shen_yanqiu_expr', 'shen_yanqiu_expr_extra',
    // Batch 2 (21)
    'shen_yanqiu_expr', 'shen_yanqiu_expr_extra',
    'shen_yanqiu_outfit_festival', 'shen_yanqiu_outfit_bond', 'shen_yanqiu_outfit_casual',
    ...fullSet('jiang_zhiwei'), ...fullSet('pei_shuying'),
    // Batch 3 (24)
    ...fullSet('yun_qingluo'), ...fullSet('wen_qingci'), ...fullSet('nangong_qingtan'),
    // Batch 4 (24)
    ...fullSet('xie_fuguang'), ...fullSet('su_wanxing'), ...fullSet('qin_shuyu'),
    // Batch 5 (24)
    ...fullSet('rong_zhaohua'), ...fullSet('murong_fei'), ...fullSet('ji_xuanyin'),
    // Batch 6 (24)
    ...fullSet('qu_youtan'), ...fullSet('chu_hanyi'), ...fullSet('shang_zhuohua'),
    // Batch 7 (14)
    'taisu_zhenren', 'taisu_zhenren_expr',
    'gu_changfeng', 'gu_changfeng_expr',
    'lu_hanzhou', 'lu_hanzhou_expr',
    'pei_lie', 'pei_lie_expr',
    'xiao_chen', 'xiao_chen_expr',
    'mo_xuanzi', 'mo_xuanzi_expr',
    'npc_sect_female', 'npc_merchant',
    // Batch 8 (13)
    'pet_fox', 'pet_dragon', 'pet_sparrow', 'pet_toad', 'pet_star',
    'boss_star_dragon', 'boss_celestial_phoenix',
    'monster_nine_tail_fox', 'monster_abyss_beast', 'monster_spirit_ape',
    'monster_crimson_lotus', 'monster_thunder_roc', 'monster_bone_general',
    // Batch 9 (11)
    'bg_taisu_terrace', 'bg_taisu_main_hall', 'bg_herb_garden',
    'bg_snow_sword_peak', 'bg_tianji_workshop', 'bg_battle_arena',
    'bg_mirage_market', 'bg_mirage_treasure_hall', 'bg_tingchao_teahouse',
    'bg_jinhuo_forge_hall', 'bg_bailian_sword_stage',
    // Batch 10 (11)
    'bg_youwei_star_pavilion', 'bg_moying_library',
    'bg_feiyue_main_hall', 'bg_blood_moon_altar',
    'bg_wild_cliff_slope', 'bg_wild_bamboo_forest', 'bg_wild_cold_abyss',
    'bg_wild_star_abyss', 'bg_immortal_cave', 'bg_tribulation_peak',
    'bg_secret_realm_ruin'
  ];

  const JPG_IDS = new Set([
    'cover', 'map_jiuxiao_world',
    ...ORDERED_IDS.filter(id => id.startsWith('bg_'))
  ]);

  function expectedShape(id) {
    if (id.startsWith('pet_') || id.startsWith('boss_') || id.startsWith('monster_')) return 'square';
    if (id === 'cover' || id === 'map_jiuxiao_world' || id.startsWith('bg_') || id.endsWith('_expr') || id.endsWith('_expr_extra')) return 'landscape';
    return 'portrait';
  }

  function actualShape(img) {
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return 'unknown';
    if (Math.abs(w - h) <= Math.max(w, h) * 0.05) return 'square';
    return w > h ? 'landscape' : 'portrait';
  }

  function collectImages() {
    const seenSrc = new Set();
    const imgs = [];
    document.querySelectorAll('img.image.loaded, img[alt*="由 AI 生成"], img[src^="blob:"]').forEach(img => {
      const src = img.currentSrc || img.src;
      if (!src || seenSrc.has(src)) return;
      if ((img.naturalWidth || 0) < 256) return;
      seenSrc.add(src);
      imgs.push(img);
    });

    const mismatches = [];
    const map = new Map();
    if (imgs.length === ORDERED_IDS.length) {
      imgs.forEach((img, i) => {
        const id = ORDERED_IDS[i];
        const exp = expectedShape(id);
        const act = actualShape(img);
        if (act !== 'unknown' && exp !== act) {
          mismatches.push({ index: i, id, expected: exp, actual: act, w: img.naturalWidth, h: img.naturalHeight });
        }
        map.set(id, { id, src: img.currentSrc || img.src, img });
      });
    }

    console.log(`[问道红尘] 扫描到 ${imgs.length} / ${ORDERED_IDS.length} 张 AI 图，去重有效 ${map.size} 张`);
    if (mismatches.length) console.warn('[问道红尘] 比例不一致项：', mismatches);
    return { imgs, map, mismatches };
  }

  // 直接从已解码的同源 blob <img> 通过 canvas 无损导出，绕过 CSP connect-src 限制
  async function exportImageBlob({ id, img }) {
    if (!img.complete) await img.decode().catch(() => {});
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const isJpg = JPG_IDS.has(id);
    const mime = isJpg ? 'image/jpeg' : 'image/png';
    const blob = await new Promise((resolve, reject) =>
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), mime, isJpg ? 0.95 : undefined)
    );
    return { blob, ext: isJpg ? 'jpg' : 'png' };
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  document.getElementById('wdhc-dl-bar')?.remove();
  const bar = document.createElement('div');
  bar.id = 'wdhc-dl-bar';
  Object.assign(bar.style, {
    position: 'fixed', top: '16px', right: '16px', zIndex: 999999,
    background: '#16181d', color: '#fff', padding: '12px 14px',
    borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,.35)',
    fontFamily: 'system-ui, sans-serif', fontSize: '13px',
    display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '280px'
  });

  const status = document.createElement('div');
  const btnRow = document.createElement('div');
  btnRow.style.display = 'flex';
  btnRow.style.gap = '6px';

  const makeBtn = (label, bg) => {
    const b = document.createElement('button');
    b.textContent = label;
    Object.assign(b.style, {
      border: 'none', borderRadius: '6px', padding: '6px 10px',
      background: bg, color: '#fff', cursor: 'pointer', fontSize: '12px'
    });
    return b;
  };

  function updateStatus() {
    const res = collectImages();
    if (res.imgs.length !== ORDERED_IDS.length) {
      status.textContent = `已扫 ${res.imgs.length} / ${ORDERED_IDS.length} 张（请滚全对话后点重扫）`;
    } else if (res.mismatches.length) {
      status.textContent = `已扫 173/173，但有 ${res.mismatches.length} 张比例异常（看 Console）`;
    } else {
      status.textContent = `173 / 173 · 比例校验全部通过 ✅（将保存 171 张）`;
    }
    return res;
  }

  const btnRescan = makeBtn('重扫', '#4b5563');
  const btnFolder = makeBtn('选目录直存', '#2563eb');
  const btnLegacy = makeBtn('逐张下载', '#059669');
  const btnClose = makeBtn('×', '#374151');

  btnRescan.onclick = updateStatus;

  btnFolder.onclick = async () => {
    const { imgs, map, mismatches } = updateStatus();
    if (imgs.length !== ORDERED_IDS.length) {
      return alert(`当前只扫到 ${imgs.length} 张（需要 ${ORDERED_IDS.length} 张），请先把对话从顶滚到底后再点「重扫」。`);
    }
    if (mismatches.length && !confirm(`检测到 ${mismatches.length} 张比例异常（详情见 Console），仍要继续保存吗？`)) return;
    if (!window.showDirectoryPicker) return alert('当前浏览器不支持选目录直存，请改点「逐张下载」。');
    const dir = await window.showDirectoryPicker({ mode: 'readwrite' });
    let ok = 0, fail = 0;
    for (const item of map.values()) {
      try {
        const { blob, ext } = await exportImageBlob(item);
        const fh = await dir.getFileHandle(`${item.id}.${ext}`, { create: true });
        const writable = await fh.createWritable();
        await writable.write(blob);
        await writable.close();
        ok++;
      } catch (e) {
        fail++;
        console.error(`写入失败: ${item.id}`, e);
      }
      status.textContent = `直存进度：${ok + fail} / ${map.size}（失败 ${fail}）`;
    }
    status.textContent = `完成！成功写入 ${ok} 张${fail ? `，失败 ${fail} 张` : ''} ✅`;
  };

  btnLegacy.onclick = async () => {
    const { imgs, map, mismatches } = updateStatus();
    if (imgs.length !== ORDERED_IDS.length) {
      return alert(`当前只扫到 ${imgs.length} 张（需要 ${ORDERED_IDS.length} 张），请先把对话从顶滚到底后再点「重扫」。`);
    }
    if (mismatches.length && !confirm(`检测到 ${mismatches.length} 张比例异常（详情见 Console），仍要继续下载吗？`)) return;
    let ok = 0, fail = 0;
    for (const item of map.values()) {
      try {
        const { blob, ext } = await exportImageBlob(item);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${item.id}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        ok++;
      } catch (e) {
        fail++;
        console.error(`下载失败: ${item.id}`, e);
      }
      status.textContent = `下载进度：${ok + fail} / ${map.size}（失败 ${fail}）`;
      await sleep(300);
    }
    status.textContent = `完成！已触发下载 ${ok} 张${fail ? `，失败 ${fail} 张` : ''} ✅`;
  };

  btnClose.onclick = () => bar.remove();

  btnRow.append(btnRescan, btnFolder, btnLegacy, btnClose);
  bar.append(status, btnRow);
  document.body.appendChild(bar);
  updateStatus();
})();
