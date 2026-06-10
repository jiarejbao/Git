# Git 使用笔记

## 1、git 是什么

1. **git 是终端中的一个工具**：可部署在 linux 终端 (如 ubuntu)、shell 终端 (如 powershell)、bash 终端等之上，本质是一个命令行程序。
2. **git 是版本管理工具**：可以管理本地文件夹所有版本的更迭。具体实现形式是在当前文件夹下生成 `.git` 子文件夹，记录所有版本之间的更改情况。
3. **版本 = 分支 + 更改**：一个项目可以有不同的分支 (设计为同时推进不同方向的任务)，分支内部会有具体的文件更改 (具体的文件增删改)。
4. **git 也是团队协作工具**：git 不仅可以管理本地版本的更改，进一步可以上传至远程仓库 (如 github、gitee 等)，与协作者的分支之间进行拉取、合并等。

### 1.1 三个区域与一次提交的生命周期

理解 git 必须先理解一个文件在三个区域之间的流转：

```
工作区 (Working Directory)  →  暂存区 (Stage/Index)  →  版本库 (Repository)
        git add ───────────────►        git commit ──────────────►
```

- **工作区**：你实际编辑的文件夹。
- **暂存区**：用 `git add` 把"准备提交的改动"先挑选出来。
- **版本库**：用 `git commit` 把暂存区的内容固化成一个**永久的版本快照 (commit)**，每个 commit 有唯一的哈希值 (如 `a5b8ea2`)。

```bash
git status        # 查看当前工作区/暂存区状态（最常用）
git log --oneline # 查看版本库的提交历史
```


## 2、git 的安装与基础配置

### 2.1 不同终端如何安装 git

既然 git 是终端中的一个工具，所以是使用终端的"应用市场"进行安装。

```bash
# Ubuntu / Debian（apt 即 Linux 的"应用市场"）
sudo apt update
sudo apt install git

# CentOS / RHEL
sudo yum install git

# macOS（先装 Homebrew，再用 brew）
brew install git

# Windows（PowerShell，用 winget 或 choco；也可去 git-scm.com 下载安装包）
winget install Git.Git
```

```bash
git --version   # 验证是否安装成功
```

### 2.2 global / local 配置

git 在使用前必须配置身份信息（提交记录会带上作者）。配置分两个层级：

| 选项 | 作用范围 | 写入文件 |
| --- | --- | --- |
| `--global` | 当前用户的所有仓库 | `~/.gitconfig` |
| `--local` | 仅当前仓库（默认） | `当前仓库/.git/config` |

```bash
# 全局配置：一次配置，所有仓库通用
git config --global user.name  "彭若涵"
git config --global user.email "runzhuozhai2026@gmail.com"

# 局部配置：只对当前这个仓库生效（会覆盖 global），常用于公司/个人仓库切换身份
git config --local user.email "work@company.com"

# 查看配置
git config --list              # 查看所有生效的配置
git config user.email          # 查看某一项的最终取值
```

> 优先级：`--local` > `--global`。在某个仓库内做局部配置，可以覆盖全局身份。


## 3、git 如何管理本地修改

### 3.1 add / commit：把修改存入版本库

```bash
git add file.md        # 把单个文件的改动放入暂存区
git add .              # 把当前目录所有改动放入暂存区
git commit -m "说明"   # 把暂存区内容固化为一个 commit
git commit -am "说明"  # 对已跟踪文件，add + commit 一步完成
```

### 3.2 restore / reset / checkout：撤销与回退

这三个命令容易混淆，关键在于**作用的区域不同**：

```bash
# restore：撤销"工作区"的修改（恢复成最近一次 commit 的样子）
git restore file.md            # 丢弃工作区对 file.md 的改动
git restore --staged file.md   # 把 file.md 移出暂存区（取消 add，但保留改动）

# reset：移动分支指针，回退版本库
git reset --soft  <commit>     # 回退 commit，但改动保留在暂存区
git reset --mixed <commit>     # （默认）回退 commit，改动保留在工作区
git reset --hard  <commit>     # 回退 commit，工作区改动一并丢弃（危险！）

# checkout：传统的"切换/恢复"命令，一词多用
git checkout <branch>          # 切换分支
git checkout <commit> -- file  # 把某个文件恢复到指定版本
```

> 新版 git 把 checkout 的两个职责拆成了更清晰的 `git switch`（切分支）和 `git restore`（恢复文件），推荐优先使用。

### 3.3 如何回退到对应的 git 版本

```bash
git log --oneline              # 找到目标版本的哈希，如 a5b8ea2

# 方式一：硬回退（本地未推送时使用，会改写历史）
git reset --hard a5b8ea2

# 方式二：reverse 提交（已推送/协作时使用，安全，不改写历史）
git revert a5b8ea2             # 生成一个"撤销该提交"的新 commit
```

> **判断标准**：改动**还没推送到远程** → 用 `reset`；改动**已经推送/多人协作** → 用 `revert`，避免改写公共历史。

### 3.4 如何在旧本地分支基础上新建本地分支

```bash
git branch  feature           # 基于当前分支创建 feature（不切换）
git switch -c feature         # 创建并切换到 feature（= git checkout -b feature）
git switch -c feature main    # 明确基于 main 分支创建 feature
```

### 3.5 如何在远程分支基础上新建本地分支

```bash
git fetch origin                          # 先把远程信息拉到本地
git switch -c bjr origin/bjr              # 基于远程 origin/bjr 创建本地 bjr
# 等价旧写法：
git checkout -b bjr origin/bjr            # 同时会自动设置上游分支
```

### 3.6 能否在本地分支之间实现同步？

可以，常见两种方式：

