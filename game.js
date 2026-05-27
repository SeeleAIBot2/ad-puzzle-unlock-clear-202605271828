const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const ui = {
  levelText: document.getElementById('levelText'),
  goalText: document.getElementById('goalText'),
  progressText: document.getElementById('progressText'),
  toast: document.getElementById('toast'),
  adOverlay: document.getElementById('adOverlay'),
  adPlacement: document.getElementById('adPlacement'),
  completeModal: document.getElementById('completeModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalDesc: document.getElementById('modalDesc'),
  modalBtn: document.getElementById('modalBtn'),
  restartBtn: document.getElementById('restartBtn'),
  clearBtn: document.getElementById('clearBtn'),
  unlockBtn: document.getElementById('unlockBtn'),
  shuffleBtn: document.getElementById('shuffleBtn')
};

const WORLD = {
  width: 390,
  height: 720,
  laneLeft: 66,
  laneRight: 324,
  floorY: 644,
  basket: { x: 145, y: 592, w: 100, h: 54 },
  gravity: 1480,
  shaftCenter: 195
};

const LEVELS = [
  {
    name: '第1关',
    goal: 3,
    stars: [
      { x: 175, y: 124 },
      { x: 195, y: 92 },
      { x: 215, y: 124 }
    ],
    obstacles: [
      { id: 'l1-lock-main', x: 118, y: 262, w: 154, h: 42, kind: 'crate', locked: true, removable: true, canShuffle: true },
      { id: 'l1-left', x: 76, y: 318, w: 84, h: 30, kind: 'straw', locked: false, removable: true, canShuffle: true },
      { id: 'l1-right', x: 230, y: 332, w: 80, h: 30, kind: 'straw', locked: false, removable: true, canShuffle: true }
    ],
    shuffleLayouts: [
      {
        'l1-lock-main': { x: 88, y: 284 },
        'l1-left': { x: 86, y: 344 },
        'l1-right': { x: 250, y: 284 }
      },
      {
        'l1-lock-main': { x: 224, y: 284 },
        'l1-left': { x: 86, y: 292 },
        'l1-right': { x: 230, y: 346 }
      }
    ]
  },
  {
    name: '第2关',
    goal: 3,
    stars: [
      { x: 175, y: 120 },
      { x: 195, y: 88 },
      { x: 215, y: 120 }
    ],
    obstacles: [
      { id: 'l2-top', x: 124, y: 222, w: 142, h: 28, kind: 'straw', locked: false, removable: true, canShuffle: true },
      { id: 'l2-mid-lock', x: 170, y: 316, w: 118, h: 40, kind: 'crate', locked: true, removable: true, canShuffle: true },
      { id: 'l2-left-support', x: 82, y: 366, w: 84, h: 28, kind: 'wood', locked: false, removable: true, canShuffle: true }
    ],
    shuffleLayouts: [
      {
        'l2-top': { x: 76, y: 238 },
        'l2-mid-lock': { x: 214, y: 330 },
        'l2-left-support': { x: 98, y: 388 }
      },
      {
        'l2-top': { x: 178, y: 238 },
        'l2-mid-lock': { x: 90, y: 330 },
        'l2-left-support': { x: 236, y: 374 }
      }
    ]
  },
  {
    name: '第3关',
    goal: 3,
    stars: [
      { x: 175, y: 132 },
      { x: 195, y: 98 },
      { x: 215, y: 132 }
    ],
    obstacles: [
      { id: 'l3-top', x: 118, y: 212, w: 150, h: 28, kind: 'straw', locked: false, removable: true, canShuffle: true },
      { id: 'l3-lock-left', x: 102, y: 302, w: 88, h: 40, kind: 'crate', locked: true, removable: true, canShuffle: true },
      { id: 'l3-lock-right', x: 200, y: 302, w: 88, h: 40, kind: 'crate', locked: true, removable: true, canShuffle: true },
      { id: 'l3-bottom', x: 145, y: 392, w: 100, h: 28, kind: 'wood', locked: false, removable: true, canShuffle: true }
    ],
    shuffleLayouts: [
      {
        'l3-top': { x: 80, y: 228 },
        'l3-lock-left': { x: 86, y: 320 },
        'l3-lock-right': { x: 222, y: 338 },
        'l3-bottom': { x: 214, y: 404 }
      },
      {
        'l3-top': { x: 182, y: 228 },
        'l3-lock-left': { x: 72, y: 350 },
        'l3-lock-right': { x: 206, y: 304 },
        'l3-bottom': { x: 116, y: 414 }
      }
    ]
  }
];

const state = {
  levelIndex: 0,
  level: null,
  selectedObstacleId: null,
  shuffleIndex: 0,
  adBusy: false,
  levelFinished: false,
  allFinished: false,
  toastTimer: 0,
  clouds: [
    { x: 40, y: 100, w: 58, h: 22, speed: 8 },
    { x: 300, y: 132, w: 72, h: 28, speed: -5 },
    { x: 180, y: 84, w: 46, h: 18, speed: 6 },
    { x: 265, y: 190, w: 52, h: 20, speed: -4 }
  ]
};

const AdBridge = {
  showRewardedAd(placement) {
    ui.adPlacement.textContent = `激励视频：${placement}`;
    ui.adOverlay.hidden = false;
    state.adBusy = true;
    const delay = 600 + Math.floor(Math.random() * 400);
    return new Promise((resolve) => {
      window.setTimeout(() => {
        ui.adOverlay.hidden = true;
        state.adBusy = false;
        resolve(true);
      }, delay);
    });
  }
};

function cloneLevel(index) {
  const src = LEVELS[index];
  return {
    name: src.name,
    goal: src.goal,
    shuffleLayouts: src.shuffleLayouts,
    stars: src.stars.map((star, i) => ({
      id: `star-${index}-${i}`,
      x: star.x,
      y: star.y,
      px: star.x,
      py: star.y,
      vx: (i - 1) * 8,
      vy: 0,
      radius: 13,
      collected: false
    })),
    obstacles: src.obstacles.map((ob) => ({ ...ob, removed: false, selected: false }))
  };
}

function loadLevel(index) {
  state.levelIndex = index;
  state.level = cloneLevel(index);
  state.selectedObstacleId = null;
  state.shuffleIndex = 0;
  state.levelFinished = false;
  state.allFinished = false;
  ui.completeModal.hidden = true;
  updateHUD();
  showToast('点击障碍可选中，再使用广告能力');
}

function updateHUD() {
  const level = state.level;
  const collected = level.stars.filter((star) => star.collected).length;
  ui.levelText.textContent = level.name;
  ui.goalText.textContent = `收集 ${collected} / ${level.goal}`;
  ui.progressText.textContent = '100%';
}

function showToast(text) {
  ui.toast.textContent = text;
  ui.toast.classList.add('show');
  if (state.toastTimer) {
    window.clearTimeout(state.toastTimer);
  }
  state.toastTimer = window.setTimeout(() => ui.toast.classList.remove('show'), 1600);
}

function getSelectedObstacle() {
  return state.level.obstacles.find((ob) => ob.id === state.selectedObstacleId && !ob.removed) || null;
}

function setSelectedObstacle(id) {
  state.selectedObstacleId = id;
  state.level.obstacles.forEach((ob) => {
    ob.selected = ob.id === id && !ob.removed;
  });
}

function pickObstacleAt(x, y) {
  const hit = [...state.level.obstacles]
    .filter((ob) => !ob.removed && ob.removable)
    .reverse()
    .find((ob) => x >= ob.x && x <= ob.x + ob.w && y >= ob.y && y <= ob.y + ob.h);
  if (hit) {
    setSelectedObstacle(hit.id);
    showToast(hit.locked ? '已选中上锁障碍，可用【解锁】' : '已选中障碍，可用【消除】');
  } else {
    setSelectedObstacle(null);
    showToast('未选中障碍，将自动寻找最挡路目标');
  }
}

function canvasPointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const touch = event.touches ? event.touches[0] : event;
  return {
    x: (touch.clientX - rect.left) * scaleX,
    y: (touch.clientY - rect.top) * scaleY
  };
}

