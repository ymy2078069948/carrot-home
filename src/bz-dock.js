/* bz plugin integration dock for Carrot Home main dashboard. */
function carrotBzDockCore() {
  const PRIMARY_ITEMS = [
    { id: 'diary', label: '日记本', icon: 'notebook-pen', commandId: 'bz-diary-open', accent: '#7c5cff' },
    { id: 'memo', label: '备忘录', icon: 'check-square', commandId: 'bz-memo-open', accent: '#3b82f6' },
    { id: 'bookshelf', label: '书库', icon: 'book-open', commandId: 'bz-bookshelf-open', accent: '#b45309' },
    { id: 'cinema', label: '影院', icon: 'film', commandId: 'bz-cinema-open', accent: '#e11d48' },
    { id: 'gameshelf', label: '游戏库', icon: 'gamepad-2', commandId: 'bz-gameshelf-open', accent: '#10b981' },
    { id: 'belongings', label: '归物本', icon: 'package', commandId: 'bz-belongings-open', accent: '#f59e0b' },
    { id: 'clipbook', label: '剪藏本', icon: 'scissors', commandId: 'bz-clipbook-open', accent: '#06b6d4' },
    { id: 'smartcat', label: '小橘', icon: 'cat', commandId: 'bz-smartcat-open', accent: '#f97316' },
  ];
  const EXTRA_ITEMS = [
    { id: 'diary-write', label: '写日记', icon: 'pen-line', commandId: 'bz-diary-write', accent: '#7c5cff' },
    { id: 'favorites', label: '收藏本', icon: 'bookmark', commandId: 'bz-favorites-open', accent: '#ec4899' },
    { id: 'review', label: '复习计划', icon: 'graduation-cap', commandId: 'bz-review-open', accent: '#16a34a' },
    { id: 'knowledge', label: '知识盒', icon: 'box', commandId: 'bz-knowledge-open', accent: '#6366f1' },
    { id: 'secondbrain', label: '第二大脑', icon: 'brain', commandId: 'bz-secondbrain-panel', accent: '#8b5cf6' },
    { id: 'passwords', label: '密码本', icon: 'key-round', commandId: 'bz-password-vault-open', accent: '#0f766e' },
    { id: 'vault', label: '保险库', icon: 'shield-check', commandId: 'bz-encrypt-open', accent: '#dc2626' },
    { id: 'people', label: '脸谱', icon: 'users', commandId: 'bz-people-open', accent: '#db2777' },
    { id: 'dock', label: '工具坞', icon: 'wrench', commandId: 'bz-dock-open', accent: '#475569' },
    { id: 'bz-home', label: 'bz 首页', icon: 'layout-grid', commandId: 'bz-home-open', accent: '#7c3aed' },
    { id: 'bz-settings', label: 'bz 设置', icon: 'settings', commandId: 'bz-settings-panel-open', accent: '#64748b' },
  ];
  const isBzEnabled = (app) => app?.plugins?.enabledPlugins?.has?.('bz') === true;
  const resolveCommandId = (app, commandId) => {
    const candidates = commandId.startsWith('bz:')
      ? [commandId, commandId.slice(3)]
      : [commandId, `bz:${commandId}`];
    const cmdMap = app?.commands?.commands;
    if (cmdMap && typeof cmdMap === 'object') {
      const hit = candidates.find((id) => Boolean(cmdMap[id]));
      if (hit) return hit;
    }
    const list = app?.commands?.listCommands?.();
    if (Array.isArray(list) && list.length) {
      const hit = candidates.find((id) => list.some((c) => c && c.id === id));
      if (hit) return hit;
    }
    return null;
  };
  const isDockEnabled = (settings) => settings?.bzDockEnabled !== false;
  return { PRIMARY_ITEMS, EXTRA_ITEMS, isBzEnabled, resolveCommandId, isDockEnabled };
}

