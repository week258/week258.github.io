// Created by 周隆鑫 · provenance seal: QA-OCEAN-ZLX-20261104-0/1

export const SITE = {
  name: "周隆鑫",
  role: "DATA QA / TOOL DESIGN",
  email: "", // 填写后首页自动出现邮件按钮
  links: [
    // { label: "GitHub", href: "https://github.com/your-name" }
  ]
};

export const PRODUCTS = [
  {
    id: "flowcrew",
    index: "01",
    title: "FlowCrew数据处理平台",
    subtitle: "Agent-agnostic 质量控制平面：从数据切片、并行质检到问题回查，形成可验证、可恢复的完整闭环",
    summary: "面向复杂知识工作的 multi-agent 编排平台：普通与专家双模式调度、隔离执行、证据级验收、异常续跑，任务能力由 Skill 定义。",
    tags: ["multi-agent", "Agent 调度", "证据级验收", "可恢复执行"],
    href: "works/flowcrew.html",
    status: "CASE STUDY",
    cta: "查看作品",
    ghost: "flowcrew",
    highlights: [
      {
        num: "01",
        title: "流程设计",
        text: "把数据切片、并行质检、问题回查与批次洞察串成同一条可追踪生产线。"
      },
      {
        num: "02",
        title: "工程实现",
        text: "编排、执行、证据与可观测四层贯通，Agent 与模型 API 均可插拔。"
      },
      {
        num: "03",
        title: "提质增效",
        text: "普通模式以 1–30 路并发换吞吐，专家模式以双 Agent 复核换精度。"
      }
    ]
  },
  {
    id: "relyth",
    index: "02",
    title: "Relyth 数据质检 Agent",
    subtitle: "ReAct 范式的数据质检专员：规则优先、受限取证、证据可复核",
    summary: "本地部署的数据质检 Agent。确定性规则负责可复现的硬检查，受限 ReAct 负责语义取证，评分与结论由代码完成。",
    tags: ["ReAct", "Evidence Grounding", "确定性评分"],
    href: "works/relyth.html",
    status: "CASE STUDY",
    cta: "查看作品",
    ghost: "relyth",
    highlights: [
      {
        num: "01",
        title: "受限 ReAct",
        text: "模型只在白名单工具中取证，每两条规则一个子循环，56 步内强制收口。"
      },
      {
        num: "02",
        title: "证据闭环",
        text: "所有结论必须引用 EvidenceRegistry 中真实可见的 evidence_id，来源与原文由代码解析。"
      },
      {
        num: "03",
        title: "可复核交付",
        text: "确定性评分与精细化质检结果由代码生成，失败可分片恢复，全程可审计。"
      }
    ]
  }
];
