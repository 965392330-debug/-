// ===== 全局筛选栏交互 =====
(function () {
    function closeAllDropdowns() {
        document.querySelectorAll('.gf-dropdown.open').forEach(d => d.classList.remove('open'));
    }

    // 通用下拉开关
    document.querySelectorAll('.gf-dropdown').forEach(dropdown => {
        const trigger = dropdown.querySelector('.gf-trigger');
        trigger.addEventListener('click', function (e) {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('open');
            closeAllDropdowns();
            if (!isOpen) dropdown.classList.add('open');
        });
    });

    // 点击页面任意区域关闭下拉 —— 使用 mousedown 在捕获阶段
    document.addEventListener('mousedown', function (e) {
        var openDropdowns = document.querySelectorAll('.gf-dropdown.open');
        if (openDropdowns.length === 0) return;

        openDropdowns.forEach(function (dropdown) {
            // 如果点击位置在当前 dropdown 内部（包括 trigger 和 panel），不处理
            if (dropdown.contains(e.target)) return;
            dropdown.classList.remove('open');
        });
    }, false);

    // 阻止面板内点击冒泡（避免触发其他交互）
    document.querySelectorAll('.gf-dropdown-panel').forEach(panel => {
        panel.addEventListener('click', function (e) {
            e.stopPropagation();
        });
    });

    // 单选下拉（游戏、渠道、操作系统、数据源）
    ['gfGame', 'gfChannel', 'gfOS', 'gfSource'].forEach(id => {
        const dropdown = document.getElementById(id);
        if (!dropdown) return;
        dropdown.querySelectorAll('.gf-dropdown-item').forEach(item => {
            item.addEventListener('click', function () {
                dropdown.querySelectorAll('.gf-dropdown-item').forEach(i => i.classList.remove('active'));
                this.classList.add('active');
                dropdown.querySelector('.gf-value').textContent = this.dataset.value;
                dropdown.classList.remove('open');
                onFilterChange();
            });
        });
    });

    // 时间筛选
    const gfTime = document.getElementById('gfTime');
    if (gfTime) {
        const shortcuts = gfTime.querySelectorAll('.gf-time-shortcut');
        const customArea = document.getElementById('gfTimeCustom');

        shortcuts.forEach(sc => {
            sc.addEventListener('click', function () {
                shortcuts.forEach(s => s.classList.remove('active'));
                this.classList.add('active');
                const range = this.dataset.range;

                if (range === 'custom') {
                    customArea.style.display = 'flex';
                } else {
                    customArea.style.display = 'none';
                    const labels = { '7': '近7天', '30': '近30天', 'month': '本月' };
                    gfTime.querySelector('.gf-value').textContent = labels[range] || range;
                    gfTime.classList.remove('open');
                    onFilterChange();
                }
            });
        });

        const applyBtn = document.getElementById('gfTimeApply');
        if (applyBtn) {
            applyBtn.addEventListener('click', function () {
                const start = document.getElementById('gfTimeStart').value;
                const end = document.getElementById('gfTimeEnd').value;
                if (start && end) {
                    gfTime.querySelector('.gf-value').textContent = start + ' ~ ' + end;
                    gfTime.classList.remove('open');
                    onFilterChange();
                }
            });
        }
    }

    // 版本多选 + 搜索
    const gfVersion = document.getElementById('gfVersion');
    if (gfVersion) {
        const searchInput = document.getElementById('gfVersionSearch');
        const allCheckbox = gfVersion.querySelector('.gf-version-all');
        const versionCheckboxes = gfVersion.querySelectorAll('.gf-version-option input[type="checkbox"]:not(.gf-version-all)');

        // 搜索过滤
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                const keyword = this.value.trim().toLowerCase();
                gfVersion.querySelectorAll('.gf-version-option').forEach(opt => {
                    if (opt.querySelector('.gf-version-all')) {
                        opt.classList.toggle('hidden', keyword.length > 0);
                        return;
                    }
                    const text = opt.querySelector('span').textContent.toLowerCase();
                    opt.classList.toggle('hidden', !text.includes(keyword));
                });
            });
        }

        // "全部版本"控制
        if (allCheckbox) {
            allCheckbox.addEventListener('change', function () {
                if (this.checked) {
                    versionCheckboxes.forEach(cb => cb.checked = false);
                    gfVersion.querySelector('.gf-value').textContent = '全部版本';
                    onFilterChange();
                }
            });
        }

        // 各版本复选框
        versionCheckboxes.forEach(cb => {
            cb.addEventListener('change', function () {
                const checkedVersions = Array.from(versionCheckboxes).filter(c => c.checked);
                if (checkedVersions.length === 0) {
                    allCheckbox.checked = true;
                    gfVersion.querySelector('.gf-value').textContent = '全部版本';
                } else {
                    allCheckbox.checked = false;
                    if (checkedVersions.length === 1) {
                        gfVersion.querySelector('.gf-value').textContent = 'v' + checkedVersions[0].value;
                    } else {
                        gfVersion.querySelector('.gf-value').textContent = checkedVersions.length + '个版本';
                    }
                }
                onFilterChange();
            });
        });
    }

    // 生成洞察报告
    const reportBtn = document.getElementById('gfReportBtn');
    if (reportBtn) {
        reportBtn.addEventListener('click', function () {
            if (this.classList.contains('loading')) return;

            // 前置校验：时间范围
            const gfTimeEl = document.getElementById('gfTime');
            const timeValue = gfTimeEl ? gfTimeEl.querySelector('.gf-value').textContent : '';
            if (!timeValue) {
                alert('请选择时间范围');
                return;
            }

            // loading 状态
            this.classList.add('loading');
            const originalText = this.querySelector('span').textContent;
            this.querySelector('span').textContent = '生成中';
            this.querySelector('svg').style.display = 'none';

            setTimeout(() => {
                this.classList.remove('loading');
                this.querySelector('span').textContent = originalText;
                this.querySelector('svg').style.display = '';
                // 模拟报告生成完成
                showReportToast('洞察报告生成成功！');
            }, 2500);
        });
    }

    // 筛选变更回调（所有筛选项 AND 关系）
    function onFilterChange() {
        const filters = getCurrentFilters();
        console.log('筛选条件变更:', filters);
        // TODO: 驱动下方数据刷新
    }

    function getCurrentFilters() {
        return {
            game: getDropdownValue('gfGame'),
            channel: getDropdownValue('gfChannel'),
            time: document.getElementById('gfTime') ? document.getElementById('gfTime').querySelector('.gf-value').textContent : '',
            os: getDropdownValue('gfOS'),
            source: getDropdownValue('gfSource'),
            versions: getSelectedVersions()
        };
    }

    function getDropdownValue(id) {
        const el = document.getElementById(id);
        if (!el) return '';
        const active = el.querySelector('.gf-dropdown-item.active');
        return active ? active.dataset.value : '';
    }

    function getSelectedVersions() {
        const gfVersion = document.getElementById('gfVersion');
        if (!gfVersion) return ['全部版本'];
        const allCb = gfVersion.querySelector('.gf-version-all');
        if (allCb && allCb.checked) return ['全部版本'];
        return Array.from(gfVersion.querySelectorAll('.gf-version-option input[type="checkbox"]:not(.gf-version-all):checked')).map(cb => cb.value);
    }

    // Toast 提示
    function showReportToast(msg) {
        const toast = document.createElement('div');
        toast.style.cssText = 'position:fixed;top:100px;left:50%;transform:translateX(-50%);background:#52c41a;color:#fff;padding:10px 24px;border-radius:6px;font-size:13px;font-weight:500;z-index:9999;box-shadow:0 4px 12px rgba(82,196,26,0.3);animation:gfFadeIn 0.2s ease;';
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
})();