function obstacleWeight(ob) {
  const center = ob.x + ob.w / 2;
  const shaftDistance = Math.abs(center - WORLD.shaftCenter);
  const inShaft = center > WORLD.laneLeft + 36 && center < WORLD.laneRight - 36 ? 120 : 0;
  return inShaft - shaftDistance - ob.y * 0.08 + (ob.locked ? 18 : 0);
}

function findBestObstacle(mode) {
  const selected = getSelectedObstacle();
  if (selected) {
    if (mode === 'unlock' && !selected.locked) {
      return null;
    }
    return selected;
  }

  const candidates = state.level.obstacles.filter((ob) => !ob.removed && ob.removable);
  if (mode === 'unlock') {
    return candidates.filter((ob) => ob.locked).sort((a, b) => obstacleWeight(b) - obstacleWeight(a))[0] || null;
  }
  if (mode === 'clear') {
    return candidates.sort((a, b) => obstacleWeight(b) - obstacleWeight(a))[0] || null;
  }
  return null;
}

function removeObstacle(target, reasonText) {
  if (!target) {
    return false;
  }
  target.removed = true;
  target.selected = false;
  if (state.selectedObstacleId === target.id) {
    state.selectedObstacleId = null;
  }
  state.level.stars.forEach((star) => {
    if (!star.collected && star.y + star.radius <= target.y + 8 && star.x > target.x - 8 && star.x < target.x + target.w + 8) {
      star.vy += 55;
    }
  });
  showToast(reasonText);
  return true;
}

