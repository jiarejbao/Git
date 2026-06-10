# Git 教学网站 — 开发方案与内容设计

> 本文档由原始大纲扩写而成：补全了具体命令 / 查询指令，给出了视觉风格的具体取值、前端可视化方案与整体技术架构。
> 标注 **【待确认】** 的部分是需要你拍板的设计决策。

---

## 一、整体内容逻辑（为什么这样组织）

网站采用 **渐进式教学** 路径，四个页面层层递进：

```
页面一 概念       → 页面二 环境搭建   → 页面三 核心命令     → 页面四 实战
(是什么/为什么)     (装好、配好)        (配合 graph 理解)      (串起来用)
```

贯穿全站的 **核心教学难点**，也是整个可视化设计要解决的问题：

1. 让初学者「看见」Git 的四个区域：**工作区 / 暂存区 / 本地仓库 / 远程仓库**
2. 让初学者「看见」commit 历史图（git graph）随命令实时变化
3. 让初学者理解分支分叉、合并、远程协作中的「历史冲突」

**统一设计手段：四区域配色贯穿全站**（图示、命令表、终端输出都用同一套颜色），形成肌肉记忆：

| 区域 | 颜色 | 色值 | 含义 |
|---|---|---|---|
| 工作区 Working Directory | 蓝 | `#3B82F6` | 你正在编辑的真实文件 |
| 暂存区 Staging / Index | 琥珀 | `#F59E0B` | `git add` 之后、待提交的快照 |
| 本地仓库 Local Repo | 绿 | `#10B981` | 已 commit、进入 graph 的版本 |
| 远程仓库 Remote | 紫 | `#8B5CF6` | 协作者共享的仓库（origin） |

---

## 二、Web 视觉风格方案 【待确认】

> 原大纲：背景风格 / UI 风格（边角圆润）/ 字体与大小层次 —— 以下为具体取值建议。

**整体基调**：浅色为主、代码面板深色（学习阅读最舒适），右上角支持深色模式切换。开发者工具气质 + 教育友好感。

**配色（语义化 CSS 变量）**

| 用途 | 变量 | 浅色 | 深色 |
|---|---|---|---|
| 页面背景 | `--bg` | `#F7F8FA` | `#0D1117` |
| 卡片/面板 | `--surface` | `#FFFFFF` | `#161B22` |
| 主文字 | `--text` | `#1F2328` | `#E6EDF3` |
| 次要文字 | `--text-muted` | `#6B7280` | `#9198A1` |
| 品牌主色（强调/按钮） | `--accent` | `#F05033`（Git 橙）| `#FF6A4D` |
| 边框/分割线 | `--border` | `#E5E7EB` | `#30363D` |
| 代码面板背景 | `--code-bg` | `#0D1117` | `#0D1117` |

四区域色（蓝/琥珀/绿/紫）见上表，全站固定不变。

**字体与层级**

- 中文正文/标题：`Noto Sans SC` / `PingFang SC`
- 西文正文/标题：`Inter`
- 代码等宽：`JetBrains Mono` / `Fira Code`（连字符更美观）

| 层级 | 字号 | 字重 | 行高 |
|---|---|---|---|
| H1 页面大标题 | 36px | 700 | 1.25 |
| H2 章节标题 | 26px | 700 | 1.3 |
| H3 小节标题 | 20px | 600 | 1.4 |
| 正文 body | 16px | 400 | 1.6 |
| 代码 code | 14.5px | 400 | 1.6 |
| 辅助/注释 caption | 13px | 400 | 1.5 |

**圆角（边角圆润）与间距**

- 卡片/可视化面板：`border-radius: 16px`
- 代码块/终端：`12px`
- 按钮：`8px`
- 小标签 chip：`6px`
- 间距基准：8px 栅格（8 / 16 / 24 / 32 / 48）
- 卡片阴影：`0 1px 3px rgba(0,0,0,.06), 0 8px 24px rgba(0,0,0,.04)`

---

## 三、页面一：Git 介绍

**核心论点（原大纲）**
1. Git 是版本管理工具
2. Git 定义的「版本」 = **分支 + 更改**
3. Git 是重要的团队协作工具

**可视化方案 【待确认】**

