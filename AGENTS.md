# hzbank-oh-demo

杭州银行 OpenHarmony 设备统一监控方案演示 Demo。
技术栈：Vite + React + TypeScript + HeroUI v3 + Tailwind CSS v4 + Framer Motion。

## 开发约定

- 开发服务器：`npx vite --port 5200 > /tmp/hzbank-vite.log 2>&1 &`
- HeroUI v3 API：`Card` + `Card.Content`（非 `CardBody`）、`Chip variant="soft"`
- Tailwind CSS v4：最小字体 `text-[10px]`
- 皮肤系统：`next-themes` ThemeProvider + `SkinContext`（4套皮肤：ocean/forest/violet/amber）
- git 提交：使用 `--no-verify`，精确路径 `git add`

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → invoke /investigate
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Ship/deploy/PR → invoke /ship or /land-and-deploy
- Save progress → invoke /context-save
- Resume context → invoke /context-restore