async function useAbility(mode) {
  if (state.adBusy || state.levelFinished) {
    return;
  }

  if (mode === 'shuffle') {
    const success = await AdBridge.showRewardedAd('打乱');
    if (!success) {
      showToast('广告未完成，奖励未生效');
      return;
    }
    applyShuffle();
    return;
  }

  const target = findBestObstacle(mode);
  if (!target) {
    showToast(mode === 'unlock' ? '没有可解锁的障碍' : '没有可消除的障碍');
    return;
  }

  if (mode === 'unlock' && !target.locked) {
    showToast('当前选中目标未上锁，请改用【消除】');
    return;
  }

  const placementText = mode === 'unlock' ? '解锁' : '消除';
  const success = await AdBridge.showRewardedAd(placementText);
  if (!success) {
    showToast('广告未完成，奖励未生效');
    return;
  }

  if (mode === 'unlock') {
    removeObstacle(target, '奖励已生效：锁定障碍已解锁');
  } else {
    removeObstacle(target, '奖励已生效：挡路障碍已消除');
  }
}

function applyShuffle() {
  const level = state.level;
  const layouts = level.shuffleLayouts;
  if (!layouts || !layouts.length) {
    showToast('当前关卡没有可打乱对象');
    return;
  }
  const layout = layouts[state.shuffleIndex % layouts.length];
  level.obstacles.forEach((ob) => {
    if (ob.removed || !ob.canShuffle) {
      return;
    }
    const nextPos = layout[ob.id];
    if (nextPos) {
      ob.x = nextPos.x;
      ob.y = nextPos.y;
    }
  });
  level.stars.forEach((star, idx) => {
    if (!star.collected) {
      star.vx += idx % 2 === 0 ? -26 : 26;
      star.vy -= 20;
    }
  });
  state.shuffleIndex += 1;
  setSelectedObstacle(null);
  showToast('奖励已生效：障碍已打乱，通路刷新');
}

function resolveObstacleCollision(star, ob) {
  if (ob.removed) {
    return;
  }

  const r = star.radius;
  const prevBottom = star.py + r;
  const prevTop = star.py - r;
  const prevRight = star.px + r;
  const prevLeft = star.px - r;
  const nextBottom = star.y + r;
  const nextTop = star.y - r;
  const nextRight = star.x + r;
  const nextLeft = star.x - r;

  const overlapX = nextRight > ob.x && nextLeft < ob.x + ob.w;
  const overlapY = nextBottom > ob.y && nextTop < ob.y + ob.h;
  if (!overlapX || !overlapY) {
    return;
  }

  if (prevBottom <= ob.y && nextBottom >= ob.y) {
    star.y = ob.y - r;
    star.vy = Math.min(star.vy * -0.12, 0);
    star.vx *= 0.98;
    return;
  }
  if (prevTop >= ob.y + ob.h && nextTop <= ob.y + ob.h) {
    star.y = ob.y + ob.h + r;
    star.vy = Math.max(star.vy * -0.06, 8);
    return;
  }
  if (prevRight <= ob.x && nextRight >= ob.x) {
    star.x = ob.x - r;
    star.vx = Math.min(star.vx * -0.25, -16);
    return;
  }
  if (prevLeft >= ob.x + ob.w && nextLeft <= ob.x + ob.w) {
    star.x = ob.x + ob.w + r;
    star.vx = Math.max(star.vx * -0.25, 16);
    return;
  }

  const centerX = ob.x + ob.w / 2;
  star.x += star.x < centerX ? -6 : 6;
  star.vx += star.x < centerX ? -18 : 18;
}