- **论点 2「版本 = 分支 + 更改」**：用一个并排示意图——左边一条 graph（分支/节点），右边一个文件 diff（红/绿增删行），中间用「＋」连接，点击任一节点高亮对应的「更改」。直观说明「一个版本就是某条分支上、某次更改形成的快照」。
- **论点 3「团队协作」**：用一张「中心远程仓库 + 多个开发者本地仓库」的星形动图——每个开发者 push（绿→紫流动动画）/ pull（紫→本地流动），强调 Git 让多人改动有序汇合。
- **顶部 Hero**：一行可交互的 mini 终端 demo（输入 `git commit` 看到节点弹出），3 秒内让人感受「命令 → 图变化」。

**目录（本页底部，作为全站导航卡片）**
1. Git 的安装与基础配置 → 页面二
2. Git 的主要命令（配合 git graph 理解）→ 页面三
3. Git 实战示例 → 页面四

---

## 四、页面二：Git 的安装与基础配置

### 1. 安装（Git 是终端工具，分平台安装）

```bash
# Windows（任选其一）
winget install --id Git.Git -e          # 官方推荐
choco install git                        # Chocolatey
# 或到 https://git-scm.com/download/win 下载安装包

# macOS
brew install git                         # Homebrew
xcode-select --install                   # 或随 Xfree 命令行工具

# Linux
sudo apt install git        # Debian / Ubuntu
sudo dnf install git        # Fedora
sudo pacman -S git          # Arch

# 验证安装
git --version
```

### 2. git config 配置

```bash
# 必配：身份信息（会写进每次 commit）
git config --global user.name  "Your Name"
git config --global user.email "you@example.com"

# 推荐
git config --global init.defaultBranch main      # 默认主分支名
git config --global core.editor "code --wait"    # 默认编辑器用 VS Code
git config --global color.ui auto                # 彩色输出
git config --global core.autocrlf input          # 换行符处理（mac/linux）
```

**查询指令（重点：如何查看已有配置）**

```bash
git config --list                 # 列出全部生效配置
git config --global --list        # 只看全局配置
git config user.name              # 查询单个值
git config --show-origin --list   # 看每条配置来自哪个文件（排查覆盖问题）
git config --global --edit        # 直接打开 ~/.gitconfig 编辑
```

### 3. SSH 配置（免密推送）

```bash
# 1) 生成密钥（推荐 ed25519）
ssh-keygen -t ed25519 -C "you@example.com"
#    旧系统兼容：ssh-keygen -t rsa -b 4096 -C "you@example.com"

# 2) 启动 ssh-agent 并加入私钥
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# 3) 复制公钥，粘贴到 GitHub/GitLab → Settings → SSH Keys
cat ~/.ssh/id_ed25519.pub          # macOS 可用 pbcopy < ~/.ssh/id_ed25519.pub

# 4) 测试连通
ssh -T git@github.com              # 出现 "Hi <name>! ..." 即成功
```

多账号/多主机可配置 `~/.ssh/config`：

```
Host github-work
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_work
```

---

## 五、页面三：Git 的主要命令

**本页布局（三栏）【待确认】**：

```
┌── 命令库 Palette ──┬── 模拟终端 Terminal ──┬── 可视化 Visualizer ──┐
│ 🔍 搜索命令         │  $ git add file.txt   │  工作区(蓝)            │
│ ▸ 单分支            │  $ git commit -m ".." │  暂存区(琥珀)          │
│   git add           │  _                    │  本地仓库(绿) graph    │
│   git commit        │                       │  本地 | 远程(紫)       │
│ ▸ 多分支            │                       │                       │
│ ▸ 远程协作          │                       │                       │
│ ▸ 查询指令          │                       │                       │
└────────────────────┴───────────────────────┴───────────────────────┘
```

**5.0 命令列表在哪里展示 / 如何选择 【待确认】**（回应原大纲缺口）

最左栏是 **命令库面板（Command Palette）**，它就是「命令列表的展示与选择处」：

- **分组展示**：按 `单分支 / 多分支 / 远程协作 / 查询指令` 四类折叠列出（与第五节的命令表一一对应）。
- **搜索**：顶部搜索框，输入关键字过滤命令。
- **选择交互**：
  - 单击命令 → 弹出该命令的 **CommandCard**（作用 + 四区域影响徽标 + 示例）。
  - 「插入终端」→ 把命令填进中间终端的光标处，可补全参数后回车执行。
  - 「在演示中运行」→ 直接对当前可视化状态执行，看动画。