```bash
# 方式一：merge —— 把另一个分支的全部改动合并过来
git switch main
git merge feature             # 把 feature 的提交合并进 main

# 方式二：cherry-pick —— 只挑选某几个 commit 同步过来
git switch main
git cherry-pick a5b8ea2       # 只把这一个 commit 应用到 main
```


## 4、git 如何管理与远程仓库的交互

### 4.1 为本地分支设置上游分支

"上游分支 (upstream)"是本地分支默认对应的远程分支，设置后 `git push` / `git pull` 不必再写远程名和分支名。

```bash
git push -u origin bjr        # 首次推送并设置上游（-u 即 --set-upstream）
git branch --set-upstream-to=origin/bjr bjr   # 仅设置上游，不推送
```

### 4.2 查看本地分支与远程分支的状态

```bash
git branch          # 列出本地分支
git branch -r       # 列出远程分支
git branch -a       # 列出所有分支
git branch -vv      # 显示本地分支 + 对应上游 + 领先/落后情况（最有用）
```

`-vv` 的输出形如 `bjr  a5b8ea2 [origin/bjr: ahead 2, behind 1]`，表示本地领先 2 个、落后 1 个提交。

### 4.3 fetch / push / pull

```bash
git fetch origin       # 只下载远程更新，不动本地分支（安全，先看再说）
git push               # 把本地提交上传到上游分支
git pull               # 拉取远程更新并合并到本地（= fetch + merge）
```

三者关系：
```
git pull  =  git fetch  +  git merge   FETCH_HEAD
```

### 4.4 如何拉取与本地分支 converge 的远程分支：merge / rebase

当本地和远程都有新提交（历史分叉）时，把它们汇合 (converge) 有两种策略：

```bash
# merge：保留两条历史，生成一个"合并提交"，历史呈分叉-汇合的图形
git pull origin bjr            # 默认 merge 方式

# rebase：把本地提交"摘下来"重新接到远程最新提交之后，历史是一条直线
git pull --rebase origin bjr
```

| | merge | rebase |
| --- | --- | --- |
| 历史形态 | 有分叉、有合并节点 | 线性、干净 |
| 是否改写本地提交 | 否 | 是（哈希会变） |
| 适用 | 公共分支、保留真实历史 | 本地未推送、想要整洁历史 |

### 4.5 如何撤销对远程分支的更改

```bash
# 安全方式：用 revert 生成反向提交，再正常推送（推荐，不改写历史）
git revert <commit>
git push

# 强制方式：本地回退后强推覆盖远程（危险，会改写远程历史，多人协作慎用）
git reset --hard <commit>
git push --force-with-lease    # 比 --force 安全：远程被别人更新过会拒绝
```

> `--force-with-lease` 优于 `--force`：它会在"远程自你上次 fetch 后没有被别人改动"时才允许覆盖，避免误删他人提交。


## 5、复杂 git 操作示例

### 场景：本地修改 + 远程历史被 force-merge 改写

**问题描述**：本地分支 `bjr` 拉取远程 `bjr` 后在本地进行了修改（新增了若干本地提交），但上传时发现远程 `bjr` 的历史已被 force-merge **整体改写**，并且远程还**新增了更新**。
目标：**保留本地修改 + 接受被改写的新远程历史 + 保留远程新增的更改**。

**核心思路**：远程历史的"基底"已经变了，不能直接 `merge` 或 `push`，否则会冲突或失败。正确做法是把**本地独有的提交"嫁接"到新的远程历史之上**，这正是 `git rebase --onto` 的用途。

```bash
# 0. 先备份本地分支，操作失误也能找回（养成习惯）
git branch bjr-backup

# 1. 获取远程最新历史，但不合并（此时 origin/bjr 已是被改写后的新历史）
git fetch origin

# 2. 找到本地修改的起点：即"你的第一个本地提交"之前的那个 commit
#    用 reflog / log 定位，假设它是 <old-base>
git log --oneline
git reflog                       # reflog 能看到分支指针的移动历史，便于定位

# 3. 把 (<old-base>, bjr] 区间的本地提交，重新接到新的 origin/bjr 之上
git rebase --onto origin/bjr <old-base> bjr

# 4. 如有冲突，逐个解决后继续
#    解决冲突 → git add 冲突文件 → 继续
git rebase --continue
#    若想中止回到操作前：git rebase --abort

# 5. 确认历史正确（本地提交已接在远程新历史之后）
git log --oneline --graph

# 6. 推送。因为本地历史是重建的，需用带保护的强推
git push --force-with-lease origin bjr
```

**`git rebase --onto <newbase> <upstream> <branch>` 三个参数的含义**：

```
git rebase --onto  origin/bjr   <old-base>   bjr
                   └─ 新基底     └─ 旧基底     └─ 要搬移的分支
含义：把 (旧基底, bjr] 之间的提交，原样重放到"新基底"之后
```

- `<newbase> = origin/bjr`：被改写后的、带远程新更改的最新历史 → **接受了新远程历史 + 远程新增更改**。
- `<upstream> = <old-base>`：本地修改的起点，把它**之前**的旧历史排除掉。
- `<branch> = bjr`：把本地独有的提交重放上去 → **保留了本地修改**。

三者合一，恰好同时满足"保留本地修改 + 恢复远程历史 + 保留远程更改"三个目标。

> **若用 cherry-pick 也可达成同样效果**（当本地提交不多、定位清晰时更直观）：
> ```bash
> git fetch origin
> git switch -c bjr-new origin/bjr     # 基于新远程历史新建分支
> git cherry-pick <commit1> <commit2>  # 把本地独有的提交逐个搬过来
> git push --force-with-lease origin bjr
> ```