function updateStars(dt) {
  const basket = WORLD.basket;
  state.level.stars.forEach((star) => {
    if (star.collected) {
      return;
    }

    star.px = star.x;
    star.py = star.y;
    star.vy += WORLD.gravity * dt;
    star.vx *= 0.998;
    star.x += star.vx * dt;
    star.y += star.vy * dt;

    if (star.x - star.radius < WORLD.laneLeft) {
      star.x = WORLD.laneLeft + star.radius;
      star.vx = Math.abs(star.vx) * 0.25;
    }
    if (star.x + star.radius > WORLD.laneRight) {
      star.x = WORLD.laneRight - star.radius;
      star.vx = -Math.abs(star.vx) * 0.25;
    }

    state.level.obstacles.forEach((ob) => resolveObstacleCollision(star, ob));

    if (
      star.y + star.radius >= basket.y + 8 &&
      star.x > basket.x + 12 &&
      star.x < basket.x + basket.w - 12 &&
      star.vy > 40
    ) {
      star.collected = true;
      star.vx = 0;
      star.vy = 0;
      updateHUD();
      showToast('奖励已生效：星星成功入篮');
      return;
    }

    if (star.y + star.radius > WORLD.floorY) {
      star.y = WORLD.floorY - star.radius;
      star.vy = Math.min(star.vy * -0.08, 0);
      star.vx *= 0.95;
    }
  });
}

function maybeFinishLevel() {
  if (state.levelFinished) {
    return;
  }
  const collected = state.level.stars.filter((star) => star.collected).length;
  if (collected >= state.level.goal) {
    state.levelFinished = true;
    const lastLevel = state.levelIndex === LEVELS.length - 1;
    state.allFinished = lastLevel;
    ui.modalTitle.textContent = lastLevel ? '全部完成' : '通关成功';
    ui.modalDesc.textContent = lastLevel ? '3 个原型关卡已完成，可重新开始体验。' : '奖励已生效，进入下一关。';
    ui.modalBtn.textContent = lastLevel ? '重新开始' : '继续';
    ui.completeModal.hidden = false;
    showToast(lastLevel ? '全部关卡完成' : '本关完成');
  }
}

function continueFromModal() {
  if (!state.levelFinished) {
    ui.completeModal.hidden = true;
    return;
  }
  if (state.allFinished) {
    loadLevel(0);
    return;
  }
  loadLevel(state.levelIndex + 1);
}

function updateClouds(dt) {
  state.clouds.forEach((cloud) => {
    cloud.x += cloud.speed * dt;
    if (cloud.speed > 0 && cloud.x - cloud.w > WORLD.width) {
      cloud.x = -cloud.w;
    }
    if (cloud.speed < 0 && cloud.x + cloud.w < 0) {
      cloud.x = WORLD.width + cloud.w;
    }
  });
}

function drawRoundedRect(x, y, w, h, r, fillStyle, strokeStyle) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#7ed6ff');
  grad.addColorStop(0.6, '#b7edff');
  grad.addColorStop(1, '#79c6ef');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  state.clouds.forEach((cloud) => {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, cloud.h * 0.65, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.w * 0.25, cloud.y - 5, cloud.h * 0.75, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.w * 0.5, cloud.y, cloud.h * 0.58, 0, Math.PI * 2);
    ctx.fill();
  });

  drawWalls();
  drawBasket();
}

function drawWalls() {
  drawRoundedRect(8, 126, 58, 442, 18, '#d48245', '#8e4f26');
  drawRoundedRect(324, 126, 58, 442, 18, '#d48245', '#8e4f26');
  drawRoundedRect(0, 560, 390, 90, 0, '#d1b07e', '#99663b');

  ctx.fillStyle = '#a85a2d';
  ctx.beginPath();
  ctx.moveTo(8, 126);
  ctx.lineTo(66, 126);
  ctx.lineTo(66, 96);
  ctx.lineTo(26, 68);
  ctx.lineTo(8, 84);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(324, 126);
  ctx.lineTo(382, 126);
  ctx.lineTo(382, 84);
  ctx.lineTo(364, 68);
  ctx.lineTo(324, 96);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(22, 150 + i * 42);
    ctx.lineTo(56, 150 + i * 42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(334, 150 + i * 42);
    ctx.lineTo(368, 150 + i * 42);
    ctx.stroke();
  }
}

