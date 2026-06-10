import { PageHeader, Section, H3 } from '@/components/Prose'
import CodeBlock from '@/components/CodeBlock'
import Callout from '@/components/Callout'

export default function SetupPage() {
  return (
    <div>
      <PageHeader
        index="02"
        title="安装与基础配置"
        lead="Git 是终端里的命令行工具，用各平台的「应用市场」安装；装好后先配置身份信息，再（可选）配 SSH 实现免密推送。"
      />

      <Section id="install" eyebrow="第一步" title="分平台安装">
        <p>Git 是终端工具，用各系统的包管理器安装即可：</p>
        <CodeBlock
          title="install.sh"
          code={`# Windows（任选其一）
winget install --id Git.Git -e          # 官方推荐
choco install git                        # Chocolatey
# 或到 https://git-scm.com/download/win 下载安装包

# macOS
brew install git                         # Homebrew
xcode-select --install                   # 或随 Xcode 命令行工具

# Linux
sudo apt install git        # Debian / Ubuntu
sudo dnf install git        # Fedora
sudo pacman -S git          # Arch

# 验证安装
git --version`}
        />
      </Section>

      <Section id="config" eyebrow="第二步" title="git config 配置">
        <p>
          Git 使用前必须配置身份信息（会写进每次 commit）。配置分 <code>--global</code>（当前用户所有仓库，写入
          <code>~/.gitconfig</code>）与 <code>--local</code>（仅当前仓库，写入 <code>.git/config</code>，优先级更高）。
        </p>
        <CodeBlock
          code={`# 必配：身份信息（会写进每次 commit）
git config --global user.name  "彭若涵"
git config --global user.email "runzhuozhai2026@gmail.com"

# 推荐
git config --global init.defaultBranch main      # 默认主分支名
git config --global core.editor "code --wait"    # 默认编辑器用 VS Code
git config --global color.ui auto                # 彩色输出
git config --global core.autocrlf input          # 换行符处理（mac/linux）`}
        />
        <Callout kind="info" title="优先级">
          <code>--local</code> &gt; <code>--global</code>。在某个仓库内做局部配置，可覆盖全局身份（常用于公司 / 个人仓库切换）。
        </Callout>
      </Section>

      <Section id="query" eyebrow="重点" title="如何查看已有配置">
        <p>排查「配置从哪来、被谁覆盖」时，这些查询指令最有用：</p>
        <CodeBlock
          code={`git config --list                 # 列出全部生效配置
git config --global --list        # 只看全局配置
git config user.name              # 查询单个值
git config --show-origin --list   # 看每条配置来自哪个文件（排查覆盖问题）
git config --global --edit        # 直接打开 ~/.gitconfig 编辑`}
        />
      </Section>

      <Section id="ssh" eyebrow="可选但推荐" title="SSH 配置（免密推送）">
        <p>配置 SSH 后，push / pull 不再需要每次输入账号密码：</p>
        <CodeBlock
          title="ssh-setup.sh"
          code={`# 1) 生成密钥（推荐 ed25519）
ssh-keygen -t ed25519 -C "you@example.com"
#    旧系统兼容：ssh-keygen -t rsa -b 4096 -C "you@example.com"

# 2) 启动 ssh-agent 并加入私钥
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# 3) 复制公钥，粘贴到 GitHub/GitLab → Settings → SSH Keys
cat ~/.ssh/id_ed25519.pub          # macOS 可用 pbcopy < ~/.ssh/id_ed25519.pub

# 4) 测试连通
ssh -T git@github.com              # 出现 "Hi <name>! ..." 即成功`}
        />
        <H3>多账号 / 多主机</H3>
        <p>可在 <code>~/.ssh/config</code> 里为不同身份配置不同 Host：</p>
        <CodeBlock
          title="~/.ssh/config"
          code={`Host github-work
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_work`}
        />
        <Callout kind="warning" title="私钥不外泄">
          只把 <code>.pub</code> 公钥粘贴到平台；私钥 <code>id_ed25519</code> 永远留在本地，不要上传或分享。
        </Callout>
      </Section>
    </div>
  )
}