// ===== Tab 切换 =====
document.querySelectorAll('.tab-item').forEach(tab => {
    tab.addEventListener('click', function () {
        const target = this.dataset.tab;
        // Tab 激活
        document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        // Panel 切换
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        const panel = document.getElementById('panel-' + target);
        if (panel) panel.classList.add('active');
        // 触发自定义事件通知模块
        if (target === 'wordcloud') {
            setTimeout(function() { document.dispatchEvent(new Event('wordcloud-activate')); }, 100);
        }
        // 隐藏下钻面板，显示话题列表
        const drillPanel = document.getElementById('topicDrillPanel');
        if (drillPanel) drillPanel.style.display = 'none';
        // 更新面包屑
        const titles = { topics: '话题聚类', wordcloud: '词云分析', suggestions: '高价值建议识别', competitors: '竞品映射分析', emotion: '用户情绪洞察' };
        document.getElementById('breadcrumbCurrent').textContent = titles[target] || '';
        // 侧栏子菜单高亮
        document.querySelectorAll('.nav-child[data-tab]').forEach(n => n.classList.remove('active'));
        const navChild = document.querySelector('.nav-child[data-tab="' + target + '"]');
        if (navChild) navChild.classList.add('active');
    });
});

// 侧栏子菜单点击也触发 Tab 切换
document.querySelectorAll('.nav-child[data-tab]').forEach(nav => {
    nav.addEventListener('click', function (e) {
        e.preventDefault();
        const target = this.dataset.tab;
        const tabItem = document.querySelector('.tab-item[data-tab="' + target + '"]');
        if (tabItem) tabItem.click();
    });
});

// ===== 排序按钮切换（高价值建议） =====
document.querySelectorAll('.sort-btn:not(.topic-sort-btn)').forEach(btn => {
    btn.addEventListener('click', function () {
        this.closest('.sort-group').querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

// ===== 话题排序按钮 =====
document.querySelectorAll('.topic-sort-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.topic-sort-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

// ===== 详情面板 =====
const detailPanel = document.getElementById('detailPanel');
const detailOverlay = document.getElementById('detailOverlay');
const closeDetailBtn = document.getElementById('closeDetailBtn');

function openDetailPanel() {
    detailOverlay.classList.add('visible');
    detailPanel.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeDetailPanel() {
    detailOverlay.classList.remove('visible');
    detailPanel.classList.remove('open');
    document.body.style.overflow = '';
}

// 点击查看详情按钮
document.querySelectorAll('.detail-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openDetailPanel();
    });
});

// 行点击也可以打开详情
document.querySelectorAll('.suggestion-row').forEach(row => {
    row.addEventListener('click', function (e) {
        if (e.target.closest('input[type="checkbox"]') || e.target.closest('.action-link')) return;
        openDetailPanel();
    });
});

closeDetailBtn.addEventListener('click', closeDetailPanel);
detailOverlay.addEventListener('click', closeDetailPanel);

// ESC 关闭
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeDetailPanel();
        // 关闭弹窗
        document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none');
    }
});

// ===== 全选 =====
const checkAll = document.getElementById('checkAll');
if (checkAll) {
    checkAll.addEventListener('change', function () {
        const checked = this.checked;
        document.querySelectorAll('.suggestion-table tbody input[type="checkbox"]').forEach(cb => {
            cb.checked = checked;
        });
    });
}

// ===== 弹窗点击遮罩关闭 =====
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function (e) {
        if (e.target === this) this.style.display = 'none';
    });
});

// ===== 话题聚类分析 - 下钻功能 =====
const topicDrillPanel = document.getElementById('topicDrillPanel');
const topicPanel = document.getElementById('panel-topics');
const drillBackBtn = document.getElementById('drillBackBtn');

// 话题数据（模拟）
const topicDrillData = {
    1: { name: 'BUG与技术问题', volume: '1,247', heat: '8.6 / 10', heatColor: '#f5222d', negative: '62%', negativeColor: '#fa8c16', trend: '↑ +23.5%', trendColor: '#1890ff', source: '客服会话 68%', sourceColor: '#52c41a', summary: '本周"BUG与技术问题"声量显著上升（+23.5%），主要集中在"登录闪退"子话题（占42%），与1月14日版本更新强相关。高活跃高付费用户投诉占比偏高（38%），建议优先排查新版本兼容性问题。' },
    2: { name: '充值支付问题', volume: '986', heat: '7.8 / 10', heatColor: '#fa8c16', negative: '58%', negativeColor: '#fa8c16', trend: '↑ +12.1%', trendColor: '#1890ff', source: '客服会话 72%', sourceColor: '#52c41a', summary: '充值支付相关问题持续上升（+12.1%），"支付失败"和"退款难"为主要子话题。iOS渠道问题集中度最高（占65%），建议与支付团队联合排查第三方支付接口稳定性。' },
    3: { name: '抽卡概率吐槽', volume: '872', heat: '7.2 / 10', heatColor: '#fa8c16', negative: '71%', negativeColor: '#f5222d', trend: '↓ -5.3%', trendColor: '#52c41a', source: '社区发言 81%', sourceColor: '#52c41a', summary: '抽卡概率相关吐槽虽有下降（-5.3%），但负面情感比例仍高达71%。玩家核心诉求集中在"保底机制透明化"和"概率公示"。社区KOL讨论热度较高，建议关注舆论引导。' },
    4: { name: '匹配机制不公', volume: '654', heat: '6.5 / 10', heatColor: '#fa8c16', negative: '55%', negativeColor: '#fa8c16', trend: '— 持平', trendColor: '#8c8c8c', source: '社区发言 63%', sourceColor: '#52c41a', summary: '"匹配机制不公"话题声量保持稳定，"段位差距过大"和"挂机队友"为两大核心子话题。高段位玩家（钻石以上）投诉占比高达58%，建议优化匹配算法中的段位权重。' },
    5: { name: '剧情刀（剧情讨论）', volume: '541', heat: '8.2 / 10', heatColor: '#f5222d', negative: '38%', negativeColor: '#fa8c16', trend: '↑ +45.2%', trendColor: '#1890ff', source: '社区发言 89%', sourceColor: '#52c41a', summary: '剧情相关讨论声量暴涨（+45.2%），与本周新章节更新直接相关。情感呈两极分化（正面38% vs 负面38%），"角色死亡"引发广泛讨论。高参与度表明玩家对剧情高度关注，建议策划团队关注社区反馈。' },
    6: { name: '客服服务评价', volume: '498', heat: '5.8 / 10', heatColor: '#8c8c8c', negative: '48%', negativeColor: '#fa8c16', trend: '↓ -8.7%', trendColor: '#52c41a', source: '客服会话 92%', sourceColor: '#52c41a', summary: '客服服务评价问题有所改善（-8.7%），"响应慢"仍是首要问题（占43%）。AI客服满意度（72%）高于人工客服（65%），建议加强人工客服培训并优化排队机制。' },
    7: { name: '新版本更新反馈', volume: '423', heat: '7.5 / 10', heatColor: '#fa8c16', negative: '22%', negativeColor: '#52c41a', trend: '↑ +67.8%', trendColor: '#1890ff', source: '社区发言 74%', sourceColor: '#52c41a', summary: '新版本更新引发大量讨论（+67.8%），总体正面评价居多（正面48%），新功能获得好评。负面反馈主要集中在"界面改版不适应"，建议提供自定义UI选项。' },
    8: { name: '社交功能需求', volume: '387', heat: '5.2 / 10', heatColor: '#8c8c8c', negative: '18%', negativeColor: '#52c41a', trend: '— 持平', trendColor: '#8c8c8c', source: '社区发言 56%', sourceColor: '#52c41a', summary: '社交功能需求稳定存在，"好友对战"和"公会系统"为高频诉求。整体情感偏正面/中性，属于功能建议类话题，建议纳入产品规划路线图。' }
};