function drawBasket() {
  const { x, y, w, h } = WORLD.basket;
  ctx.fillStyle = '#a5662e';
  ctx.fillRect(x, y + 14, w, h - 10);
  ctx.fillStyle = '#c98942';
  ctx.fillRect(x + 8, y + 6, w - 16, h - 18);
  ctx.strokeStyle = '#7a461d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 12);
  ctx.quadraticCurveTo(x + w / 2, y - 8, x + w - 10, y + 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(122,70,29,0.45)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 18 + i * 20, y + 18);
    ctx.lineTo(x + 18 + i * 20, y + h - 4);
    ctx.stroke();
  }
}

function drawObstacle(ob) {
  if (ob.removed) {
    return;
  }
  const base = ob.kind === 'straw' ? '#e8ca68' : ob.kind === 'crate' ? '#ae6b39' : '#b97d48';
  const edge = ob.kind === 'straw' ? '#ba9040' : '#7b4822';
  drawRoundedRect(ob.x, ob.y, ob.w, ob.h, 8, base, edge);

  ctx.strokeStyle = ob.kind === 'straw' ? '#c9a14a' : '#8b5528';
  ctx.lineWidth = 2;
  if (ob.kind === 'crate') {
    ctx.beginPath();
    ctx.moveTo(ob.x + 8, ob.y + 8);
    ctx.lineTo(ob.x + ob.w - 8, ob.y + ob.h - 8);
    ctx.moveTo(ob.x + ob.w - 8, ob.y + 8);
    ctx.lineTo(ob.x + 8, ob.y + ob.h - 8);
    ctx.stroke();
  } else {
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(ob.x + 8 + i * (ob.w / 5), ob.y + 4);
      ctx.lineTo(ob.x + 14 + i * (ob.w / 5), ob.y + ob.h - 4);
      ctx.stroke();
    }
  }

  if (ob.locked) {
    drawLock(ob.x + ob.w / 2, ob.y + ob.h / 2);
  }

  if (ob.selected) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(ob.x - 4, ob.y - 4, ob.w + 8, ob.h + 8);
    ctx.restore();
  }
}

function drawLock(cx, cy) {
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy - 10, 10, Math.PI, 0);
  ctx.stroke();
  drawRoundedRect(cx - 13, cy - 8, 26, 22, 5, '#f7cb4a', '#9d7020');
  ctx.fillStyle = '#8b6120';
  ctx.beginPath();
  ctx.arc(cx, cy + 1, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 1.5, cy + 1, 3, 7);
}

function drawStar(star) {
  if (star.collected) {
    return;
  }
  const spikes = 5;
  const outer = star.radius;
  const inner = star.radius * 0.46;
  let rot = Math.PI / 2 * 3;
  const cx = star.x;
  const cy = star.y;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outer);
  for (let i = 0; i < spikes; i += 1) {
    ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    rot += Math.PI / spikes;
    ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
    rot += Math.PI / spikes;
  }
  ctx.closePath();
  ctx.fillStyle = '#ffd64d';
  ctx.fill();
  ctx.strokeStyle = '#d18a19';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(cx - 3, cy - 4, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawArrowHint() {
  ctx.save();
  ctx.translate(WORLD.width / 2, 152);
  ctx.fillStyle = 'rgba(49, 125, 209, 0.18)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-22, -28);
  ctx.lineTo(22, -28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function render() {
  drawBackground();
  drawArrowHint();
  state.level.obstacles.forEach(drawObstacle);
  state.level.stars.forEach(drawStar);
}

let lastTime = 0;
function frame(ts) {
  const dt = Math.min((ts - lastTime) / 1000 || 0.016, 0.022);
  lastTime = ts;
  updateClouds(dt);
  if (!state.adBusy && !state.levelFinished) {
    updateStars(dt);
    maybeFinishLevel();
  }
  render();
  window.requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', (event) => {
  if (state.adBusy || state.levelFinished) {
    return;
  }
  const point = canvasPointFromEvent(event);
  pickObstacleAt(point.x, point.y);
});

ui.restartBtn.addEventListener('click', () => loadLevel(state.levelIndex));
ui.clearBtn.addEventListener('click', () => useAbility('clear'));
ui.unlockBtn.addEventListener('click', () => useAbility('unlock'));
ui.shuffleBtn.addEventListener('click', () => useAbility('shuffle'));
ui.modalBtn.addEventListener('click', continueFromModal);

loadLevel(0);
window.requestAnimationFrame(frame);

window.AdBridge = AdBridge;
