# 夸夸网站 Astro 重构实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个基于 Astro 的夸夸网站，支持每日自动生成夸夸内容、首页随机展示、历史时间线查看

**Architecture:** Astro 静态网站 + Content Collections 管理内容 + GitHub Actions 自动生成 + Vercel 部署

**Tech Stack:** Astro 4.x, TypeScript, CSS Animations, GitHub Actions, Python, 智谱 AI API

---

## 文件结构

```
kuakua/
├── src/
│   ├── content/
│   │   ├── config.ts              # Content Collections 配置
│   │   └── kuakua/                # 每日夸夸 Markdown 文件
│   │       └── 2026-04-03.md      # 示例内容
│   ├── layouts/
│   │   └── Layout.astro           # 基础布局
│   ├── pages/
│   │   ├── index.astro            # 首页
│   │   └── history/
│   │       ├── index.astro        # 历史时间线页
│   │       └── [date].astro       # 日期详情页
│   ├── components/
│   │   ├── KuakuaCard.astro       # 夸夸句子卡片
│   │   ├── Timeline.astro         # 时间线组件
│   │   └── TransitionOverlay.astro # 全屏过渡动画
│   └── styles/
│       └── global.css             # 全局样式
├── public/
│   └── favicon.svg                # 网站图标
├── .github/
│   ├── workflows/
│   │   └── generate-kuakua.yml    # GitHub Actions 工作流
│   └── scripts/
│       └── generate.py            # 内容生成脚本
├── astro.config.mjs               # Astro 配置
├── package.json
├── tsconfig.json
└── vercel.json                    # Vercel 部署配置
```

---

## Task 1: Astro 项目初始化

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `public/favicon.svg`

- [ ] **Step 1: 初始化 Astro 项目**

Run: `npm create astro@latest . -- --template minimal --install --no-git --typescript strict`

Expected: 项目初始化成功，生成基础文件

- [ ] **Step 2: 验证项目结构**

Run: `ls -la`

Expected: 看到 `src/`, `public/`, `package.json` 等文件

- [ ] **Step 3: 启动开发服务器验证**

Run: `npm run dev`

Expected: 服务器启动成功，访问 localhost:4321 显示 Astro 默认页面

- [ ] **Step 4: 停止开发服务器**

按 `Ctrl+C` 停止服务器

---

## Task 2: Content Collections 配置

**Files:**
- Create: `src/content/config.ts`
- Create: `src/content/kuakua/2026-04-03.md`

- [ ] **Step 1: 创建 Content Collections 目录**

Run: `mkdir -p src/content/kuakua`

Expected: 目录创建成功

- [ ] **Step 2: 创建 Content Collections 配置文件**

Create: `src/content/config.ts`

```typescript
import { defineCollection, z } from 'astro:content';

const kuakuaCollection = defineCollection({
  type: 'content',
  schema: z.object({
    date: z.string().optional(),
  }),
});

export const collections = {
  'kuakua': kuakuaCollection,
};
```

- [ ] **Step 3: 创建示例内容文件**

Create: `src/content/kuakua/2026-04-03.md`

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

- [ ] **Step 4: 验证 Content Collections**

Run: `npm run build`

Expected: 构建成功，无报错

---

## Task 3: 全局样式与布局

**Files:**
- Create: `src/styles/global.css`
- Create: `src/layouts/Layout.astro`

- [ ] **Step 1: 创建全局样式文件**

Create: `src/styles/global.css`

```css
:root {
  --bg-color: #faf9f7;
  --text-color: #2d2d2d;
  --text-secondary: #666;
  --accent-color: #e8a87c;
  --card-bg: #ffffff;
  --border-color: #eee;
  --shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-size: 16px;
  scroll-behavior: smooth;
}

body {
  font-family: 'Noto Serif SC', 'Georgia', serif;
  background-color: var(--bg-color);
  color: var(--text-color);
  line-height: 1.8;
  min-height: 100vh;
}

a {
  color: inherit;
  text-decoration: none;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeOut {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-20px);
  }
}

@keyframes overlayExpand {
  0% {
    clip-path: circle(0% at 50% 50%);
  }
  100% {
    clip-path: circle(150% at 50% 50%);
  }
}

@keyframes overlayCollapse {
  0% {
    clip-path: circle(150% at 50% 50%);
  }
  100% {
    clip-path: circle(0% at 50% 50%);
  }
}
```