- 窄屏时命令库收起为顶部的下拉/抽屉,保持终端 + 可视化为主视图。

**三组「区别」的直观表达（右栏可视化）**：

- **工作区 / 暂存区 / 仓库的区别** → 画三个横向泳道（蓝/琥珀/绿），文件卡片随命令在泳道间移动。
- **分支之间的区别** → graph 用不同颜色的线分叉、节点按分支着色，HEAD 用高亮指针标出。
- **本地 / 远程分支的区别** → 画一条垂直分界线，左半为本地（含 `origin/main` 这种远程跟踪分支的灰色虚影），右半为远程仓库（紫色），push/fetch 时节点沿连线动画流动。

### 5.1 单分支：工作区 / 暂存区 / 本地仓库

每条命令标注它「触碰哪些区域」（对应四区域配色）：

| 命令 | 作用 | 工作区蓝 | 暂存区琥珀 | 仓库绿 | graph |
|---|---|:--:|:--:|:--:|:--:|
| `git add <file>` / `git add .` / `git add -A` | 把更改放入暂存区 | 读 | 写 | — | 不变 |
| `git add -p` | 交互式分块暂存 | 读 | 写 | — | 不变 |
| `git restore <file>` | 用仓库/暂存内容覆盖工作区（丢弃改动） | 写 | — | 读 | 不变 |
| `git restore --staged <file>` | 取消暂存（撤回 add） | — | 写 | — | 不变 |
| `git rm --cached <file>` | 取消跟踪（untrack，保留本地文件） | — | 写 | — | 不变 |
| `git commit -m "msg"` | 暂存区 → 仓库，打一个节点 | — | 读 | 写 | **+1 节点**（hash / message / author / time） |
| `git commit --amend` | 修改最近一次 commit | — | 读 | 写 | 改写顶节点 |
| `git reset --soft <ref>` | 回退 commit，**保留暂存与工作区** | 不变 | 不变 | 写 | 指针后移 |
| `git reset --mixed <ref>`（默认） | 回退 commit，取消暂存，**保留工作区** | 不变 | 写 | 写 | 指针后移 |
| `git reset --hard <ref>` | 回退 commit，**全部丢弃** | 写 | 写 | 写 | 指针后移 |

> 对应原大纲：add 只影响暂存区、不改 graph；restore 影响工作区/暂存；untrack（`rm --cached`）只影响暂存；commit 在 graph 打节点；reset 回退 commit 但（非 `--hard` 时）不动本地更改。

**查询 / 检查指令（看清当前状态，最重要）**

```bash
git status                        # 当前工作区/暂存区状态（最常用）
git log --oneline --graph --all   # 以图形看历史（配合右侧 graph）
git log -p / git show <hash>      # 看某次提交的具体改动
git diff                          # 工作区 vs 暂存区
git diff --staged                 # 暂存区 vs 仓库
git diff <a> <b>                  # 任意两个版本对比
git blame <file>                  # 每行由谁、哪次提交改的
git reflog                        # HEAD 移动历史（误删 commit 的后悔药）
```

### 5.2 多分支：git graph 开始分叉

```bash
git branch <name>                 # 创建分支
git checkout -b new old           # 基于 old 创建并切到 new（= git switch -c new old）
git switch <branch>               # 切换分支（新写法，更安全）
git merge old                     # 把 old 合并进当前分支
git rebase <base>                 # 把当前分支的提交「移植」到 base 之上（线性历史）
git cherry-pick <commit-id>       # 把某个提交单独摘到当前分支
git branch -d <name>              # 删除已合并分支（-D 强制）
git branch -vv                    # 查看本地分支及其跟踪的远程分支
```

> 小结（原大纲）：在同一文件夹下，通过分支让版本管理保持清晰——`merge` 汇合、`cherry-pick` 精挑、`rebase` 拉直历史。

### 5.3 远程仓库：多人协作与历史冲突

本地与远程交互**只有三个命令**，功能清晰：