;(() => {
  const O = require('obsidian');
  const core = carrotBzDockCore();

  function renderBzDock(view) {
    const content = view?.contentEl;
    if (!content) return;
    content.querySelectorAll('.carrot-bz-dock').forEach((el) => el.remove());

    const settings = view.plugin?.settings;
    if (!core.isDockEnabled(settings) || !core.isBzEnabled(view.app)) return;

    const inner = content.querySelector('.hearth-inner');
    const board = content.querySelector('.hearth-dashboard');
    if (!inner || !board) return;

    const expanded = settings?.bzDockExpanded === true;
    const dock = document.createElement('section');
    dock.className = `carrot-bz-dock${expanded ? ' is-expanded' : ''}`;
    dock.setAttribute('aria-label', 'bz 快捷入口');

    const head = document.createElement('div');
    head.className = 'carrot-bz-dock-head';

    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'carrot-bz-dock-badge';
    badge.title = '打开 bz 内容首页';
    const badgeIcon = document.createElement('span');
    badgeIcon.className = 'carrot-bz-dock-badge-icon';
    if (typeof O.setIcon === 'function') O.setIcon(badgeIcon, 'sparkles');
    badge.appendChild(badgeIcon);
    const badgeText = document.createElement('span');
    badgeText.textContent = 'bz 百宝箱';
    badge.appendChild(badgeText);
    badge.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetId = core.resolveCommandId(view.app, 'bz-home-open');
      const ok = targetId && view.app.commands?.executeCommandById?.(targetId);
      if (!ok) new O.Notice('未找到 bz 内容首页命令，请确认 bz 插件已正常加载。');
    });
    head.appendChild(badge);

    const pills = document.createElement('div');
    pills.className = 'carrot-bz-dock-pills';

    const items = expanded
      ? [...core.PRIMARY_ITEMS, ...core.EXTRA_ITEMS]
      : core.PRIMARY_ITEMS;

    for (const item of items) {
      const resolvedId = core.resolveCommandId(view.app, item.commandId);
      const available = Boolean(resolvedId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `carrot-bz-pill${available ? '' : ' is-unavailable'}`;
      btn.style.setProperty('--bz-accent', item.accent);
      btn.title = available ? `打开 bz：${item.label}` : `“${item.label}”未启用，可在 bz 设置中开启`;

      const ico = document.createElement('span');
      ico.className = 'carrot-bz-pill-icon';
      if (typeof O.setIcon === 'function') O.setIcon(ico, item.icon);
      btn.appendChild(ico);

      const txt = document.createElement('span');
      txt.className = 'carrot-bz-pill-label';
      txt.textContent = item.label;
      btn.appendChild(txt);

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const cmdId = core.resolveCommandId(view.app, item.commandId);
        if (!cmdId) {
          new O.Notice(`bz 模块「${item.label}」未启用或未注册命令，请先在 bz 设置中开启。`);
          return;
        }
        view.app.commands?.executeCommandById?.(cmdId);
      });
      pills.appendChild(btn);
    }

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'carrot-bz-dock-toggle';
    toggle.title = expanded ? '收起更多 bz 入口' : '展开全部 bz 入口';
    const toggleTxt = document.createElement('span');
    toggleTxt.textContent = expanded ? '收起' : `更多 (${core.EXTRA_ITEMS.length})`;
    const toggleIco = document.createElement('span');
    toggleIco.className = 'carrot-bz-dock-toggle-icon';
    if (typeof O.setIcon === 'function') O.setIcon(toggleIco, expanded ? 'chevron-up' : 'chevron-down');
    toggle.appendChild(toggleTxt);
    toggle.appendChild(toggleIco);
    toggle.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (view.plugin?.settings) {
        view.plugin.settings.bzDockExpanded = !expanded;
        await view.plugin.saveSettings?.();
      }
      renderBzDock(view);
    });

    dock.appendChild(head);
    dock.appendChild(pills);
    dock.appendChild(toggle);
    inner.insertBefore(dock, board);
  }

  if (typeof En !== 'undefined' && En?.prototype?.render) {
    const previousRender = En.prototype.render;
    En.prototype.render = function (...args) {
      const result = previousRender.apply(this, args);
      try {
        renderBzDock(this);
      } catch (err) {
        console.error('[carrot-home:bz-dock]', err);
      }
      return result;
    };
  }

  if (typeof gs !== 'undefined' && gs?.prototype?.homeSection) {
    const previousHomeSection = gs.prototype.homeSection;
    gs.prototype.homeSection = function (container, ...args) {
      const result = previousHomeSection.call(this, container, ...args);
      new O.Setting(container)
        .setName('显示 bz 百宝箱快捷栏')
        .setDesc('检测到已启用 bz 插件时，在 Carrot Home 搜索栏下方显示 bz 各模块快捷入口。')
        .addToggle((control) =>
          control
            .setValue(core.isDockEnabled(this.plugin.settings))
            .onChange(async (value) => {
              this.plugin.settings.bzDockEnabled = value;
              await this.save();
            })
        );
      return result;
    };
  }
})();
