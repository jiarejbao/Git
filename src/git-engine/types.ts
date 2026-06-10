// ============================================================
//  Git 模拟引擎 —— 数据模型
//  一个纯内存模型，命令只是对它做变换。不真正运行 git。
// ============================================================

/** 四个区域，全站统一配色的语义来源 */
export type Zone = 'work' | 'stage' | 'repo' | 'remote'

/** 工作区 / 暂存区里一个文件的状态 */
export type FileState =
  | 'untracked' // 新文件，git 还没跟踪
  | 'modified' // 已跟踪、内容有改动
  | 'staged' // 已 add 进暂存区
  | 'deleted' // 被删除

export interface FileEntry {
  name: string
  state: FileState
}

/** 一个 commit 节点 */
export interface Commit {
  hash: string // 短哈希，如 a1b2c3d
  message: string
  author: string
  parents: string[] // 父提交哈希（合并提交有两个）
  /** 主分支标签，用于 graph 着色与泳道分配 */
  lane: string
  /** 该提交的文件快照（文件名列表），用于「本地仓库」泳道展示 */
  tree: string[]
  /** 创建顺序，用于稳定布局（越大越新） */
  seq: number
}

export interface RepoSnapshot {
  commits: Commit[]
  /** 分支名 → commit hash */
  refs: Record<string, string>
}

export interface GitState {
  /** 是否已 git init */
  initialized: boolean

  /** 工作区（蓝） */
  workingDir: FileEntry[]
  /** 暂存区（琥珀） */
  index: FileEntry[]
  /** 本地仓库 graph（绿） */
  commits: Commit[]
  /** 分支名 → commit hash */
  refs: Record<string, string>
  /** 当前 HEAD：分支名（普通）或 commit hash（detached） */
  HEAD: string
  /** HEAD 是否处于 detached 状态 */
  detached: boolean

  /** 是否已关联远程（git remote add / clone 后为 url） */
  remoteUrl: string | null
  /** 远程仓库（紫） */
  remote: RepoSnapshot
  /** 远程跟踪分支：origin/main → hash（fetch 后更新） */
  remoteTracking: Record<string, string>

  /** 上游设置：本地分支 → 远程跟踪分支（如 main → origin/main） */
  upstream: Record<string, string>

  /** 自增序号，用于稳定布局与哈希生成 */
  seqCounter: number
}

/** 命令执行结果中的一行终端输出 */
export interface OutputLine {
  text: string
  /** 着色提示，影响终端里这一行的颜色 */
  tone?: 'default' | 'muted' | 'success' | 'warning' | 'error' | 'accent' | Zone
}

/** 描述本次命令引发的动画意图，可视化层据此播放动画 */
export interface AnimationHint {
  type:
    | 'commit' // 新节点弹出
    | 'stage' // 文件 工作区→暂存区
    | 'unstage' // 文件 暂存区→工作区
    | 'restore' // 丢弃工作区改动
    | 'reset' // 指针后移
    | 'branch' // 新分支
    | 'checkout' // 切换 HEAD
    | 'merge'
    | 'push' // 本地→远程 流动
    | 'fetch' // 远程→本地 流动
    | 'pull'
    | 'none'
  files?: string[]
  hash?: string
  branch?: string
}

export interface CommandResult {
  state: GitState
  output: OutputLine[]
  error: boolean
  anim: AnimationHint
}