```bash
git clone <url>                   # 克隆远程仓库到本地
git remote add origin <url>       # 关联远程
git remote -v                     # 查看远程地址
git push                          # 本地 → 远程（首次：git push -u origin main）
git fetch                         # 远程 → 本地（只下载，不合并）
git pull                          # = fetch + 合并（--rebase / --no-rebase 决定合并方式）
```

**难点：远程历史与本地历史不同时的合并决策。**
状态：`behind X`（远程多了 X 个你没有的提交）、`ahead Y`（你本地多了 Y 个远程没有的提交）。下表给出每种意图对应的命令：

| 情形 | 意图 | 命令 |
|---|---|---|
| **情形一** | 保留 X，也保留 Y（两边都要） | `git pull --no-rebase`（生成合并节点）或 `git pull --rebase`（把 Y 重放到 X 之上，历史更线性） |
| **情形二** | 丢弃 X，只保留 Y（以本地为准覆盖远程） | `git push --force-with-lease`（安全强推；比 `--force` 更稳，远程被他人更新时会拒绝） |
| **情形三** | 保留 X，丢弃 Y（以远程为准覆盖本地） | `git fetch` 后 `git reset --hard origin/<branch>`（或 `@{u}`） |
| **进阶一** | 保留 X 和 Y-1（丢掉你某一个本地提交） | 本地 `git reset`（如 `git reset --hard HEAD~1` 丢最近一个，或 `git rebase -i` 删指定一个）→ 回到情形一 |
| **进阶二** | 保留 X-1 和 Y（丢掉远程某一个提交） | 新建本地分支 → `pull` 远程分支 → 在新分支 `git reset` 去掉该远程提交 → `push` 回远程 → 回到情形一 |

> `--force-with-lease` 与 `--force` 的区别值得在页面用提示框（Callout）强调，避免初学者误删协作者提交。

---

## 六、页面四：Git 的实战示例（题目 + 展开答案）

> 参考 [git.md](git.md) 设计，难度递进。**每题先只显示「题目」（文字描述 + 初始 git graph），点击「展开答案」后再揭示思路、命令与结果 graph**，可在演示中重放。
>
> 交互结构（每题一张卡片）：
> ```
> ┌─ 实战 N · 难度★ ─────────────────────────┐
> │ 【题目】文字描述……                          │
> │ 【初始状态】 ●──●──● main   ← git graph    │
> │                  └─●──● feature            │
> │                                            │
> │            [ ▸ 展开答案 ]                   │  ← 默认折叠
> │ ──────────（点击后展开）──────────          │
> │ 思路 → 命令 → 结果 graph → [在演示中重放]   │
> └────────────────────────────────────────────┘
> ```

**实战 1 · 版本回退（★）** —— 对应 git.md 3.3
- **题目**：你在 `main` 上连续提交了 A→B→C 三个 commit，发现 C 写错了，且**尚未 push**。如何回到 B 并丢弃 C 的改动？
- **初始 graph**：`●A ─ ●B ─ ●C(HEAD)`
- **展开答案**：未推送 → 用 `reset`。
  ```bash
  git log --oneline            # 找到 B 的哈希
  git reset --hard <B-hash>    # 回到 B，丢弃 C
  ```
  若 C **已经 push**，则改用安全的反向提交：`git revert <C-hash> && git push`。

**实战 2 · 只同步一个提交（★★）** —— 对应 git.md 3.6
- **题目**：`feature` 上有 C→D→E 三个提交，其中只有 D 是紧急 bugfix，想立刻把 D（且只有 D）同步到 `main`，其余先不合并。
- **初始 graph**：`main: ●A─●B`，`feature: ●B─●C─●D─●E`
- **展开答案**：挑单个提交用 `cherry-pick`（要全量合并才用 `merge`）。
  ```bash
  git switch main
  git cherry-pick <D-hash>
  ```

**实战 3 · 远程历史分叉的汇合（★★★）** —— 对应 git.md 4.4
- **题目**：`git branch -vv` 显示 `bjr [origin/bjr: ahead 2, behind 1]`：本地领先 2 个、落后 1 个。要求两边提交都保留。
- **初始 graph**：本地与 `origin/bjr` 在同一基点后各自分叉
- **展开答案**：保留两边 → `pull`，按是否要线性历史二选一。
  ```bash
  git pull origin bjr            # merge：生成合并节点，保留分叉
  # 或
  git pull --rebase origin bjr   # rebase：把本地 2 个提交重放到远程之后，历史线性
  ```

