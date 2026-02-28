import type { BlueprintData } from './schema';

export function blueprintToMarkdown(bp: BlueprintData): string {
  const lines: string[] = [];

  // Header
  lines.push(`# ${bp.meta.title}`);
  lines.push('');
  lines.push(`> ${bp.meta.one_liner}`);
  lines.push('');

  // Meta
  lines.push('## Problem Statement');
  lines.push(bp.meta.problem_statement);
  lines.push('');
  lines.push('## Target Users');
  bp.meta.target_users.forEach(u => lines.push(`- ${u}`));
  lines.push('');
  lines.push('## Core Value Proposition');
  lines.push(bp.meta.core_value_proposition);
  lines.push('');
  lines.push('## MVP Scope');
  lines.push(bp.meta.mvp_scope_note);
  lines.push('');

  // Tech Stack
  lines.push('## Tech Stack');
  lines.push('');
  const stackSections: [string, keyof typeof bp.tech_stack][] = [
    ['Frontend', 'frontend'],
    ['Backend', 'backend'],
    ['Database', 'database'],
    ['Infrastructure', 'infrastructure'],
    ['Third-Party Services', 'third_party_services'],
  ];
  stackSections.forEach(([label, key]) => {
    const items = bp.tech_stack[key];
    if (items.length === 0) return;
    lines.push(`### ${label}`);
    lines.push('| Technology | Version | Rationale |');
    lines.push('|---|---|---|');
    items.forEach(item => {
      lines.push(`| **${item.name}** | ${item.version ?? '—'} | ${item.rationale} |`);
    });
    lines.push('');
  });

  // Data Model
  lines.push('## Data Model');
  lines.push('');
  lines.push(bp.data_model.er_summary);
  lines.push('');
  bp.data_model.tables.forEach(table => {
    lines.push(`### ${table.name}`);
    lines.push(table.description);
    lines.push('');
    lines.push('| Column | Type | Nullable | Notes |');
    lines.push('|---|---|---|---|');
    table.columns.forEach(col => {
      const notes = [col.references ? `→ ${col.references}` : '', col.notes ?? ''].filter(Boolean).join(' ');
      lines.push(`| ${col.name} | \`${col.type}\` | ${col.nullable ? 'yes' : 'no'} | ${notes || '—'} |`);
    });
    lines.push('');
    if (table.indexes.length > 0) {
      lines.push('**Indexes:** ' + table.indexes.join(', '));
      lines.push('');
    }
    if (table.rls_policies.length > 0) {
      lines.push('**RLS Policies:**');
      table.rls_policies.forEach(p => lines.push(`- ${p}`));
      lines.push('');
    }
  });

  // API Endpoints
  lines.push('## API Endpoints');
  lines.push('');
  lines.push('| Method | Path | Auth | Description |');
  lines.push('|---|---|---|---|');
  bp.api_endpoints.forEach(ep => {
    lines.push(`| \`${ep.method}\` | \`${ep.path}\` | ${ep.auth_required ? '✓' : '—'} | ${ep.description} |`);
  });
  lines.push('');

  // Component Architecture
  lines.push('## Component Architecture');
  lines.push('');
  lines.push(bp.component_architecture.state_management);
  lines.push('');
  lines.push('**Data Fetching:** ' + bp.component_architecture.data_fetching_strategy);
  lines.push('');
  const componentsByType = bp.component_architecture.components.reduce((acc, c) => {
    if (!acc[c.type]) acc[c.type] = [];
    acc[c.type].push(c);
    return acc;
  }, {} as Record<string, typeof bp.component_architecture.components>);
  Object.entries(componentsByType).forEach(([type, comps]) => {
    lines.push(`### ${type.charAt(0).toUpperCase() + type.slice(1)} Components`);
    comps.forEach(c => lines.push(`- **${c.name}** (\`${c.path}\`) — ${c.description}`));
    lines.push('');
  });

  // UX
  lines.push('## Core User Flows');
  lines.push('');
  bp.ux.core_user_flows.forEach(flow => {
    lines.push(`### ${flow.name}${flow.happy_path ? ' ✓' : ''}`);
    flow.steps.forEach((step, i) => lines.push(`${i + 1}. ${step}`));
    lines.push('');
  });

  lines.push('## Key Screens');
  lines.push('');
  bp.ux.key_screens.forEach(screen => {
    lines.push(`### ${screen.name}`);
    lines.push(screen.description);
    screen.key_elements.forEach(el => lines.push(`- ${el}`));
    lines.push('');
  });

  if (bp.ux.design_decisions.length > 0) {
    lines.push('## Design Decisions');
    bp.ux.design_decisions.forEach(d => lines.push(`- ${d}`));
    lines.push('');
  }

  // Deployment
  lines.push('## Deployment');
  lines.push('');
  lines.push(`**Platform:** ${bp.deployment.platform}`);
  lines.push(`**CI/CD:** ${bp.deployment.ci_cd}`);
  lines.push(`**Monitoring:** ${bp.deployment.monitoring}`);
  lines.push('');
  lines.push('**Environment Variables:**');
  lines.push('');
  lines.push('| Variable | Description | Secret |');
  lines.push('|---|---|---|');
  bp.deployment.environment_variables.forEach(ev => {
    lines.push(`| \`${ev.name}\` | ${ev.description} | ${ev.secret ? '🔒' : '—'} |`);
  });
  lines.push('');

  // Risks
  lines.push('## Risk Assessment');
  lines.push('');
  lines.push('| Risk | Severity | Likelihood | Mitigation |');
  lines.push('|---|---|---|---|');
  bp.risks.forEach(risk => {
    const sev = risk.severity === 'critical' ? '🔴 Critical' :
                risk.severity === 'high' ? '🟠 High' :
                risk.severity === 'medium' ? '🟡 Medium' : '🟢 Low';
    const lik = risk.likelihood === 'high' ? '🔴 High' :
                risk.likelihood === 'medium' ? '🟡 Medium' : '🟢 Low';
    lines.push(`| **${risk.title}** | ${sev} | ${lik} | ${risk.mitigation} |`);
  });
  lines.push('');

  // Scaling
  lines.push('## Scaling Strategy');
  lines.push('');
  lines.push(`**Initial Capacity:** ${bp.scaling_strategy.initial_capacity}`);
  lines.push('');
  if (bp.scaling_strategy.bottlenecks.length > 0) {
    lines.push('**Bottlenecks:**');
    bp.scaling_strategy.bottlenecks.forEach(b => lines.push(`- ${b}`));
    lines.push('');
  }
  if (bp.scaling_strategy.scaling_triggers.length > 0) {
    lines.push('**Scaling Triggers:**');
    bp.scaling_strategy.scaling_triggers.forEach(t => lines.push(`- ${t}`));
    lines.push('');
  }
  lines.push(`**Caching:** ${bp.scaling_strategy.caching_strategy}`);
  lines.push('');

  // Roadmap
  lines.push('## Implementation Roadmap');
  lines.push('');
  bp.roadmap.milestones.forEach(m => {
    lines.push(`### Week ${m.week}: ${m.title}`);
    m.deliverables.forEach(d => lines.push(`- ${d}`));
    lines.push('');
  });
  if (bp.roadmap.critical_path.length > 0) {
    lines.push('**Critical Path:**');
    bp.roadmap.critical_path.forEach(c => lines.push(`- ${c}`));
    lines.push('');
  }

  // Debate Summary
  lines.push('## Debate Summary');
  lines.push('');
  lines.push(`**Consensus:** ${bp.debate_summary.consensus_state}`);
  lines.push('');
  if (bp.debate_summary.key_decisions.length > 0) {
    lines.push('**Key Decisions:**');
    bp.debate_summary.key_decisions.forEach(d => lines.push(`- ${d}`));
    lines.push('');
  }
  if (bp.debate_summary.open_questions.length > 0) {
    lines.push('**Open Questions:**');
    bp.debate_summary.open_questions.forEach(q => lines.push(`- ${q}`));
    lines.push('');
  }
  if (Object.keys(bp.debate_summary.agent_positions).length > 0) {
    lines.push('**Agent Positions:**');
    Object.entries(bp.debate_summary.agent_positions).forEach(([agent, position]) => {
      lines.push(`- **${agent}:** ${position}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}