- [ ] **Step 2: 创建基础布局组件**

Create: `src/layouts/Layout.astro`

```astro
---
interface Props {
  title: string;
}

const { title } = Astro.props;
---

<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="description" content="每日夸夸 - 温暖你的每一天" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700&display=swap" rel="stylesheet" />
    <title>{title} | 夸夸</title>
  </head>
  <body>
    <slot />
  </body>
</html>

<style is:global>
  @import '../styles/global.css';
</style>
```

- [ ] **Step 3: 创建 favicon**

Create: `public/favicon.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <text y=".9em" font-size="90">✨</text>
</svg>
```

- [ ] **Step 4: 验证布局**

Run: `npm run dev`

Expected: 页面正常加载，样式生效

---

## Task 4: 首页开发

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/components/KuakuaCard.astro`
- Create: `src/components/TransitionOverlay.astro`

- [ ] **Step 1: 创建夸夸卡片组件**

Create: `src/components/KuakuaCard.astro`

```astro
---
interface Props {
  sentence: string;
  date: string;
}

const { sentence, date } = Astro.props;
---

<div class="kuakua-card" id="kuakua-card">
  <div class="date">{date}</div>
  <div class="sentence" id="sentence">
    <span class="quote">"</span>
    <span class="text" id="sentence-text">{sentence}</span>
    <span class="quote">"</span>
  </div>
  <button class="switch-btn" id="switch-btn">
    点击切换
  </button>
</div>

<style>
  .kuakua-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    padding: 40px 20px;
    text-align: center;
  }

  .date {
    font-size: 1rem;
    color: var(--text-secondary);
    margin-bottom: 40px;
    letter-spacing: 2px;
  }

  .sentence {
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.6;
    max-width: 600px;
    margin-bottom: 60px;
    transition: opacity 0.3s ease;
  }

  .sentence.fade-out {
    animation: fadeOut 0.4s ease forwards;
  }

  .sentence.fade-in {
    animation: fadeIn 0.4s ease forwards;
  }

  .quote {
    color: var(--accent-color);
    font-size: 2.5rem;
    margin: 0 8px;
  }

  .text {
    display: inline;
  }

  .switch-btn {
    padding: 16px 40px;
    font-size: 1rem;
    font-family: inherit;
    background: transparent;
    border: 2px solid var(--text-color);
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s ease;
    letter-spacing: 2px;
  }

  .switch-btn:hover {
    background: var(--text-color);
    color: var(--bg-color);
  }

  @media (max-width: 600px) {
    .sentence {
      font-size: 1.5rem;
    }

    .quote {
      font-size: 2rem;
    }
  }
</style>
```

- [ ] **Step 2: 创建过渡动画组件**

Create: `src/components/TransitionOverlay.astro`

```astro
<div class="overlay" id="overlay"></div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: var(--bg-color);
    z-index: 100;
    pointer-events: none;
    opacity: 0;
  }

  .overlay.active {
    animation: overlayExpand 0.5s ease-out forwards;
  }

  .overlay.collapse {
    animation: overlayCollapse 0.5s ease-out forwards;
  }
</style>
```

- [ ] **Step 3: 创建首页**

Modify: `src/pages/index.astro`

```astro
---
import Layout from '../layouts/Layout.astro';
import KuakuaCard from '../components/KuakuaCard.astro';
import TransitionOverlay from '../components/TransitionOverlay.astro';
import { getCollection } from 'astro:content';

const kuakuaEntries = await getCollection('kuakua');

const today = new Date().toISOString().split('T')[0];
const todayEntry = kuakuaEntries.find(entry => entry.id.startsWith(today));

let sentences: string[] = [];
let displayDate = today;