**实战 4 · 撤销已推送的提交（★★★）** —— 对应 git.md 4.5
- **题目**：某个**已经 push** 的提交引入了 bug，且分支是多人协作的公共分支。如何撤销又不破坏协作者的历史？
- **初始 graph**：`origin/bjr` 顶端是问题提交，已被他人拉取
- **展开答案**：公共历史**不能改写** → 用 `revert` 生成反向提交。
  ```bash
  git revert <bad-commit>
  git push
  ```
  仅当确认无人基于该提交工作时，才考虑 `reset --hard <好提交> && git push --force-with-lease`。

**实战 5 · 远程历史被 force-merge 改写后接住本地修改（★★★★，压轴）** —— 对应 git.md 第 5 节
- **题目**：本地 `bjr` 拉取后做了若干本地提交；上传时发现远程 `bjr` 的历史已被 **force-merge 整体改写**，且远程还新增了更新。目标：**保留本地修改 + 接受被改写的新远程历史 + 保留远程新增更改**。
- **初始 graph**：旧基底 `old-base` 之上，本地有独有提交；`origin/bjr` 已是一条被改写过、基底不同的新历史
- **展开答案**：基底变了，不能直接 merge/push；把本地独有提交「嫁接」到新远程历史之上，正是 `git rebase --onto`。
  ```bash
  git branch bjr-backup                          # 0. 先备份
  git fetch origin                               # 1. 取到被改写的新 origin/bjr
  git log --oneline && git reflog                # 2. 定位本地修改起点 <old-base>
  git rebase --onto origin/bjr <old-base> bjr    # 3. 把 (old-base, bjr] 重放到新基底之后
  # 4. 有冲突：解决 → git add → git rebase --continue（放弃用 --abort）
  git log --oneline --graph                      # 5. 确认历史正确
  git push --force-with-lease origin bjr         # 6. 历史是重建的，安全强推
  ```
  三参数含义：`--onto origin/bjr`(新基底=接受新远程历史+新增) ` <old-base>`(旧基底,排除旧历史) `bjr`(要搬移的本地提交=保留本地修改)。
  替代法（本地提交少时更直观）：`git switch -c bjr-new origin/bjr` 后 `git cherry-pick <本地各提交>`，再 `push --force-with-lease`。

---

## 七、Web 前端方案（组件 / 交互设计）

**整体布局**：左侧固定侧边栏（四页导航 + 当前页锚点目录），右侧内容区；内容区上方为讲解，关键处嵌入「交互演示卡片」。

**核心交互组件：模拟终端 + 实时可视化（全站灵魂）**

```
┌───────────────────────────┬──────────────────────────────┐
│  模拟终端 Terminal          │  可视化面板 Visualizer         │
│  $ git add file.txt        │  ┌ 工作区(蓝) ┐               │
│  $ git commit -m "init"    │  ┌ 暂存区(琥珀)┐ ← 文件卡片移动 │
│  $ git push                │  ┌ 本地仓库(绿)┐               │
│  _                         │  git graph ──●──●──●           │
│  [可点击的命令提示/自动补全] │  本地 | 远程(紫) 分界线         │
└───────────────────────────┴──────────────────────────────┘
```

- 用户在左侧输入命令 → 解析 → 更新右侧状态 → 带动画呈现（节点弹出、文件在泳道间滑动、push/pull 沿连线流动）。
- 每个演示卡片预置「场景脚本」，支持**单步播放 / 重置 / 自由输入**三种模式。

**其它组件**

- **命令库面板 CommandPalette**（页面三最左栏）：分组 + 搜索的命令列表；单击看详情、可「插入终端」或「在演示中运行」。命令列表的统一数据源。
- **命令卡片 CommandCard**：命令 + 一句话作用 + 四区域影响徽标 + 复制按钮 + 「在演示中运行」按钮。
- **实战题卡片 ExerciseCard**（页面四）：题面（描述 + 初始 graph）默认显示，答案区默认折叠，点击「展开答案」用展开动画揭示思路/命令/结果 graph + 「在演示中重放」。可记录「已展开/已完成」到 localStorage。
- **代码块**：构建期语法高亮（Shiki），右上角一键复制。
- **提示框 Callout**：info / warning / danger 三种（如强推风险）。
- **决策表 DecisionTable**：5.3 的 behind/ahead 情形表做成可点击的交互表，点击某行联动右侧 graph 演示。
- **深色模式切换**、**锚点目录 TOC**、**移动端响应式**（命令库收为抽屉，终端与可视化在窄屏上下堆叠）。

