# ad-puzzle-unlock-clear

一个可直接 `file://` 打开的竖屏 H5 休闲解谜原型，模拟广告激励能力：**解锁 / 消除 / 打乱**。

## 文件
- `index.html`：页面结构与 HUD
- `styles.css`：竖屏卡通 UI 样式
- `game.js`：Canvas 渲染、关卡逻辑、广告 mock 接口

## 玩法
1. 打开 `index.html`。
2. 目标是让 3 颗星星落入底部篮子。
3. 点击障碍可选中目标：
   - **解锁**：优先用于带锁木箱/草块
   - **消除**：删除选中的障碍；未选中时自动找最挡路的
   - **打乱**：重排当前关卡的可移动障碍，制造新通路
4. 共 3 关，通关后自动进入下一关，全部完成后可重新开始。

## 广告接口
当前通过全局对象暴露：

```js
window.AdBridge.showRewardedAd(placement).then((success) => {
  if (success) {
    // 发放奖励
  }
});
```

默认行为：
- 展示一个“广告播放中”遮罩
- 0.6~1.0 秒后返回 `true`
- 后续接真实 SDK 时，只需要替换 `game.js` 里的 `AdBridge.showRewardedAd()` 实现

## 本地验证
```bash
node --check game.js
```

建议直接浏览器打开 `index.html` 体验。