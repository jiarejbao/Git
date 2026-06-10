import { createStore } from 'zustand/vanilla'
import { createInitialState, execute } from '@/git-engine/engine'
import type { AnimationHint, GitState, OutputLine } from '@/git-engine/types'

export interface TerminalEntry {
  id: number
  input: string
  output: OutputLine[]
  error: boolean
}

export interface GitStore {
  git: GitState
  history: TerminalEntry[]
  /** 最近一次命令引发的动画意图，自增 token 触发可视化重放 */
  anim: AnimationHint
  animToken: number
  entryCounter: number

  /** 「插入终端」通道：CommandCard → Terminal 输入框 */
  injected: { text: string; token: number }
  inject: (text: string) => void

  /** 执行一行命令 */
  run: (input: string) => { error: boolean; output: OutputLine[] }
  /** 重置到给定（或空）状态，并清空终端历史 */
  reset: (state?: GitState) => void
  /** 直接设置 git 状态（用于场景 seed），不写终端历史 */
  setState: (state: GitState) => void
  /** 清空终端历史（保留 git 状态） */
  clearHistory: () => void
}

export type GitStoreApi = ReturnType<typeof createGitStore>

export function createGitStore(initial?: GitState) {
  return createStore<GitStore>((set, get) => ({
    git: initial ?? createInitialState(),
    history: [],
    anim: { type: 'none' },
    animToken: 0,
    entryCounter: 0,
    injected: { text: '', token: 0 },

    inject: (text: string) => set((s) => ({ injected: { text, token: s.injected.token + 1 } })),

    run: (input: string) => {
      const trimmed = input.trim()
      if (trimmed === 'clear' || trimmed === 'cls') {
        set({ history: [] })
        return { error: false, output: [] }
      }
      const { git } = get()
      const result = execute(git, input)
      const id = get().entryCounter + 1
      set((s) => ({
        git: result.state,
        history: [...s.history, { id, input: trimmed, output: result.output, error: result.error }],
        anim: result.anim,
        animToken: s.animToken + 1,
        entryCounter: id,
      }))
      return { error: result.error, output: result.output }
    },

    reset: (state?: GitState) =>
      set((s) => ({
        git: state ?? createInitialState(),
        history: [],
        anim: { type: 'none' },
        animToken: s.animToken + 1,
      })),

    setState: (state: GitState) =>
      set((s) => ({ git: state, anim: { type: 'none' }, animToken: s.animToken + 1 })),

    clearHistory: () => set({ history: [] }),
  }))
}
