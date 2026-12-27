/* ============================================================
 * lighting.js · 光位定义与判定
 * ------------------------------------------------------------
 * 方位角 az：以模特正前方为 0°，观众右手侧为正、左手侧为负（俯视顺时针为正）
 * 高度角 el：以与眼睛齐平为 0°，向上为正，向下为负
 * 距离    d：光源到脸部中心的直线距离
 * ============================================================ */
(function (root) {
  'use strict';

  const PRESETS = [
    {
      id: 'flat', name: '平光', en: 'Flat / Frontal',
      az: 0, el: 6, intensity: 1.0, ambient: 0.16,
      where: '光源在镜头附近，与眼睛齐平，正对脸部。',
      effect: '整张脸的受光量几乎相同，阴影被压到轮廓之外。细节全部摊平，鼻梁、颧骨、下颌的立体感都消失了。',
      use: '皮肤瑕疵最少、最"干净"的一种光，证件照与电商常用；代价是脸变平、变宽。',
    },
    {
      id: 'butterfly', name: '蝴蝶光', en: 'Butterfly / Paramount',
      az: 0, el: 45, intensity: 1.0, ambient: 0.12,
      where: '光源在正前方偏上约 45°，灯头正对鼻梁中线。',
      effect: '鼻尖下方落下一小块对称的蝶形阴影，两侧颧骨下各有一道浅影，下巴与颈部分离。',
      use: '好莱坞美人光的原型。对骨相平整、五官对称的脸最有效，会让脸显得窄而立体。',
    },
    {
      id: 'loop', name: '环形光', en: 'Loop',
      az: 32, el: 36, intensity: 1.0, ambient: 0.12,
      where: '光源从正前方抬起 35° 左右，再向一侧偏移 30° 出头。',
      effect: '鼻影从鼻翼斜向下落到嘴角外侧，但不会碰到暗侧脸颊，形状像一个小环。',
      use: '最通用的人像光位，几乎不挑脸型，也是最接近窗光的日常光。',
    },
    {
      id: 'rembrandt', name: '伦勃朗光', en: 'Rembrandt',
      az: 48, el: 40, intensity: 1.0, ambient: 0.10,
      where: '光源偏侧约 45°、抬高 40°，光轴指向脸的暗侧。',
      effect: '暗侧脸颊上留出一块倒三角形的亮区，被眉骨阴影、鼻影、颧骨阴影三面围住。',
      use: '戏剧性最强的基础光位，适合表现性格与年龄，皱纹和骨骼转折都会被放大。',
    },
    {
      id: 'split', name: '分割光', en: 'Split / Side',
      az: 88, el: 12, intensity: 1.0, ambient: 0.10,
      where: '光源几乎贴着耳朵的位置，与面部平行（90°）。',
      effect: '鼻梁中线成为明暗分界线，半张脸全亮、半张脸全暗，眼窝深浅立刻分晓。',
      use: '强调轮廓与情绪，双人对话、犯罪题材常见；对鼻梁不正、脸型不对称极其敏感。',
    },
    {
      id: 'side45', name: '前侧光', en: '45° Key',
      az: 45, el: 8, intensity: 1.0, ambient: 0.12,
      where: '光源偏侧 45°、与眼睛齐平，是最经典的"主光位"。',
      effect: '明暗过渡落在颧骨到下颌之间，脸的立体感被拉出来，同时保留了正面的可读性。',
      use: '外景、采访、证件照升级版都用它；比平光立体，比伦勃朗光温和。',
    },
    {
      id: 'top', name: '顶光', en: 'Top / Overhead',
      az: 0, el: 74, intensity: 1.0, ambient: 0.22,
      where: '光源从头顶上方近乎垂直地压下来。',
      effect: '眉骨投下深影，眼窝变成两个黑洞，鼻下和下颌下出现浓重的黑影，额头最亮。',
      use: '正午户外的光。人像里通常要回避，除非要表现压抑、审讯、疲惫。',
    },
    {
      id: 'under', name: '底光', en: 'Under / Uplight',
      az: 0, el: -38, intensity: 1.0, ambient: 0.20,
      where: '光源在脸部下方，向上打。',
      effect: '光从下颌往上扫，鼻孔、眉骨下方被照亮，眼窝与额头反而陷入阴影。',
      use: '恐怖片与篝火故事的经典光位。日常几乎不用，但能有效说明"光的方向决定情绪"。',
    },
    {
      id: 'rim', name: '侧逆光', en: 'Rim / Kick',
      az: 128, el: 28, intensity: 1.1, ambient: 0.26,
      where: '光源在模特侧后方，与镜头约成 130°。',
      effect: '脸颊外缘、发丝、下颌线被勾出一条亮边，正脸落进阴影，轮廓从背景里跳出来。',
      use: '常作轮廓光使用，把人从背景中剥离；单独使用时正脸需要另一盏补光。',
    },
    {
      id: 'back', name: '逆光', en: 'Backlight',
      az: 172, el: 24, intensity: 1.1, ambient: 0.32,
      where: '光源在模特正后方，正对镜头方向照过来。',
      effect: '脸几乎全暗，只剩头顶与两侧的轮廓光。曝光若按脸来定，背景会整个过曝。',
      use: '剪影、氛围光的起点。人像里通常要与正面主光配合，形成三灯结构。',
    },
  ];

  /** 根据当前角度判定处于哪种光位 */
  function classify(az, el) {
    const a = Math.abs(az);
    if (el <= -14) return { key: 'under', label: '底光', tone: 'warn' };
    if (el >= 70) return { key: 'top', label: '顶光', tone: 'warn' };
    if (a >= 150) return { key: 'back', label: '逆光', tone: 'cool' };
    if (a >= 108) return { key: 'rim', label: '侧逆光', tone: 'cool' };
    if (a >= 68) return { key: 'split', label: '分割光', tone: 'strong' };
    if (a >= 40) {
      return el >= 28
        ? { key: 'rembrandt', label: '伦勃朗光', tone: 'strong' }
        : { key: 'side45', label: '前侧光', tone: 'normal' };
    }
    if (a >= 20) return { key: 'loop', label: '环形光', tone: 'normal' };
    if (el >= 28) return { key: 'butterfly', label: '蝴蝶光', tone: 'normal' };
    return { key: 'flat', label: '平光', tone: 'base' };
  }

  /** 判定与预设的接近程度，用于点亮预设按钮 */
  function nearestPreset(az, el) {
    let best = null, bestD = 1e9;
    for (const p of PRESETS) {
      let da = Math.abs(p.az - az);
      if (da > 180) da = 360 - da;
      const d = da * da * 1.0 + (p.el - el) * (p.el - el) * 0.55;
      if (d < bestD) { bestD = d; best = p; }
    }
    return { preset: best, dist: Math.sqrt(bestD) };
  }

  root.LightLabPresets = { PRESETS, classify, nearestPreset };
})(typeof window !== 'undefined' ? window : globalThis);
