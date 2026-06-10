// 把一行命令拆成 token，支持引号包裹（如 commit -m "hello world"）
export interface ParsedCommand {
  raw: string
  program: string // git / touch / edit / clear ...
  args: string[]
  flags: Record<string, string | boolean>
  positionals: string[]
}

export function tokenize(input: string): string[] {
  const tokens: string[] = []
  let cur = ''
  let quote: '"' | "'" | null = null
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === quote) {
        quote = null
      } else {
        cur += ch
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur)
        cur = ''
      }
    } else {
      cur += ch
    }
  }
  if (cur) tokens.push(cur)
  return tokens
}

export function parse(input: string): ParsedCommand {
  const raw = input.trim()
  const tokens = tokenize(raw)
  const program = tokens[0] ?? ''
  const args = tokens.slice(1)

  const flags: Record<string, string | boolean> = {}
  const positionals: string[] = []

  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a.startsWith('--')) {
      const eq = a.indexOf('=')
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1)
      } else {
        // 形如 --message "x" 的取值在调用方按需消费；这里默认布尔
        flags[a.slice(2)] = true
      }
    } else if (a.startsWith('-') && a.length > 1) {
      // 短旗标可组合，如 -am；逐字符记为布尔
      for (const ch of a.slice(1)) flags[ch] = true
    } else {
      positionals.push(a)
    }
  }

  return { raw, program, args, flags, positionals }
}
