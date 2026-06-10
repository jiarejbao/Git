import type { Commit } from '@/git-engine/types'
import { BRANCH_COLORS } from './zones'

export interface GNode {
  hash: string
  commit: Commit
  col: number
  row: number
  x: number
  y: number
  color: string
}

export interface GEdge {
  fromHash: string
  toHash: string
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
}

export interface GraphLayout {
  nodes: GNode[]
  edges: GEdge[]
  cols: number
  rows: number
  width: number
  height: number
  nodeByHash: Record<string, GNode>
}

export const GEOM = {
  marginX: 26,
  marginTop: 26,
  marginBottom: 26,
  colW: 30,
  rowH: 48,
  r: 7,
}

/**
 * 车道打包布局（近似 git log --graph）：
 *  - 行：按 seq 从新到旧排列（新提交在上）
 *  - 列：贪心分配车道，让分叉/合并在不同列展开
 */
export function layoutGraph(commits: Commit[]): GraphLayout {
  const rows = [...commits].sort((a, b) => b.seq - a.seq)
  const columnOf: Record<string, number> = {}
  const lanes: (string | null)[] = [] // 每条车道当前「预定」的 parent hash

  const reserve = (hash: string, preferred: number) => {
    const existing = lanes.findIndex((h) => h === hash)
    if (existing !== -1) return existing
    if (preferred >= 0 && (lanes[preferred] === null || lanes[preferred] === undefined)) {
      lanes[preferred] = hash
      return preferred
    }
    let free = lanes.findIndex((h) => h === null || h === undefined)
    if (free === -1) {
      free = lanes.length
      lanes.push(null)
    }
    lanes[free] = hash
    return free
  }

  rows.forEach((c) => {
    let col = lanes.findIndex((h) => h === c.hash)
    if (col === -1) {
      col = lanes.findIndex((h) => h === null || h === undefined)
      if (col === -1) {
        col = lanes.length
        lanes.push(null)
      }
    }
    columnOf[c.hash] = col
    lanes[col] = null // 释放本车道
    // 第一父保留在同列，其余父另开车道
    c.parents.forEach((p, i) => {
      reserve(p, i === 0 ? col : -1)
    })
  })

  const colorByCol = (col: number) => BRANCH_COLORS[col % BRANCH_COLORS.length]
  const maxCol = Math.max(0, ...Object.values(columnOf))

  const nodeByHash: Record<string, GNode> = {}
  const nodes: GNode[] = rows.map((c, i) => {
    const col = columnOf[c.hash]
    const node: GNode = {
      hash: c.hash,
      commit: c,
      col,
      row: i,
      x: GEOM.marginX + col * GEOM.colW,
      y: GEOM.marginTop + i * GEOM.rowH,
      color: colorByCol(col),
    }
    nodeByHash[c.hash] = node
    return node
  })

  const edges: GEdge[] = []
  for (const n of nodes) {
    for (const p of n.commit.parents) {
      const pn = nodeByHash[p]
      if (!pn) continue
      edges.push({
        fromHash: n.hash,
        toHash: p,
        x1: n.x,
        y1: n.y,
        x2: pn.x,
        y2: pn.y,
        // 用子/父中更靠右（分支）的颜色，让分支线更清晰
        color: colorByCol(Math.max(n.col, pn.col)),
      })
    }
  }

  const width = GEOM.marginX * 2 + maxCol * GEOM.colW
  const height = GEOM.marginTop + GEOM.marginBottom + Math.max(0, rows.length - 1) * GEOM.rowH

  return { nodes, edges, cols: maxCol + 1, rows: rows.length, width, height, nodeByHash }
}
