export interface NavSection {
  id: string
  label: string
}

export interface NavPage {
  path: string
  index: string
  title: string
  subtitle: string
  sections: NavSection[]
}

export const PAGES: NavPage[] = [
  {
    path: '/',
    index: '01',
    title: 'Git 介绍',
    subtitle: '是什么 / 为什么',
    sections: [
      { id: 'hero', label: '看见命令改变图' },
      { id: 'what', label: 'Git 是版本管理工具' },
      { id: 'version', label: '版本 = 分支 + 更改' },
      { id: 'collab', label: '团队协作工具' },
      { id: 'toc', label: '从这里开始' },
    ],
  },
  {
    path: '/setup',
    index: '02',
    title: '安装与配置',
    subtitle: '装好、配好',
    sections: [
      { id: 'install', label: '分平台安装' },
      { id: 'config', label: 'git config 配置' },
      { id: 'query', label: '查询已有配置' },
      { id: 'ssh', label: 'SSH 免密推送' },
    ],
  },
  {
    path: '/commands',
    index: '03',
    title: '主要命令',
    subtitle: '配合 graph 理解',
    sections: [
      { id: 'playground', label: '命令演练场' },
      { id: 'single', label: '单分支：三区域流转' },
      { id: 'multi', label: '多分支：graph 分叉' },
      { id: 'remote', label: '远程协作与冲突' },
    ],
  },
  {
    path: '/practice',
    index: '04',
    title: '实战示例',
    subtitle: '串起来用',
    sections: [
      { id: 'ex1', label: '① 版本回退' },
      { id: 'ex2', label: '② 只同步一个提交' },
      { id: 'ex3', label: '③ 远程分叉汇合' },
      { id: 'ex4', label: '④ 撤销已推送提交' },
      { id: 'ex5', label: '⑤ 接住被改写的远程历史' },
    ],
  },
]
