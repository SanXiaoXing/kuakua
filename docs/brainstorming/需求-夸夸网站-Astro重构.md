# 夸夸网站 Astro 重构需求文档

> 生成时间：2026-04-03

---

## 一、执行摘要

### 会话主题
将夸夸应用从 Flutter + Nginx 架构迁移到 Astro + GitHub Actions 架构

### 会话目标
- 确定最小 MVP 方案
- 设计 Astro 网站结构与交互
- 规划 GitHub Actions 自动生成内容流程

### 关键决策结果
- **前端框架**：Astro（静态网站）
- **内容生成**：GitHub Actions 定时调用智谱 AI
- **内容格式**：Markdown 文件（`# 日期` + 无序列表）
- **部署平台**：Vercel + GitHub
- **内容存储**：Astro Content Collections（`src/content/kuakua/`）

---

## 二、技术架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────┐
│  GitHub Repository                                  │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  GitHub Actions                             │   │
│  │  • 每日定时触发 → 调用智谱AI → 生成Markdown  │   │
│  │  • 提交到 src/content/kuakua/YYYY-MM-DD.md  │   │
│  └─────────────────────────────────────────────┘   │
│                        ↓                            │
│  ┌─────────────────────────────────────────────┐   │
│  │  Astro 网站                                  │   │
│  │  • Content Collections 读取 Markdown       │   │
│  │  • 构建时生成静态页面                        │   │
│  └─────────────────────────────────────────────┘   │
│                        ↓                            │
│               Vercel 部署                           │
└─────────────────────────────────────────────────────┘
```

### 2.2 技术栈总结

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| **前端框架** | Astro | 静态网站，性能优秀 |
| **UI 框架** | React / Preact（可选） | 用于复杂交互组件 |
| **样式方案** | 原生 CSS / Tailwind | 待定 |
| **内容存储** | Content Collections | `src/content/kuakua/*.md` |
| **内容生成** | GitHub Actions + Python | 定时调用智谱 AI |
| **部署平台** | Vercel | 绑定 GitHub 自动部署 |
| **代码托管** | GitHub | 代码 + 内容文件 |

### 2.3 核心依赖

**package.json 关键依赖**：

```json
{
  "name": "kuakua",
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview"
  },
  "dependencies": {
    "astro": "^4.x",
    "@astrojs/react": "^3.x"
  },
  "devDependencies": {
    "typescript": "^5.x"
  }
}
```

### 2.4 密钥管理

**GitHub Secrets 配置**：

| 密钥名 | 说明 | 配置位置 |
|--------|------|----------|
| `ZHIPU_API_KEY` | 智谱 AI API 密钥 | GitHub → Settings → Secrets |

配置路径：仓库 Settings → Secrets and variables → Actions → New repository secret

### 2.3 目录结构

```
kuakua/
├── src/
│   ├── content/
│   │   ├── config.ts              # Content Collections 配置
│   │   └── kuakua/                # 每日夸夸 Markdown 文件
│   │       ├── 2026-04-03.md
│   │       ├── 2026-04-02.md
│   │       └── ...
│   ├── layouts/
│   │   └── Layout.astro           # 基础布局
│   ├── pages/
│   │   ├── index.astro            # 首页
│   │   ├── history/
│   │   │   ├── index.astro       # 历史时间线页
│   │   │   └── [date].astro      # 日期详情页
│   │   └── about.astro           # 关于页（可选）
│   ├── components/
│   │   ├── KuakuaCard.astro      # 夸夸句子卡片
│   │   ├── Timeline.astro        # 时间线组件
│   │   └── TransitionOverlay.astro # 全屏过渡动画
│   └── styles/
│       └── global.css             # 全局样式
├── public/
│   └── ...                        # 静态资源
├── .github/
│   └── workflows/
│       └── generate-kuakua.yml   # GitHub Actions 工作流
├── astro.config.mjs
├── package.json
└── ...
```

---

## 三、页面设计

### 3.1 首页 (`/`)

**功能**：
- 展示当天日期
- 从当天 10 条夸夸中随机显示 1 条
- 点击句子触发切换动画

**交互流程**：
1. 页面加载 → 随机选中当天一条夸夸
2. 用户点击句子 → 全屏过渡动画（淡出 → 内容替换 → 淡入）
3. 动画结束后 → 更新显示新句子

**视觉风格**：
- 杂志排版：大字体、强调设计感
- 文字切换动画：淡入淡出效果
- 全屏过渡：Overlay 动画增加交互感

**布局示意**：
```
┌────────────────────────────────────┐
│                                    │
│                                    │
│         # 2026年4月3日             │
│                                    │
│    "你今天真的很棒！               │
│     继续保持呀～"                 │
│                                    │
│                                    │
│            [ 点击切换 ]             │
│                                    │
│                                    │
│              历史夸夸 →            │
│                                    │
└────────────────────────────────────┘
```

### 3.2 历史页面 (`/history`)

**功能**：
- 垂直滚动时间线视图
- 展示所有有内容的日期卡片
- 点击卡片进入详情页

**布局示意**：
```
┌────────────────────────────────────┐
│  历史夸夸                          │
├────────────────────────────────────┤
│                                    │
│  ● 2026年4月3日 ──────────────    │
│    └─ [卡片预览]                   │
│                                    │
│  ● 2026年4月2日 ──────────────    │
│    └─ [卡片预览]                   │
│                                    │
│  ● 2026年4月1日 ──────────────    │
│    └─ [卡片预览]                   │
│                                    │
│  ● ...                             │
│                                    │
└────────────────────────────────────┘
```

### 3.3 详情页面 (`/history/[date]`)

**功能**：
- 展示指定日期的全部 10 条夸夸
- 列表形式展示

**布局示意**：
```
┌────────────────────────────────────┐
│  ← 返回历史                        │
├────────────────────────────────────┤
│                                    │
│         # 2026年4月3日             │
│                                    │
│    • 你今天真的很棒！               │
│                                    │
│    • 你的笑容温暖了所有人           │
│                                    │
│    • 继续加油，美好的事情正在发生   │
│                                    │
│    • ...                           │
│                                    │
└────────────────────────────────────┘
```

---

## 四、内容格式

### 4.1 Markdown 文件格式

**文件路径**：`src/content/kuakua/2026-04-03.md`

**文件内容**：
```markdown
# 2026-04-03

- 你今天真的很棒！继续保持呀～
- 你的笑容温暖了所有人
- 每一天都是新的开始，相信自己
- 你的努力终将得到回报
- 你比想象中更强大
- 保持微笑，世界因你而美好
- 你是独一无二的存在
- 今天的你比昨天更进步了
- 相信自己，你可以做到
- 生活因你而精彩
```

### 4.2 Content Collections 配置

```typescript
// src/content/config.ts
import { defineCollection, z } from 'astro:content';

const kuakuaCollection = defineCollection({
  type: 'content',
  schema: z.object({
    date: z.string(),
    sentences: z.array(z.string()),
  }),
});

export const collections = {
  'kuakua': kuakuaCollection,
};
```

---

## 五、GitHub Actions 工作流

### 5.1 工作流设计

**触发条件**：
- 每天早上 8:00（UTC）执行
- 也可手动触发

**执行流程**：
1. 克隆仓库
2. 检查今日内容是否已存在（避免重复生成）
3. 调用智谱 AI API 生成 10 条夸夸（失败重试最多 3 次）
4. 验证 Markdown 格式
5. 创建/更新 Markdown 文件
6. 提交并推送

### 5.2 异常处理与重试机制

**API 调用重试**：
- 失败后等待 5 秒重试
- 最多重试 3 次
- 全部失败后发送通知（可选）

**内容格式校验**：
- 确保生成至少 5 条句子（否则重试）
- 过滤空行和无效内容
- 确保以 `-` 开头

### 5.2 工作流文件

**文件路径**：`.github/workflows/generate-kuakua.yml`

```yaml
name: Daily Kuakua Generator

on:
  schedule:
    - cron: '0 8 * * *'  # 每天 UTC 8:00 = 北京时间 16:00
  workflow_dispatch:     # 手动触发

jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: pip install requests

      - name: Generate kuakua content
        env:
          ZHIPU_API_KEY: ${{ secrets.ZHIPU_API_KEY }}
        run: python .github/scripts/generate.py

      - name: Commit and push
        uses: stefanzweifel/git-auto-commit-action@v5
        with:
          commit_message: "feat: 添加 ${{ env.DATE }} 夸夸内容"
          file_pattern: 'src/content/kuakua/*.md'
```

### 5.3 生成脚本

**文件路径**：`.github/scripts/generate.py`

```python
#!/usr/bin/env python3
import os
import time
import requests
from datetime import datetime

API_KEY = os.environ["ZHIPU_API_KEY"]
API_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions"
CONTENT_DIR = "src/content/kuakua"
MAX_RETRIES = 3
RETRY_DELAY = 5

def generate_kuakua():
    """调用智谱 AI 生成夸夸句子，带重试机制"""
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": "glm-4",
        "messages": [{
            "role": "user",
            "content": "请生成10句温暖、正能量、适合日常的夸夸句子，每句独立成行，直接输出句子，不要编号和额外说明。"
        }]
    }

    for attempt in range(MAX_RETRIES):
        try:
            response = requests.post(API_URL, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            result = response.json()
            content = result["choices"][0]["message"]["content"]

            sentences = [s.strip() for s in content.split("\n") if s.strip() and s.strip().startswith("-")]

            if len(sentences) >= 5:
                return sentences[:10]

            print(f"⚠️ 第 {attempt + 1} 次尝试：句子数量不足（{len(sentences)} 条）")

        except Exception as e:
            print(f"❌ 第 {attempt + 1} 次尝试失败: {e}")

        if attempt < MAX_RETRIES - 1:
            print(f"⏳ 等待 {RETRY_DELAY} 秒后重试...")
            time.sleep(RETRY_DELAY)

    raise Exception("达到最大重试次数，内容生成失败")

def save_to_markdown(sentences):
    today = datetime.now()
    date_str = today.strftime("%Y-%m-%d")

    os.makedirs(CONTENT_DIR, exist_ok=True)
    file_path = os.path.join(CONTENT_DIR, f"{date_str}.md")

    with open(file_path, "w", encoding="utf-8") as f:
        f.write(f"# {date_str}\n\n")
        for sentence in sentences:
            f.write(f"- {sentence}\n")

    print(f"✅ 已生成: {file_path}")

def main():
    print(f"{'='*40}")
    print(f"夸夸内容生成 - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"{'='*40}")

    today = datetime.now()
    date_str = today.strftime("%Y-%m-%d")
    file_path = os.path.join(CONTENT_DIR, f"{date_str}.md")

    if os.path.exists(file_path):
        print(f"⚠️ 今日内容已存在: {file_path}")
        return

    try:
        sentences = generate_kuakua()
        print(f"📝 生成了 {len(sentences)} 句夸夸")
        save_to_markdown(sentences)
        print(f"{'='*40}")
        print("✅ 全部完成！")
    except Exception as e:
        print(f"❌ 执行失败: {e}")
        exit(1)

if __name__ == "__main__":
    main()
```

**脚本特性**：
- 重试机制：API 失败最多重试 3 次
- 格式校验：确保至少 5 条有效句子
- 防重复：检查今日文件是否已存在
- 详细日志：每步都有日志输出

---

## 六、动画与交互实现

### 6.1 技术方案

**动画实现方式**：
- **CSS 动画**：基础过渡效果（淡入淡出、位移）
- **JavaScript**：全屏覆盖动画控制
- **React（可选）**：如果需要更复杂的交互状态管理

**页面交互流程**：
```
用户点击 → JS 触发 overlay 动画 → 淡出当前内容
        → 替换句子数据 → 淡入新内容 → overlay 收回
```

### 6.2 首页文字切换动画

**效果**：淡入淡出 + 轻微上移

```css
@keyframes fadeSlideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeSlideOut {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-20px);
  }
}
```

### 6.2 全屏过渡动画

**效果**：点击后触发全屏覆盖层动画

```css
.overlay {
  position: fixed;
  inset: 0;
  background: var(--bg-color);
  z-index: 100;
  pointer-events: none;
}

.overlay.active {
  animation: overlayExpand 0.5s ease-out forwards;
}

@keyframes overlayExpand {
  0% {
    clip-path: circle(0% at 50% 50%);
  }
  100% {
    clip-path: circle(150% at 50% 50%);
  }
}
```

### 6.3 时间线动画

**效果**：滚动时卡片渐入

```css
.timeline-card {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.6s ease-out;
}

.timeline-card.visible {
  opacity: 1;
  transform: translateY(0);
}
```

---

## 七、项目初始化

### 7.1 Astro 项目创建

```bash
# 创建新项目
npm create astro@latest kuakua -- --template minimal

# 进入目录
cd kuakua

# 安装依赖
npm install

# 安装 React 集成（可选，用于复杂交互）
npx astro add react

# 启动开发服务器
npm run dev
```

### 7.2 目录初始化

```bash
# 创建 Content Collections 目录
mkdir -p src/content/kuakua

# 创建组件目录
mkdir -p src/components

# 创建工作流目录
mkdir -p .github/workflows
mkdir -p .github/scripts

# 创建示例内容
echo "# 2026-04-03

- 这是一个示例夸夸句子
- 每天 GitHub Actions 会自动生成真实内容
" > src/content/kuakua/2026-04-03.md
```

### 7.3 Vercel 部署配置

**vercel.json（可选）**：

```json
{
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

**Vercel 控制台配置**：

1. 登录 Vercel → Add New Project
2. Import GitHub 仓库
3. Framework Preset 自动检测为 Astro
4. 点击 Deploy

### 7.4 GitHub Actions 密钥配置

1. GitHub 仓库 → Settings → Secrets and variables → Actions
2. New repository secret
3. Name: `ZHIPU_API_KEY`
4. Value: 你的智谱 AI API 密钥

---

## 八、部署流程

### 7.1 Vercel 部署步骤

1. 登录 Vercel，导入 GitHub 仓库
2. 选择 Astro 框架（Vercel 自动检测）
3. 配置环境变量（如有）
4. 点击 Deploy

### 7.2 自动化流程

```
代码推送 → GitHub → 触发 Vercel 部署 → 网站上线
              ↑
              │
    每日 8:00 → GitHub Actions 生成内容 → 自动提交
```

### 7.3 域名配置（可选）

- 在 Vercel 控制台添加自定义域名
- 配置 DNS 解析

---

## 八、MVP 范围

### 8.1 必须实现（P0）

- [ ] Astro 项目初始化
- [ ] Content Collections 配置
- [ ] 首页展示当天夸夸
- [ ] 点击切换动画
- [ ] 历史时间线页面
- [ ] 日期详情页
- [ ] GitHub Actions 工作流
- [ ] Vercel 部署配置

### 8.2 暂不实现（未来版本）

- [ ] 关于页面
- [ ] 深色模式
- [ ] SEO 优化
- [ ] 访问统计
- [ ] 分享功能

---

## 九、风险与注意事项

### 9.1 已识别风险

| 风险 | 影响 | 应对措施 |
|------|------|----------|
| 智谱 AI 服务不稳定 | 内容生成失败 | 增加重试机制 |
| Actions 配额用完 | 无法生成内容 | 监控用量，提前预警 |
| Markdown 格式错误 | 页面构建失败 | 添加 CI 验证 |

### 9.2 注意事项

- GitHub Actions 免费版每月 2000 分钟
- Vercel 免费版有流量限制
- 智谱 AI 按量付费

---

## 十、后续扩展

- 深色模式切换
- 更多动画效果（打字机、粒子等）
- 分享到社交平台
- 邮件订阅推送
- 用户收藏功能