---

## 八、整体开发架构与技术栈

**定位**：纯前端静态站点（内容 + 交互可视化），**无需后端**，可直接静态托管。

**为什么不需要后端（含页面三命令演示、页面四题目/展开答案）**

- 「模拟引擎」是浏览器里的内存数据模型，命令只是对它做变换，**不真的运行 git、不碰文件系统** → 客户端 JS 即可。
- 页面四的题目、初始 graph、答案全是**预置静态数据**，「展开答案」只是显示/隐藏 → 无需服务器。
- git graph 是纯 SVG/Canvas 渲染；做题进度用 `localStorage` 存 → 都在前端。
- **只有这些需求才需要后端**：真·执行 git、跨设备账号同步、多人实时协作、AI 批改自由作答。本站均不涉及。

| 层 | 选型 | 说明 |
|---|---|---|
| 构建工具 | **Vite** | 快、开箱即用 |
| 框架 | **React 18 + TypeScript** | 组件化 + 类型安全 |
| 路由 | **React Router** | 四个页面 + 锚点 |
| 样式 | **TailwindCSS** + CSS 变量 | `rounded-2xl` 等实现圆润；变量做主题切换 |
| Git Graph | **`@gitgraph/react`** 或自研 SVG | 自研更易把「四区域 + 本地/远程」一起画 |
| 模拟终端 | 自研 React 组件（可选 `xterm.js`） | 输入解析 + 历史 + 补全 |
| **Git 状态模拟引擎** | 自研 TS 模块 + **Zustand** store | 见下，全站交互的核心 |
| 动画 | **Framer Motion** | 节点出现、泳道滑动、push/pull 流动 |
| 代码高亮 | **Shiki**（构建期） | 体积小、效果好 |
| 国际化 | 以中文为主，预留 i18n | |
| 部署 | **Vercel / Netlify / GitHub Pages** | 纯静态，CI 自动部署 |

**Git 状态模拟引擎（关键设计）**——用一个内存数据模型模拟 Git，命令只是对它做变换：

```ts
interface GitState {
  workingDir: Record<string, FileStatus>;   // 工作区（蓝）
  index:      Record<string, FileStatus>;   // 暂存区（琥珀）
  commits:    Commit[];                      // 本地仓库 graph（绿）
  refs:       Record<string, string>;        // 分支名 → commit hash
  HEAD:       string;                         // 当前分支/提交
  remote:     { commits: Commit[]; refs: Record<string,string> }; // 远程（紫）
}
// 命令解析器：parse(input) → reducer(state, action) → 新 state → 触发可视化重渲染 + 动画
```

这样「命令 → 状态 → 画面」三者一致，既能驱动预置教学脚本，也允许用户自由输入探索，是整站教学价值的来源。

**目录结构（建议）**

```
src/
├─ pages/        # 四个页面
├─ components/   # Terminal / Visualizer / CommandCard / Callout / DecisionTable ...
├─ git-engine/   # 状态模型 + 命令解析 + reducer
├─ store/        # Zustand
├─ content/      # 各页讲解文案（md/mdx）
├─ styles/       # tailwind + 主题变量
└─ App.tsx
```

---

## 九、需要你确认的决策点（汇总）

1. **视觉风格**：浅色为主+深色代码面板、Git 橙主色、四区域配色（蓝/琥珀/绿/紫）、圆角 16px、字体 Inter+Noto Sans SC+JetBrains Mono —— 是否采纳？（见第二节）
2. **页面一可视化**：「版本=分支+更改」并排 diff 图 + 「团队协作」星形 push/pull 动图 —— 是否采纳？（见第三节）
3. **页面三可视化**：左终端右「三泳道 + graph + 本地/远程分界线」联动 —— 是否采纳？（见第五节）
4. **技术架构**：Vite + React + TS + Tailwind + 自研 Git 模拟引擎 + 静态托管 —— 是否采纳？（见第八节）