// 下钻按钮点击
document.querySelectorAll('.topic-drill-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const topicId = this.dataset.topicId;
        openTopicDrill(topicId);
    });
});

// 话题行点击也进入下钻
document.querySelectorAll('.topic-row').forEach(row => {
    row.addEventListener('click', function (e) {
        if (e.target.closest('.topic-edit-btn') || e.target.closest('.action-link')) return;
        const topicId = this.dataset.topicId;
        openTopicDrill(topicId);
    });
});

function openTopicDrill(topicId) {
    const data = topicDrillData[topicId];
    if (!data) return;

    // 更新下钻面板数据
    document.getElementById('drillTopicTitle').textContent = data.name;
    document.getElementById('drillTopicVolume').textContent = '共 ' + data.volume + ' 条会话';

    // 更新洞察卡片
    const insightValues = topicDrillPanel.querySelectorAll('.insight-value');
    if (insightValues[0]) { insightValues[0].textContent = data.heat; insightValues[0].style.color = data.heatColor; }
    if (insightValues[1]) { insightValues[1].textContent = data.negative; insightValues[1].style.color = data.negativeColor; }
    if (insightValues[2]) { insightValues[2].textContent = data.trend; insightValues[2].style.color = data.trendColor; }
    if (insightValues[3]) { insightValues[3].textContent = data.source; insightValues[3].style.color = data.sourceColor; }

    // 更新AI分析
    const aiSpan = topicDrillPanel.querySelector('.drill-ai-summary span');
    if (aiSpan) aiSpan.innerHTML = '<b>AI分析：</b>' + data.summary;

    // 隐藏话题列表，显示下钻面板
    topicPanel.classList.remove('active');
    topicDrillPanel.style.display = 'block';

    // 更新面包屑
    document.getElementById('breadcrumbCurrent').textContent = '话题聚类 / ' + data.name;

    // 滚动到顶部
    document.querySelector('.content-area').scrollTop = 0;
}

// 返回按钮
drillBackBtn.addEventListener('click', function () {
    topicDrillPanel.style.display = 'none';
    topicPanel.classList.add('active');
    document.getElementById('breadcrumbCurrent').textContent = '话题聚类';
});

// ===== 话题搜索 =====
const topicSearchInput = document.getElementById('topicSearchInput');
if (topicSearchInput) {
    topicSearchInput.addEventListener('input', function () {
        const keyword = this.value.trim().toLowerCase();
        document.querySelectorAll('.topic-row').forEach(row => {
            const nameText = row.querySelector('.topic-name-text');
            const tagsText = row.querySelectorAll('.topic-sub-tag');
            let match = false;
            if (!keyword) {
                match = true;
            } else {
                if (nameText && nameText.textContent.toLowerCase().includes(keyword)) match = true;
                tagsText.forEach(tag => {
                    if (tag.textContent.toLowerCase().includes(keyword)) match = true;
                });
            }
            row.style.display = match ? '' : 'none';
        });
    });
}

// ===== 话题名称编辑 =====
document.querySelectorAll('.topic-edit-btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const nameCell = this.closest('.topic-name-cell');
        const nameSpan = nameCell.querySelector('.topic-name-text');
        const currentName = nameSpan.textContent;

        // 已经在编辑中
        if (nameCell.querySelector('.topic-edit-input')) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'topic-edit-input';
        input.value = currentName;
        nameSpan.style.display = 'none';
        this.style.display = 'none';
        nameCell.insertBefore(input, nameSpan);
        input.focus();
        input.select();

        function finishEdit() {
            const newName = input.value.trim() || currentName;
            nameSpan.textContent = newName;
            nameSpan.style.display = '';
            btn.style.display = '';
            input.remove();
        }

        input.addEventListener('blur', finishEdit);
        input.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') finishEdit();
            if (ev.key === 'Escape') {
                input.value = currentName;
                finishEdit();
            }
        });
    });
});

// ===== 下钻面板内搜索 =====
const drillSearchInput = document.getElementById('drillSearchInput');
if (drillSearchInput) {
    drillSearchInput.addEventListener('input', function () {
        const keyword = this.value.trim().toLowerCase();
        document.querySelectorAll('.drill-session-table tbody tr').forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = (!keyword || text.includes(keyword)) ? '' : 'none';
        });
    });
}