if (todayEntry) {
  const content = await todayEntry.render();
  const lines = content.remarkPluginFrontmatter.raw?.split('\n') || [];
  sentences = lines
    .filter((line: string) => line.trim().startsWith('-'))
    .map((line: string) => line.replace(/^-\s*/, '').trim());
}

if (sentences.length === 0) {
  const latestEntry = kuakuaEntries.sort((a, b) => b.id.localeCompare(a.id))[0];
  if (latestEntry) {
    const content = await latestEntry.render();
    const lines = content.remarkPluginFrontmatter.raw?.split('\n') || [];
    sentences = lines
      .filter((line: string) => line.trim().startsWith('-'))
      .map((line: string) => line.replace(/^-\s*/, '').trim());
    displayDate = latestEntry.id.replace('.md', '');
  }
}

const initialSentence = sentences[Math.floor(Math.random() * sentences.length)] || '今天也要开心呀！';
---

<Layout title="每日夸夸">
  <main class="main">
    <KuakuaCard sentence={initialSentence} date={displayDate} />
    <TransitionOverlay />
    <nav class="nav">
      <a href="/history" class="history-link">历史夸夸 →</a>
    </nav>
  </main>
</Layout>

<script define:vars={{ sentences }}>
  const sentenceText = document.getElementById('sentence-text');
  const switchBtn = document.getElementById('switch-btn');
  const overlay = document.getElementById('overlay');
  const sentence = document.getElementById('sentence');
  
  let currentIndex = 0;
  const allSentences = sentences;

  function getRandomSentence() {
    if (allSentences.length <= 1) return allSentences[0] || '今天也要开心呀！';
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * allSentences.length);
    } while (newIndex === currentIndex);
    currentIndex = newIndex;
    return allSentences[currentIndex];
  }

  function animateSwitch() {
    if (!overlay || !sentence || !sentenceText) return;
    
    overlay.classList.remove('collapse');
    overlay.classList.add('active');
    
    setTimeout(() => {
      sentenceText.textContent = getRandomSentence();
      overlay.classList.remove('active');
      overlay.classList.add('collapse');
    }, 500);
  }

  switchBtn?.addEventListener('click', animateSwitch);
</script>

<style>
  .main {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
  }

  .nav {
    position: fixed;
    bottom: 40px;
    right: 40px;
  }

  .history-link {
    font-size: 0.9rem;
    color: var(--text-secondary);
    transition: color 0.3s ease;
  }

  .history-link:hover {
    color: var(--accent-color);
  }

  @media (max-width: 600px) {
    .nav {
      bottom: 20px;
      right: 20px;
    }
  }
</style>
```

- [ ] **Step 4: 验证首页**

Run: `npm run dev`

Expected: 首页显示夸夸句子，点击切换按钮有动画效果

---

## Task 5: 历史时间线页面

**Files:**
- Create: `src/pages/history/index.astro`
- Create: `src/components/Timeline.astro`

- [ ] **Step 1: 创建时间线组件**

Create: `src/components/Timeline.astro`

```astro
---
interface Props {
  entries: Array<{
    id: string;
    date: string;
    preview: string;
  }>;
}

const { entries } = Astro.props;
---

<div class="timeline">
  {entries.map((entry, index) => (
    <a href={`/history/${entry.id.replace('.md', '')}`} class="timeline-item" style={`animation-delay: ${index * 0.1}s`}>
      <div class="timeline-dot"></div>
      <div class="timeline-content">
        <div class="timeline-date">{entry.date}</div>
        <div class="timeline-preview">{entry.preview}</div>
      </div>
    </a>
  ))}
</div>

