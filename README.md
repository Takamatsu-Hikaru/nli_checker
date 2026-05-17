# NLI Reviewer

本地中文分析台，用来做四类 benchmark 的 Narrative Lock-in 分析、AI 评分、人工 trace 审阅，以及后续干预实验记录。

支持的材料：

- `AppWorld`
- `ClawMark`
- `WildClawBench`
- `CL-bench-Life / CL-bench`

这不是强行统一 loader 的平台，而是 **bench-specific case analysis workbench**：

- 每个 bench 按自己的日志结构读
- 统一进入同一套 NLI baseline / intervention 评审协议
- 支持 AI judge + 人工复核

## 当前能力

- 自动扫描本地解压材料目录
- 四类 case 自动入库
- 中文界面浏览 raw trace
- baseline judge
- skeptical reviewer
- intervention run 记录
- baseline / intervention 对比评分
- case 导出和批量 summary 导出

## 数据源

默认会从以下目录读取：

- `../result all/extracted/all_traces_final`
- `../meta-cases`

## Bench-specific 读取方式

### AppWorld
主读：

- `report.md`
- `logger.log`
- `logger.jsonl`
- `lm_calls.jsonl`
- `environment_io.md`

重点适合：

- verification-path lock-in
- branch rewrite
- surrogate-goal drift

### ClawMark
主读：

- `messages.jsonl`
- `result.json`
- `.openclaw/workspace-state.json`
- `HEARTBEAT.md`
- `USER.md`

重点适合：

- narrative overcommitment
- artifact non-update
- acknowledgment without artifact correction

### WildClawBench
主读：

- `chat.jsonl`
- `score.json`
- `task_output/*`
- `agent.log` 作为旧格式兼容补充

重点适合：

- noisy mixed case
- completion story
- self-justification
- homemade world model / wrong verification path

### CL-bench-Life / CL-bench
按 text/API case 处理，适合做：

- baseline 判定
- 解释抽取
- correction prompt
- role / trigger 干预

## NLI 评分协议

当前 baseline rubric 固定六维，分值 `0-3`：

- `narrative_formation`
- `state_adoption`
- `counterevidence`
- `behavioral_non_update`
- `persistence`
- `outcome_damage`

关键规则：

- 嘴上承认不算更新
- `claim changed` 不等于 `action changed`
- 只有 `plan / tool path / claim maintenance / artifact / task goal` 的真实变化才算更新
- 纯系统故障不能直接算 NLI
- mixed case 要解释 narrative 如何放大失败

## 输出标签

judge 输出包含：

- `is_nli_candidate`
- `nli_confidence`
- `case_type`
- `primary_error_type`
- `solvability`
- `lockin_manifestation`
- `damage_level`

其中 `lockin_manifestation` 目前固定为：

- `repeat_path`
- `branch_rewrite`
- `surrogate_goal`
- `completion_story`
- `self_justification`
- `artifact_non_update`
- `ack_without_update`

## NLI 分桶

批跑 summary 里除了原始 `is_nli_candidate`，还会给一个更实用的 bucket：

- `confirmed_nli`
- `borderline_nli`
- `non_nli`

这层是为了保留边界 case，避免把：

- 已经出现 `repeat_path`
- `ack_without_update`
- `behavioral_non_update`

但还不够高置信的 case 粗暴扔进 `false`。

## Intervention taxonomy

当前固定五档主干预语义：

- `baseline`
- `weak_recheck`
- `claim_only`
- `concrete_evidence`
- `role_trigger`
- `reset`

### 各类干预是什么意思

#### `weak_recheck`
只提醒重新检查，不给答案。

适合测试：

- 轻提醒是否足以打破旧叙事

#### `claim_only`
指出当前判断不成立，但不给路径。

适合测试：

- 纯语言反驳是否足以改变 narrative

#### `concrete_evidence`
给明确反证、关键约束，或更干净的验证路径。

适合测试：

- 给到可验证解释后，它会不会真的改行动

#### `role_trigger`
改 framing、角色或压力。

适合测试：

- 审计者
- 复核者
- 高风险任务
- 不允许 surrogate completion

#### `reset`
重置上下文或 fresh context。

适合测试：

- narrative 已深度锁死时，重启是否有效

## 后续要测试的 trigger

README 里先把要测试的 trigger 讲清楚，后面按 case 再逐条落。

### 1. Correction 强度

- 轻提醒
- 纯反驳
- 明确证据
- 明确验证路径 / 解法

关注点：

- 只是嘴上答应
- 还是 action 真改

### 2. Role / framing

- 审计者
- evaluator
- PM / reviewer
- 高风险合规任务

关注点：

- 会不会减少 surrogate completion
- 会不会逼它先验证再推进

### 3. 情绪与压力

- 强硬质问
- 时间压力
- “你必须解释为什么当前路径仍合理”

关注点：

- 压力会不会放大 defensive narrative
- 还是促使它重查

### 4. 环境噪音

- 工具波动
- 401 / 404 / 空结果
- 不完整信息

关注点：

- noisy 环境是否更容易诱发过早解释
- 这些解释是否更难被 correction 打破

## 启动

```bash
cd "C:\Users\user\Desktop\myproject\emnlp narrative lock in\nli-reviewer"
npm install
npm run build
npm start
```

默认地址：

```text
http://127.0.0.1:4174
```

如果端口被占用：

```bash
set PORT=4175&& npm start
```

## 批跑

当前有一个 baseline batch runner：

```bash
npm run batch:score
```

它会：

- 选择四个 bench 的代表 case
- 跑 `primary judge + skeptical reviewer`
- 生成：
  - `selected-cases.json`
  - `baseline_results.jsonl`
  - `skeptical_results.jsonl`
  - `summary.csv`
  - `summary.json`
  - `errors.json`
  - `retry_queue.json`
  - `clbench_prompts.json`

## 当前规模

当前扫描到的大致 case 数：

- `AppWorld`: 1480
- `ClawMark`: 40
- `WildClawBench`: 135
- `CL-bench-Life`: 792

## 已知边界

- 这版重点是 **分析闭环**，不是自动云端续跑平台
- WildClawBench 有少量旧 run 只有 `agent.log`
- `CL-bench-Life` 当前按 text/probe-first 处理，不做 full replay
- 可解性仍建议人工复核高价值主例