// ===== 模块四：用户情绪分析 - Canvas 绘制 =====
(function () {
    // --- 情感仪表盘 ---
    function drawGauge() {
        const canvas = document.getElementById('emotionGaugeCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const w = 260, h = 180;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.scale(dpr, dpr);

        const cx = w / 2, cy = 150;
        const r = 110;
        const startAngle = Math.PI;
        const endAngle = 2 * Math.PI;
        const score = 7.2;
        const scoreAngle = startAngle + (score / 10) * Math.PI;

        // 背景弧
        ctx.beginPath();
        ctx.arc(cx, cy, r, startAngle, endAngle);
        ctx.lineWidth = 18;
        ctx.strokeStyle = '#f0f0f5';
        ctx.lineCap = 'round';
        ctx.stroke();

        // 渐变弧
        const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
        grad.addColorStop(0, '#f5222d');
        grad.addColorStop(0.3, '#fa8c16');
        grad.addColorStop(0.5, '#fadb14');
        grad.addColorStop(0.7, '#52c41a');
        grad.addColorStop(1, '#1890ff');

        ctx.beginPath();
        ctx.arc(cx, cy, r, startAngle, scoreAngle);
        ctx.lineWidth = 18;
        ctx.strokeStyle = grad;
        ctx.lineCap = 'round';
        ctx.stroke();

        // 刻度标注
        ctx.font = '11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bfbfbf';
        for (let i = 0; i <= 10; i += 2) {
            const angle = startAngle + (i / 10) * Math.PI;
            const tx = cx + (r + 18) * Math.cos(angle);
            const ty = cy + (r + 18) * Math.sin(angle);
            ctx.fillText(i, tx, ty + 4);
        }

        // 指针
        const pointerLen = r - 28;
        const px = cx + pointerLen * Math.cos(scoreAngle);
        const py = cy + pointerLen * Math.sin(scoreAngle);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#1890ff';
        ctx.lineCap = 'round';
        ctx.stroke();

        // 中心圆
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#1890ff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }

    // --- 情感分布环形图 ---
    function drawDonut() {
        const canvas = document.getElementById('emotionDonutCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const size = 220;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = size + 'px';
        canvas.style.height = size + 'px';
        ctx.scale(dpr, dpr);

        const cx = size / 2, cy = size / 2;
        const outerR = 95, innerR = 60;

        const data = [
            { value: 0.418, color: '#f5222d' },
            { value: 0.324, color: '#52c41a' },
            { value: 0.258, color: '#d9d9d9' }
        ];

        let currentAngle = -Math.PI / 2;
        const gap = 0.03;

        data.forEach((item, index) => {
            const sliceAngle = item.value * Math.PI * 2 - gap;
            ctx.beginPath();
            ctx.arc(cx, cy, outerR, currentAngle, currentAngle + sliceAngle);
            ctx.arc(cx, cy, innerR, currentAngle + sliceAngle, currentAngle, true);
            ctx.closePath();
            ctx.fillStyle = item.color;
            ctx.fill();

            // 添加阴影效果
            ctx.shadowColor = 'rgba(0,0,0,0.05)';
            ctx.shadowBlur = 4;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;

            currentAngle += sliceAngle + gap;
        });

        // 重置阴影
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
    }

    // --- 情感趋势图 ---
    function drawTrend() {
        const canvas = document.getElementById('emotionTrendCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;

        const container = canvas.parentElement;
        const cw = container.clientWidth || 900;
        const ch = 300;
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
        canvas.style.width = cw + 'px';
        canvas.style.height = ch + 'px';
        ctx.scale(dpr, dpr);

        const pad = { top: 30, right: 30, bottom: 40, left: 50 };
        const chartW = cw - pad.left - pad.right;
        const chartH = ch - pad.top - pad.bottom;

        // 数据（7天）
        const days = ['3/14', '3/15', '3/16', '3/17', '3/18', '3/19', '3/20'];
        const scores = [5.1, 5.8, 6.2, 7.8, 7.5, 7.0, 7.2];
        const negPct = [58, 52, 48, 32, 35, 40, 42];
        const posPct = [18, 22, 26, 42, 38, 34, 32];

        // Y轴范围
        const yMin = 0, yMax = 10;
        const yMinPct = 0, yMaxPct = 70;

        function yPos(val) {
            return pad.top + chartH - (val - yMin) / (yMax - yMin) * chartH;
        }

        function yPosPct(val) {
            return pad.top + chartH - (val - yMinPct) / (yMaxPct - yMinPct) * chartH;
        }

        function xPos(i) {
            return pad.left + (i / (days.length - 1)) * chartW;
        }

        // 网格线
        ctx.strokeStyle = '#f0f0f0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = pad.top + (i / 5) * chartH;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(pad.left + chartW, y);
            ctx.stroke();
        }

        // Y轴标签（左侧 - 得分）
        ctx.font = '11px -apple-system, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#8c8c8c';
        for (let i = 0; i <= 5; i++) {
            const val = yMax - i * 2;
            const y = pad.top + (i / 5) * chartH;
            ctx.fillText(val, pad.left - 8, y + 4);
        }

        // Y轴标签（右侧 - 百分比）
        ctx.textAlign = 'left';
        for (let i = 0; i <= 5; i++) {
            const val = yMaxPct - i * 14;
            const y = pad.top + (i / 5) * chartH;
            ctx.fillText(val + '%', pad.left + chartW + 6, y + 4);
        }

        // X轴标签
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8c8c8c';
        days.forEach((d, i) => {
            ctx.fillText(d, xPos(i), ch - pad.bottom + 20);
        });

        // 面积填充 - 情感得分
        ctx.beginPath();
        ctx.moveTo(xPos(0), yPos(scores[0]));
        scores.forEach((s, i) => ctx.lineTo(xPos(i), yPos(s)));
        ctx.lineTo(xPos(scores.length - 1), pad.top + chartH);
        ctx.lineTo(xPos(0), pad.top + chartH);
        ctx.closePath();
        const scoreGrad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
        scoreGrad.addColorStop(0, 'rgba(24,144,255,0.15)');
        scoreGrad.addColorStop(1, 'rgba(24,144,255,0.01)');
        ctx.fillStyle = scoreGrad;
        ctx.fill();

        // 折线 - 情感得分
        ctx.beginPath();
        scores.forEach((s, i) => {
            if (i === 0) ctx.moveTo(xPos(i), yPos(s));
            else ctx.lineTo(xPos(i), yPos(s));
        });
        ctx.strokeStyle = '#1890ff';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // 折线 - 负向占比
        ctx.beginPath();
        negPct.forEach((v, i) => {
            if (i === 0) ctx.moveTo(xPos(i), yPosPct(v));
            else ctx.lineTo(xPos(i), yPosPct(v));
        });
        ctx.strokeStyle = '#f5222d';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // 折线 - 正向占比
        ctx.beginPath();
        posPct.forEach((v, i) => {
            if (i === 0) ctx.moveTo(xPos(i), yPosPct(v));
            else ctx.lineTo(xPos(i), yPosPct(v));
        });
        ctx.strokeStyle = '#52c41a';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // 数据点
        scores.forEach((s, i) => {
            ctx.beginPath();
            ctx.arc(xPos(i), yPos(s), 4, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = '#1890ff';
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        negPct.forEach((v, i) => {
            ctx.beginPath();
            ctx.arc(xPos(i), yPosPct(v), 3, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = '#f5222d';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        posPct.forEach((v, i) => {
            ctx.beginPath();
            ctx.arc(xPos(i), yPosPct(v), 3, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = '#52c41a';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        // 标注关键节点
        // 3/14 低谷
        const lowIdx = 0;
        ctx.beginPath();
        ctx.arc(xPos(lowIdx), yPos(scores[lowIdx]), 7, 0, Math.PI * 2);
        ctx.strokeStyle = '#f5222d';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = 'bold 11px -apple-system, sans-serif';
        ctx.fillStyle = '#f5222d';
        ctx.textAlign = 'center';
        ctx.fillText('5.1', xPos(lowIdx), yPos(scores[lowIdx]) - 12);

        // 3/17 高峰
        const highIdx = 3;
        ctx.beginPath();
        ctx.arc(xPos(highIdx), yPos(scores[highIdx]), 7, 0, Math.PI * 2);
        ctx.strokeStyle = '#52c41a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#52c41a';
        ctx.fillText('7.8', xPos(highIdx), yPos(scores[highIdx]) - 12);

        // 轴标题
        ctx.font = '11px -apple-system, sans-serif';
        ctx.fillStyle = '#8c8c8c';
        ctx.textAlign = 'center';
        ctx.save();
        ctx.translate(14, pad.top + chartH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('情感得分', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(cw - 6, pad.top + chartH / 2);
        ctx.rotate(Math.PI / 2);
        ctx.fillText('情绪占比', 0, 0);
        ctx.restore();
    }

    // 初始化绘制（当情绪分析Tab被激活时）
    let emotionChartsDrawn = false;
    function initEmotionCharts() {
        if (emotionChartsDrawn) return;
        emotionChartsDrawn = true;
        drawGauge();
        drawDonut();
        drawTrend();
    }

    // 监听Tab切换，当切换到情绪分析时绘制
    const observer = new MutationObserver(function () {
        const panel = document.getElementById('panel-emotion');
        if (panel && panel.classList.contains('active')) {
            setTimeout(initEmotionCharts, 50);
        }
    });

    const emotionPanel = document.getElementById('panel-emotion');
    if (emotionPanel) {
        observer.observe(emotionPanel, { attributes: true, attributeFilter: ['class'] });
        // 如果已经是active状态
        if (emotionPanel.classList.contains('active')) {
            setTimeout(initEmotionCharts, 50);
        }
    }

    // 窗口resize时重绘趋势图
    window.addEventListener('resize', function () {
        if (emotionChartsDrawn) {
            drawTrend();
        }
    });
})();

// ===== 模块：词云 =====
(function () {
    // --- 模拟关键词数据 ---
    var wordCloudData = [
        { word: '充值失败', count: 1250, sentiment: 'negative', category1: 'payment', contentType: 'consume', trend: 12 },
        { word: '新活动', count: 980, sentiment: 'positive', category1: 'update', contentType: 'consume', trend: 28 },
        { word: '卡顿问题', count: 870, sentiment: 'negative', category1: 'bug', contentType: 'game_exp', trend: -5 },
        { word: '客服态度', count: 760, sentiment: 'neutral', category1: 'service', contentType: 'emotion_expr', trend: 3 },
        { word: '游戏体验', count: 720, sentiment: 'positive', category1: 'update', contentType: 'game_exp', trend: 8 },
        { word: '奖励丰富', count: 680, sentiment: 'positive', category1: 'update', contentType: 'consume', trend: 15 },
        { word: '网络延迟', count: 650, sentiment: 'negative', category1: 'bug', contentType: 'game_exp', trend: -8 },
        { word: '平衡性', count: 543, sentiment: 'negative', category1: 'match', contentType: 'game_exp', trend: 2 },
        { word: '界面优化', count: 432, sentiment: 'neutral', category1: 'update', contentType: 'feature_req', trend: 18 },
        { word: '自动战斗', count: 410, sentiment: 'positive', category1: 'update', contentType: 'game_exp', trend: 22 },
        { word: '活动奖励', count: 390, sentiment: 'positive', category1: 'update', contentType: 'consume', trend: 10 },
        { word: '角色强度', count: 370, sentiment: 'negative', category1: 'match', contentType: 'game_exp', trend: -3 },
        { word: '闪退', count: 342, sentiment: 'negative', category1: 'bug', contentType: 'game_exp', trend: 5 },
        { word: '匹配问题', count: 320, sentiment: 'negative', category1: 'match', contentType: 'game_exp', trend: -2 },
        { word: '概率太低', count: 298, sentiment: 'negative', category1: 'gacha', contentType: 'consume', trend: 1 },
        { word: '更新', count: 280, sentiment: 'neutral', category1: 'update', contentType: 'game_exp', trend: 35 },
        { word: '好玩', count: 265, sentiment: 'positive', category1: 'story', contentType: 'emotion_expr', trend: 6 },
        { word: '退款', count: 248, sentiment: 'negative', category1: 'payment', contentType: 'consume', trend: 7 },
        { word: '掉帧', count: 230, sentiment: 'negative', category1: 'bug', contentType: 'game_exp', trend: -10 },
        { word: '新皮肤', count: 215, sentiment: 'positive', category1: 'update', contentType: 'consume', trend: 40 },
        { word: '客服', count: 198, sentiment: 'neutral', category1: 'service', contentType: 'emotion_expr', trend: -1 },
        { word: '保底', count: 185, sentiment: 'negative', category1: 'gacha', contentType: 'consume', trend: 0 },
        { word: '剧情', count: 170, sentiment: 'positive', category1: 'story', contentType: 'emotion_expr', trend: 12 },
        { word: '好友对战', count: 155, sentiment: 'positive', category1: 'social', contentType: 'social_interact', trend: 9 },
        { word: '公会', count: 140, sentiment: 'positive', category1: 'social', contentType: 'social_interact', trend: 4 },
        { word: '画面', count: 130, sentiment: 'positive', category1: 'update', contentType: 'game_exp', trend: 6 },
        { word: '手感', count: 120, sentiment: 'positive', category1: 'update', contentType: 'game_exp', trend: 3 },
        { word: '响应慢', count: 108, sentiment: 'negative', category1: 'service', contentType: 'emotion_expr', trend: -4 },
        { word: '延迟', count: 95, sentiment: 'negative', category1: 'bug', contentType: 'game_exp', trend: -6 },
        { word: '段位', count: 88, sentiment: 'negative', category1: 'match', contentType: 'game_exp', trend: 0 },
        { word: '活动', count: 86, sentiment: 'positive', category1: 'update', contentType: 'consume', trend: 14 },
        { word: '性价比', count: 79, sentiment: 'negative', category1: 'gacha', contentType: 'consume', trend: -2 },
        { word: '音效', count: 70, sentiment: 'positive', category1: 'update', contentType: 'game_exp', trend: 5 },
        { word: '福利', count: 68, sentiment: 'positive', category1: 'update', contentType: 'consume', trend: 8 },
        { word: '外挂', count: 65, sentiment: 'negative', category1: 'match', contentType: 'game_exp', trend: -3 },
        { word: '账号', count: 59, sentiment: 'negative', category1: 'bug', contentType: 'game_exp', trend: 1 }
    ];

    // --- 模拟会话数据（用于下钻） ---
    var sessionData = {
        '充值失败': [
            { id: 'CS2026031801', summary: '玩家反映充值失败后钻石未到账，多次尝试充值均扣款但无钻石入账', sentiment: '负面', channel: '客服会话', time: '2026-03-18 14:23' },
            { id: 'CS2026031802', summary: 'iOS充值时提示支付失败，但银行已扣款，要求退款或补发', sentiment: '负面', channel: '客服会话', time: '2026-03-18 11:05' },
            { id: 'CM2026031701', summary: '安卓微信支付总是失败，换了支付宝也不行，其他游戏充值正常', sentiment: '负面', channel: '社区发言', time: '2026-03-17 22:41' },
            { id: 'CS2026031703', summary: '第三次充值失败了，客服让等48小时处理，体验极差', sentiment: '负面', channel: '客服会话', time: '2026-03-17 16:12' },
            { id: 'CM2026031602', summary: '充值问题什么时候修？都好几天了，想充钱都充不了', sentiment: '负面', channel: '社区发言', time: '2026-03-16 19:30' }
        ],
        '新活动': [
            { id: 'CM2026031805', summary: '新活动奖励太丰厚了，赞一个！终于有良心活动了', sentiment: '正面', channel: '社区发言', time: '2026-03-18 21:30' },
            { id: 'CM2026031706', summary: '这次联动活动策划得不错，任务也不肝，休闲玩家也能拿到', sentiment: '正面', channel: '社区发言', time: '2026-03-17 15:22' },
            { id: 'CM2026031607', summary: '新活动的剧情做得用心，就是限时太短了', sentiment: '正面', channel: '社区发言', time: '2026-03-16 12:55' }
        ],
        '卡顿问题': [
            { id: 'CM2026031803', summary: '高画质模式下团战严重卡顿，帧率掉到15fps以下', sentiment: '负面', channel: '社区发言', time: '2026-03-18 20:15' },
            { id: 'CS2026031804', summary: '最近几天玩游戏特别卡，以前都很流畅的，是不是服务器问题', sentiment: '负面', channel: '客服会话', time: '2026-03-18 09:42' },
            { id: 'CM2026031704', summary: '从3.2.0版本开始卡顿明显，每次进商城就卡死', sentiment: '负面', channel: '社区发言', time: '2026-03-17 18:08' }
        ]
    };

    // 情感颜色映射
    var sentimentColors = {
        negative: '#f5222d',
        neutral: '#1890ff',
        positive: '#52c41a'
    };

    var sentimentLabels = {
        negative: '负面',
        neutral: '中性',
        positive: '正面'
    };

    var sentimentEmojis = {
        negative: '😡',
        neutral: '😐',
        positive: '😊'
    };

    // 布局后的词条位置缓存
    var renderedWords = [];
    var wcCanvas = document.getElementById('wordCloudCanvas');
    var wcWrap = document.getElementById('wcCanvasWrap');
    var wcTooltip = document.getElementById('wcTooltip');
    var wcDrillPanel = document.getElementById('wcDrillPanel');

    if (!wcCanvas || !wcWrap) return;

    // --- 筛选下拉交互 ---
    document.querySelectorAll('#panel-wordcloud .wc-select').forEach(function (sel) {
        var trigger = sel.querySelector('.wc-select-trigger');
        trigger.addEventListener('click', function (e) {
            e.stopPropagation();
            var isOpen = sel.classList.contains('open');
            document.querySelectorAll('.wc-select.open').forEach(function (s) { s.classList.remove('open'); });
            if (!isOpen) sel.classList.add('open');
        });

        sel.querySelectorAll('.wc-select-item').forEach(function (item) {
            item.addEventListener('click', function () {
                sel.querySelectorAll('.wc-select-item').forEach(function (i) { i.classList.remove('active'); });
                this.classList.add('active');
                trigger.querySelector('span').textContent = this.textContent;
                trigger.dataset.value = this.dataset.value;
                sel.classList.remove('open');
                renderAll();
            });
        });
    });

    document.addEventListener('mousedown', function (e) {
        document.querySelectorAll('#panel-wordcloud .wc-select.open').forEach(function (sel) {
            if (!sel.contains(e.target)) sel.classList.remove('open');
        });
    });

    // 刷新按钮
    var refreshBtn = document.getElementById('wcRefreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function () {
            wordCloudDrawn = false;
            initWordCloud();
        });
    }

    // --- 获取当前筛选条件 ---
    function getFilters() {
        var c1 = document.querySelector('#wcCategory1 .wc-select-trigger');
        var ct = document.querySelector('#wcContentType .wc-select-trigger');
        return {
            category1: c1 ? c1.dataset.value : 'all',
            contentType: ct ? ct.dataset.value : 'all'
        };
    }

    // --- 根据筛选条件过滤数据 ---
    function getFilteredData() {
        var filters = getFilters();
        return wordCloudData.filter(function (w) {
            if (filters.category1 !== 'all' && w.category1 !== filters.category1) return false;
            if (filters.contentType !== 'all' && w.contentType !== filters.contentType) return false;
            return true;
        });
    }

    // --- 渲染全部（词云 + 右侧面板） ---
    function renderAll() {
        var data = getFilteredData();
        data.sort(function (a, b) { return b.count - a.count; });
        renderWordCloud(data);
        renderHotwords(data);
        renderSummary(data);
    }

    // --- 词云渲染（Canvas 螺旋布局） ---
    function renderWordCloud(data) {
        var dpr = window.devicePixelRatio || 1;
        var rect = wcWrap.getBoundingClientRect();
        var cw = Math.round(rect.width) || wcWrap.offsetWidth || 800;
        var ch = Math.round(rect.height) || wcWrap.offsetHeight || 460;

        // 防止尺寸为0
        if (cw < 10) cw = 800;
        if (ch < 10) ch = 460;

        wcCanvas.width = cw * dpr;
        wcCanvas.height = ch * dpr;
        wcCanvas.style.width = cw + 'px';
        wcCanvas.style.height = ch + 'px';

        var ctx = wcCanvas.getContext('2d');
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cw, ch);

        if (data.length === 0) {
            ctx.font = '14px -apple-system, sans-serif';
            ctx.fillStyle = '#bfbfbf';
            ctx.textAlign = 'center';
            ctx.fillText('暂无匹配的关键词数据', cw / 2, ch / 2);
            renderedWords = [];
            return;
        }

        var maxCount = data[0].count;
        var minCount = data[data.length - 1].count;
        var minFont = 14;
        var maxFont = 52;

        function getFontSize(count) {
            if (maxCount === minCount) return (minFont + maxFont) / 2;
            return minFont + (count - minCount) / (maxCount - minCount) * (maxFont - minFont);
        }

        renderedWords = [];
        var placedBoxes = [];
        var cx = cw / 2;
        var cy = ch / 2;

        data.forEach(function (item) {
            var fontSize = getFontSize(item.count);
            var fontWeight = fontSize > 32 ? '700' : fontSize > 22 ? '600' : '500';
            ctx.font = fontWeight + ' ' + Math.round(fontSize) + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';

            var metrics = ctx.measureText(item.word);
            var tw = metrics.width + 10;
            var th = fontSize * 1.3;

            var placed = false;
            var angle = Math.random() * Math.PI * 2;
            var radius = 0;
            var step = 0.35;
            var radiusStep = 1.2;

            for (var i = 0; i < 1500; i++) {
                var x = cx + radius * Math.cos(angle) - tw / 2;
                var y = cy + radius * Math.sin(angle) - th / 2;

                if (x < 4 || y < 4 || x + tw > cw - 4 || y + th > ch - 4) {
                    angle += step;
                    radius += radiusStep * 0.15;
                    continue;
                }

                var collision = false;
                for (var j = 0; j < placedBoxes.length; j++) {
                    var b = placedBoxes[j];
                    if (x < b.x + b.w + 2 && x + tw > b.x - 2 && y < b.y + b.h + 1 && y + th > b.y - 1) {
                        collision = true;
                        break;
                    }
                }

                if (!collision) {
                    var color = sentimentColors[item.sentiment] || '#1890ff';
                    ctx.fillStyle = color;
                    ctx.globalAlpha = 0.75 + (item.count / maxCount) * 0.25;
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'top';
                    ctx.fillText(item.word, x + 5, y + (th - fontSize) / 2);
                    ctx.globalAlpha = 1;

                    placedBoxes.push({ x: x, y: y, w: tw, h: th });
                    renderedWords.push({
                        word: item.word,
                        count: item.count,
                        sentiment: item.sentiment,
                        trend: item.trend,
                        x: x, y: y, w: tw, h: th
                    });
                    placed = true;
                    break;
                }

                angle += step;
                radius += radiusStep * 0.15;
            }
        });
    }

    // --- 右侧热词排行渲染 ---
    function renderHotwords(data) {
        var container = document.getElementById('wcHotwordList');
        if (!container) return;
        container.innerHTML = '';

        var top3 = data.slice(0, 3);
        top3.forEach(function (item, idx) {
            var rankClass = 'wc-hw-rank-' + (idx + 1);
            var emoji = sentimentEmojis[item.sentiment] || '😐';
            var trendIcon = '';
            var trendClass = '';
            if (item.trend > 0) {
                trendIcon = '↑ ' + item.trend + '%';
                trendClass = 'wc-hw-trend-up';
            } else if (item.trend < 0) {
                trendIcon = '↓ ' + Math.abs(item.trend) + '%';
                trendClass = 'wc-hw-trend-down';
            } else {
                trendIcon = '— 持平';
                trendClass = 'wc-hw-trend-flat';
            }

            var card = document.createElement('div');
            card.className = 'wc-hotword-card';
            card.innerHTML =
                '<div class="wc-hw-header">' +
                    '<div class="wc-hw-name">' + item.word + '</div>' +
                    '<button class="wc-hw-view-btn" data-word="' + item.word + '">查看对话</button>' +
                '</div>' +
                '<div class="wc-hw-meta">' +
                    '<span class="wc-hw-rank ' + rankClass + '">' + (idx + 1) + '</span>' +
                    '<span class="wc-hw-count">' + item.count + '次</span>' +
                    '<span class="wc-hw-sentiment-emoji">' + emoji + '</span>' +
                    '<span class="wc-hw-trend ' + trendClass + '">' + trendIcon + '</span>' +
                '</div>';

            card.querySelector('.wc-hw-view-btn').addEventListener('click', function () {
                openWordDrill(item.word, item.count, item.sentiment);
            });

            container.appendChild(card);
        });
    }

    // --- 分析小结渲染 ---
    function renderSummary(data) {
        var summaryText = document.getElementById('wcSummaryText');
        var summaryTags = document.getElementById('wcSummaryTags');
        if (!summaryText || !summaryTags) return;

        // 找出负面top词和正面top词
        var negWords = data.filter(function (d) { return d.sentiment === 'negative'; });
        var posWords = data.filter(function (d) { return d.sentiment === 'positive'; });
        var risingWords = data.filter(function (d) { return d.trend > 10; }).sort(function (a, b) { return b.trend - a.trend; });

        var topNeg = negWords.length > 0 ? negWords[0].word : '无';
        var topPos = posWords.length > 0 ? posWords[0].word : '无';

        summaryText.textContent = '当前分析显示，用户对游戏内容的关注主要集中在充值支付、新活动奖励和游戏体验三个方面。充值相关问题呈上升趋势，需要重点关注。';

        var riskText = negWords.length > 0
            ? topNeg + '问题激增' + (negWords[0].trend > 0 ? negWords[0].trend + '%' : '') + '，主要影响iOS用户'
            : '暂无明显风险';
        var oppText = posWords.length > 0
            ? topPos + '获得积极反馈，可扩大宣传'
            : '暂无明显机会';
        var advText = risingWords.length > 0
            ? risingWords[0].word + '话题上升趋势明显(+' + risingWords[0].trend + '%)，持续跟进'
            : '游戏卡顿问题有所改善，继续优化';

        summaryTags.innerHTML =
            '<div class="wc-summary-tag wc-tag-risk"><span class="wc-tag-label">风险</span>' + riskText + '</div>' +
            '<div class="wc-summary-tag wc-tag-opportunity"><span class="wc-tag-label">机会</span>' + oppText + '</div>' +
            '<div class="wc-summary-tag wc-tag-advice"><span class="wc-tag-label">建议</span>' + advText + '</div>';
    }

    // --- Hover 检测 ---
    wcCanvas.addEventListener('mousemove', function (e) {
        var rect = wcCanvas.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;
        var found = null;

        for (var i = 0; i < renderedWords.length; i++) {
            var w = renderedWords[i];
            if (mx >= w.x && mx <= w.x + w.w && my >= w.y && my <= w.y + w.h) {
                found = w;
                break;
            }
        }

        if (found) {
            wcCanvas.style.cursor = 'pointer';
            wcTooltip.style.display = 'block';
            document.getElementById('wcTooltipWord').textContent = found.word;
            document.getElementById('wcTooltipCount').textContent = found.count;
            var sentEl = document.getElementById('wcTooltipSentiment');
            var emoji = sentimentEmojis[found.sentiment] || '😐';
            var label = sentimentLabels[found.sentiment] || '中性';
            sentEl.innerHTML = emoji + ' ' + label;
            sentEl.style.color = sentimentColors[found.sentiment] || '#333';

            var tooltipW = 190;
            var tooltipH = 100;
            var tx = e.clientX - rect.left + 16;
            var ty = e.clientY - rect.top - 10;
            if (tx + tooltipW > wcWrap.clientWidth) tx = e.clientX - rect.left - tooltipW - 8;
            if (ty + tooltipH > wcWrap.clientHeight) ty = wcWrap.clientHeight - tooltipH - 8;
            if (ty < 0) ty = 8;
            wcTooltip.style.left = tx + 'px';
            wcTooltip.style.top = ty + 'px';
        } else {
            wcCanvas.style.cursor = 'default';
            wcTooltip.style.display = 'none';
        }
    });

    wcCanvas.addEventListener('mouseleave', function () {
        wcTooltip.style.display = 'none';
        wcCanvas.style.cursor = 'default';
    });

    // --- Click 下钻到会话列表 ---
    wcCanvas.addEventListener('click', function (e) {
        var rect = wcCanvas.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;
        var found = null;

        for (var i = 0; i < renderedWords.length; i++) {
            var w = renderedWords[i];
            if (mx >= w.x && mx <= w.x + w.w && my >= w.y && my <= w.y + w.h) {
                found = w;
                break;
            }
        }

        if (found) {
            openWordDrill(found.word, found.count, found.sentiment);
        }
    });

    function openWordDrill(word, count, sentiment) {
        wcTooltip.style.display = 'none';
        document.getElementById('wcDrillKeyword').textContent = word;
        document.getElementById('wcDrillKeyword').style.color = sentimentColors[sentiment] || '#333';
        document.getElementById('wcDrillCount').textContent = '共 ' + count + ' 条相关会话';

        var sessions = sessionData[word] || generateMockSessions(word, Math.min(5, Math.ceil(count / 200)), sentiment);
        var tbody = document.getElementById('wcDrillBody');
        tbody.innerHTML = '';

        sessions.forEach(function (s) {
            var sentClass = s.sentiment === '正面' ? 'sentiment-positive' : s.sentiment === '负面' ? 'sentiment-negative' : 'sentiment-neutral';
            var channelClass = s.channel === '客服会话' ? 'channel-cs' : s.channel === '社区发言' ? 'channel-community' : 'channel-store';
            var tr = document.createElement('tr');
            tr.innerHTML =
                '<td><span class="session-id">' + s.id + '</span></td>' +
                '<td><div class="drill-msg-text">' + s.summary.replace(new RegExp(word, 'g'), '<mark>' + word + '</mark>') + '</div></td>' +
                '<td><span class="sentiment-tag ' + sentClass + '">' + s.sentiment + '</span></td>' +
                '<td><span class="channel-tag ' + channelClass + '">' + s.channel + '</span></td>' +
                '<td>' + s.time + '</td>';
            tbody.appendChild(tr);
        });

        wcDrillPanel.style.display = 'block';
        wcDrillPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function generateMockSessions(word, count, sentiment) {
        var channels = ['客服会话', '社区发言'];
        var sentLabel = sentimentLabels[sentiment] || '中性';
        var results = [];
        for (var i = 0; i < count; i++) {
            var ch = channels[i % channels.length];
            var day = 18 - i;
            var hour = 10 + Math.floor(Math.random() * 12);
            var min = Math.floor(Math.random() * 60);
            results.push({
                id: (ch === '客服会话' ? 'CS' : 'CM') + '202603' + (day < 10 ? '0' : '') + day + (i < 10 ? '0' : '') + i,
                summary: '用户在会话中反馈了关于「' + word + '」的问题，表达了' + sentLabel + '情绪，希望能尽快得到解决或改善',
                sentiment: sentLabel,
                channel: ch,
                time: '2026-03-' + (day < 10 ? '0' : '') + day + ' ' + (hour < 10 ? '0' : '') + hour + ':' + (min < 10 ? '0' : '') + min
            });
        }
        return results;
    }

    // --- 返回词云 ---
    var wcDrillBack = document.getElementById('wcDrillBack');
    if (wcDrillBack) {
        wcDrillBack.addEventListener('click', function () {
            wcDrillPanel.style.display = 'none';
        });
    }

    // --- 底部按钮交互 ---
    var drillDownBtn = document.getElementById('wcDrillDownBtn');
    var drillUpBtn = document.getElementById('wcDrillUpBtn');
    if (drillDownBtn) {
        drillDownBtn.addEventListener('click', function () {
            // 选中第一个高频词进行下钻
            if (renderedWords.length > 0) {
                var top = renderedWords[0];
                openWordDrill(top.word, top.count, top.sentiment);
            }
        });
    }
    if (drillUpBtn) {
        drillUpBtn.addEventListener('click', function () {
            wcDrillPanel.style.display = 'none';
            // 重置筛选
            document.querySelectorAll('#panel-wordcloud .wc-select').forEach(function (sel) {
                var items = sel.querySelectorAll('.wc-select-item');
                items.forEach(function (i) { i.classList.remove('active'); });
                if (items[0]) {
                    items[0].classList.add('active');
                    var trigger = sel.querySelector('.wc-select-trigger');
                    trigger.querySelector('span').textContent = items[0].textContent;
                    trigger.dataset.value = items[0].dataset.value;
                }
            });
            renderAll();
        });
    }

    // --- 初始化 ---
    var wordCloudDrawn = false;
    function initWordCloud() {
        wordCloudDrawn = false;
        // 双重 rAF 确保浏览器已完成布局
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                wordCloudDrawn = true;
                renderAll();
            });
        });
    }

    var wcPanel = document.getElementById('panel-wordcloud');
    if (wcPanel) {
        var wcObserver = new MutationObserver(function () {
            if (wcPanel.classList.contains('active')) {
                initWordCloud();
            }
        });
        wcObserver.observe(wcPanel, { attributes: true, attributeFilter: ['class'] });
        if (wcPanel.classList.contains('active')) {
            initWordCloud();
        }
    }

    // 也监听 Tab 点击事件作为备用触发
    document.querySelectorAll('.tab-item[data-tab="wordcloud"]').forEach(function(tab) {
        tab.addEventListener('click', function() {
            setTimeout(function() { initWordCloud(); }, 300);
        });
    });

    // 监听自定义事件
    document.addEventListener('wordcloud-activate', function() {
        initWordCloud();
    });

    window.addEventListener('resize', function () {
        if (wordCloudDrawn && wcPanel && wcPanel.classList.contains('active')) {
            initWordCloud();
        }
    });
})();