<style>
  .timeline {
    padding: 40px 0;
  }

  .timeline-item {
    display: flex;
    align-items: flex-start;
    gap: 20px;
    padding: 20px;
    margin-bottom: 20px;
    background: var(--card-bg);
    border-radius: 12px;
    box-shadow: var(--shadow);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    animation: fadeIn 0.6s ease forwards;
    opacity: 0;
  }

  .timeline-item:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }

  .timeline-dot {
    width: 12px;
    height: 12px;
    background: var(--accent-color);
    border-radius: 50%;
    margin-top: 8px;
    flex-shrink: 0;
  }

  .timeline-content {
    flex: 1;
  }

  .timeline-date {
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--text-color);
  }

  .timeline-preview {
    font-size: 0.9rem;
    color: var(--text-secondary);
    line-height: 1.6;
  }

  @media (max-width: 600px) {
    .timeline-item {
      padding: 16px;
    }
  }
</style>
```

- [ ] **Step 2: 创建历史页面**

Create: `src/pages/history/index.astro`

```astro
---
import Layout from '../../layouts/Layout.astro';
import Timeline from '../../components/Timeline.astro';
import { getCollection } from 'astro:content';

const kuakuaEntries = await getCollection('kuakua');

const entries = await Promise.all(
  kuakuaEntries
    .sort((a, b) => b.id.localeCompare(a.id))
    .map(async (entry) => {
      const content = await entry.render();
      const lines = content.remarkPluginFrontmatter.raw?.split('\n') || [];
      const sentences = lines
        .filter((line: string) => line.trim().startsWith('-'))
        .map((line: string) => line.replace(/^-\s*/, '').trim());
      
      const dateStr = entry.id.replace('.md', '');
      const date = new Date(dateStr);
      const formattedDate = date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      return {
        id: entry.id,
        date: formattedDate,
        preview: sentences[0] || ''
      };
    })
);
---

<Layout title="历史夸夸">
  <main class="main">
    <header class="header">
      <a href="/" class="back-link">← 返回首页</a>
      <h1 class="title">历史夸夸</h1>
    </header>
    <div class="container">
      <Timeline entries={entries} />
    </div>
  </main>
</Layout>

<style>
  .main {
    min-height: 100vh;
    padding: 40px 0;
  }

  .header {
    text-align: center;
    margin-bottom: 40px;
    padding: 0 20px;
  }

  .back-link {
    display: inline-block;
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 20px;
    transition: color 0.3s ease;
  }

  .back-link:hover {
    color: var(--accent-color);
  }

  .title {
    font-size: 2rem;
    font-weight: 700;
  }
</style>
```

- [ ] **Step 3: 验证历史页面**

Run: `npm run dev`

Expected: 访问 `/history` 显示时间线列表

---

## Task 6: 日期详情页面

**Files:**
- Create: `src/pages/history/[date].astro`

- [ ] **Step 1: 创建日期详情页面**

Create: `src/pages/history/[date].astro`

```astro
---
import Layout from '../../layouts/Layout.astro';
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const kuakuaEntries = await getCollection('kuakua');
  return kuakuaEntries.map(entry => ({
    params: { date: entry.id.replace('.md', '') },
    props: { entry }
  }));
}

const { entry } = Astro.props;
const content = await entry.render();
const lines = content.remarkPluginFrontmatter.raw?.split('\n') || [];
const sentences = lines
  .filter((line: string) => line.trim().startsWith('-'))
  .map((line: string) => line.replace(/^-\s*/, '').trim());

