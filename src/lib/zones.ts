import type { Zone } from '@/git-engine/types'

export interface ZoneMeta {
  key: Zone
  label: string
  en: string
  color: string
  desc: string
}

/** 四区域 —— 全站固定不变的配色与语义 */
export const ZONES: ZoneMeta[] = [
  { key: 'work', label: '工作区', en: 'Working Directory', color: '#3B82F6', desc: '你正在编辑的真实文件' },
  { key: 'stage', label: '暂存区', en: 'Staging / Index', color: '#F59E0B', desc: 'git add 之后、待提交的快照' },
  { key: 'repo', label: '本地仓库', en: 'Local Repo', color: '#10B981', desc: '已 commit、进入 graph 的版本' },
  { key: 'remote', label: '远程仓库', en: 'Remote', color: '#8B5CF6', desc: '协作者共享的仓库（origin）' },
]

export const ZONE_COLOR: Record<Zone, string> = {
  work: '#3B82F6',
  stage: '#F59E0B',
  repo: '#10B981',
  remote: '#8B5CF6',
}

/** graph 分支着色调色板（按出现顺序分配） */
export const BRANCH_COLORS = [
  '#10B981', // green (main 默认)
  '#8B5CF6', // purple
  '#F59E0B', // amber
  '#3B82F6', // blue
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F43F5E', // rose
]
