import { createInitialState, execute } from '@/git-engine/engine'
import type { GitState } from '@/git-engine/types'

export interface ScenarioStep {
  cmd: string
  note?: string
}

export interface Scenario {
  id: string
  title: string
  desc?: string
  /** 静默执行以建立初始状态（不写入终端历史） */
  setup?: string[]
  /** 直接构造初始 GitState（优先于 setup，用于分叉等难以用命令搭出的状态） */
  seed?: () => GitState
  /** 逐步演示的命令 */
  steps: ScenarioStep[]
}

/** 从一串命令折叠出一个 GitState（用于场景初始化） */
export function buildState(commands: string[] = []): GitState {
  let state = createInitialState()
  for (const c of commands) {
    state = execute(state, c).state
  }
  return state
}

/** 解析一个场景的初始状态 */
export function initialFor(sc?: Scenario, fallback?: string[]): GitState {
  if (sc?.seed) return sc.seed()
  if (sc?.setup) return buildState(sc.setup)
  return buildState(fallback)
}