const dateStr = entry.id.replace('.md', '');
const date = new Date(dateStr);
const formattedDate = date.toLocaleDateString('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});
---

<Layout title={formattedDate}>
  <main class="main">
    <header class="header">
      <a href="/history" class="back-link">← 返回历史</a>
      <h1 class="title">{formattedDate}</h1>
    </header>
    <div class="container">
      <ul class="sentence-list">
        {sentences.map((sentence: string, index: number) => (
          <li class="sentence-item" style={`animation-delay: ${index * 0.1}s`}>
            <span class="bullet">✦</span>
            <span class="text">{sentence}</span>
          </li>
        ))}
      </ul>
    </div>
  </main>
</Layout>

<style>
  .main {
    min-height: 100vh;
    padding: 40px 0;
  }

  .header {
    text-align: center;
    margin-bottom: 60px;
    padding: 0 20px;
  }

  .back-link {
    display: inline-block;
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 20px;
    transition: color 0.3s ease;
  }

  .back-link:hover {
    color: var(--accent-color);
  }

  .title {
    font-size: 2rem;
    font-weight: 700;
  }

  .sentence-list {
    list-style: none;
  }

  .sentence-item {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 24px;
    margin-bottom: 16px;
    background: var(--card-bg);
    border-radius: 12px;
    box-shadow: var(--shadow);
    animation: fadeIn 0.6s ease forwards;
    opacity: 0;
  }

  .bullet {
    color: var(--accent-color);
    font-size: 1.2rem;
    flex-shrink: 0;
  }

  .text {
    font-size: 1.1rem;
    line-height: 1.8;
  }

  @media (max-width: 600px) {
    .sentence-item {
      padding: 16px;
    }

    .text {
      font-size: 1rem;
    }
  }
</style>
```

- [ ] **Step 2: 验证详情页面**

Run: `npm run dev`

Expected: 从历史页面点击卡片可进入详情页

---

## Task 7: GitHub Actions 工作流

**Files:**
- Create: `.github/workflows/generate-kuakua.yml`
- Create: `.github/scripts/generate.py`

- [ ] **Step 1: 创建工作流目录**

Run: `mkdir -p .github/workflows .github/scripts`

Expected: 目录创建成功

- [ ] **Step 2: 创建内容生成脚本**

Create: `.github/scripts/generate.py`

```python
#!/usr/bin/env python3
import os
import time
import requests
from datetime import datetime

API_KEY = os.environ.get("ZHIPU_API_KEY", "")
API_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions"
CONTENT_DIR = "src/content/kuakua"
MAX_RETRIES = 3
RETRY_DELAY = 5

def generate_kuakua():
    """调用智谱 AI 生成夸夸句子，带重试机制"""
    if not API_KEY:
        raise Exception("ZHIPU_API_KEY 环境变量未设置")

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

            sentences = [s.strip() for s in content.split("\n") if s.strip()]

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

- [ ] **Step 3: 创建 GitHub Actions 工作流**

Create: `.github/workflows/generate-kuakua.yml`

```yaml
name: Daily Kuakua Generator

on:
  schedule:
    - cron: '0 0 * * *'
  workflow_dispatch:

jobs:
  generate:
    runs-on: ubuntu-latest
    permissions:
      contents: write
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
          commit_message: "feat: 添加今日夸夸内容"
          file_pattern: 'src/content/kuakua/*.md'
```

- [ ] **Step 4: 验证脚本语法**

Run: `python3 -m py_compile .github/scripts/generate.py`

Expected: 无报错

---

## Task 8: Vercel 部署配置

**Files:**
- Create: `vercel.json`

- [ ] **Step 1: 创建 Vercel 配置文件**

Create: `vercel.json`

```json
{
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

- [ ] **Step 2: 构建测试**

Run: `npm run build`

Expected: 构建成功，生成 `dist/` 目录

- [ ] **Step 3: 本地预览**

Run: `npm run preview`

Expected: 预览服务器启动成功

---

## Task 9: 最终验证与提交

**Files:**
- All project files

- [ ] **Step 1: 完整构建测试**

Run: `npm run build`

Expected: 构建成功，无错误

- [ ] **Step 2: 检查文件结构**

Run: `find src -type f -name "*.astro" -o -name "*.ts" -o -name "*.css" | head -20`

Expected: 显示所有创建的文件

- [ ] **Step 3: 提交代码**

Run: `git add . && git commit -m "feat: 初始化夸夸网站项目"`

Expected: 提交成功

---

## 部署后配置清单

完成代码推送后，需要手动配置：

1. **Vercel 部署**
   - 登录 Vercel → Add New Project
   - Import GitHub 仓库
   - 点击 Deploy

2. **GitHub Secrets 配置**
   - GitHub 仓库 → Settings → Secrets and variables → Actions
   - 添加 `ZHIPU_API_KEY` 密钥

3. **手动触发测试**
   - GitHub Actions → Daily Kuakua Generator → Run workflow
