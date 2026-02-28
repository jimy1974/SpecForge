'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExportToolbar } from './export-toolbar';
import { BlueprintSchema, type BlueprintData } from '@/lib/blueprint/schema';
import { cn } from '@/lib/utils';

interface BlueprintShellProps {
  sessionId: string;
  jsonContent: Record<string, unknown> | null;
  markdownContent: string | null;
  ideaText: string;
}

export function BlueprintShell({ sessionId, jsonContent, markdownContent, ideaText }: BlueprintShellProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  let blueprint: BlueprintData | null = null;
  if (jsonContent) {
    const result = BlueprintSchema.safeParse(jsonContent);
    if (result.success) blueprint = result.data;
  }

  if (!blueprint) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Blueprint</h1>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <pre className="text-zinc-300 text-sm whitespace-pre-wrap font-mono">
            {markdownContent ?? 'No blueprint content available.'}
          </pre>
        </div>
      </div>
    );
  }

  const sections = [
    { id: 'meta', label: 'Overview', icon: '📋' },
    { id: 'tech-stack', label: 'Tech Stack', icon: '⚙️' },
    { id: 'data-model', label: 'Data Model', icon: '🗄️' },
    { id: 'api', label: 'API Endpoints', icon: '🔌' },
    { id: 'components', label: 'Components', icon: '🧩' },
    { id: 'ux', label: 'UX & Flows', icon: '✏️' },
    { id: 'deployment', label: 'Deployment', icon: '🚀' },
    { id: 'risks', label: 'Risks', icon: '⚠️' },
    { id: 'scaling', label: 'Scaling', icon: '📈' },
    { id: 'roadmap', label: 'Roadmap', icon: '🗺️' },
    { id: 'debate', label: 'Debate Summary', icon: '💬' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
      {/* Left sticky TOC */}
      <aside className="w-44 shrink-0 hidden lg:block">
        <nav className="sticky top-20 space-y-0.5">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">Sections</p>
          {sections.map(s => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={() => setActiveSection(s.id)}
              className={cn(
                'flex items-center gap-2 text-sm px-2 py-1.5 rounded-lg transition-colors',
                activeSection === s.id
                  ? 'text-white bg-zinc-800'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
              )}
            >
              <span className="text-base">{s.icon}</span>
              <span>{s.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-white">{blueprint.meta.title}</h1>
            <p className="text-zinc-400 mt-1 italic">{blueprint.meta.one_liner}</p>
          </div>
          <ExportToolbar sessionId={sessionId} blueprint={blueprint} />
        </div>

        <Section id="meta" title="Overview" icon="📋">
          <InfoGrid items={[
            { label: 'Problem', value: blueprint.meta.problem_statement },
            { label: 'Value Prop', value: blueprint.meta.core_value_proposition },
            { label: 'MVP Scope', value: blueprint.meta.mvp_scope_note },
            { label: 'Target Users', value: blueprint.meta.target_users.join(', ') },
          ]} />
        </Section>

        <Section id="tech-stack" title="Tech Stack" icon="⚙️">
          <div className="space-y-4">
            {(['frontend', 'backend', 'database', 'infrastructure', 'third_party_services'] as const).map(layer => {
              const items = blueprint!.tech_stack[layer];
              if (!items?.length) return null;
              return (
                <div key={layer}>
                  <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
                    {layer.replace('_', ' ')}
                  </p>
                  <div className="grid gap-2">
                    {items.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 bg-zinc-900 rounded-lg px-3 py-2.5">
                        <span className="font-semibold text-white text-sm min-w-[100px]">{item.name}</span>
                        {item.version && <span className="text-xs text-zinc-500 mt-0.5">v{item.version}</span>}
                        <span className="text-zinc-400 text-sm flex-1">{item.rationale}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        <Section id="data-model" title="Data Model" icon="🗄️">
          <p className="text-zinc-400 text-sm mb-4">{blueprint.data_model.er_summary}</p>
          <div className="space-y-4">
            {blueprint.data_model.tables.map((table, i) => (
              <div key={i} className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <span className="font-mono font-semibold text-white text-sm">{table.name}</span>
                  <span className="text-xs text-zinc-500">{table.description}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800">
                        <th className="text-left px-4 py-2 text-zinc-500 font-medium">Column</th>
                        <th className="text-left px-4 py-2 text-zinc-500 font-medium">Type</th>
                        <th className="text-left px-4 py-2 text-zinc-500 font-medium">Nullable</th>
                        <th className="text-left px-4 py-2 text-zinc-500 font-medium">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {table.columns.map((col, j) => (
                        <tr key={j} className="border-b border-zinc-800/50">
                          <td className="px-4 py-2 font-mono text-zinc-200">{col.name}</td>
                          <td className="px-4 py-2 text-amber-400 font-mono">{col.type}</td>
                          <td className="px-4 py-2 text-zinc-500">{col.nullable ? 'yes' : 'no'}</td>
                          <td className="px-4 py-2 text-zinc-500">
                            {col.references ? `→ ${col.references}` : ''}{col.notes ?? ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="api" title="API Endpoints" icon="🔌">
          <div className="space-y-2">
            {blueprint.api_endpoints.map((ep, i) => (
              <div key={i} className="flex items-start gap-3 bg-zinc-900 rounded-lg px-3 py-2.5">
                <MethodBadge method={ep.method} />
                <span className="font-mono text-sm text-zinc-300 min-w-[160px]">{ep.path}</span>
                <span className="text-zinc-400 text-sm flex-1">{ep.description}</span>
                {ep.auth_required && (
                  <span className="text-xs text-amber-400 shrink-0">🔒 auth</span>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section id="components" title="Component Architecture" icon="🧩">
          <p className="text-zinc-400 text-sm mb-3">{blueprint.component_architecture.state_management}</p>
          <p className="text-zinc-400 text-sm mb-4">{blueprint.component_architecture.data_fetching_strategy}</p>
          <div className="space-y-1.5">
            {blueprint.component_architecture.components.map((comp, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono shrink-0 mt-0.5">
                  {comp.type}
                </span>
                <span className="font-semibold text-white">{comp.name}</span>
                <span className="text-zinc-500 text-xs mt-0.5 font-mono">{comp.path}</span>
                <span className="text-zinc-400 flex-1">{comp.description}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="ux" title="UX & User Flows" icon="✏️">
          <div className="space-y-4">
            {blueprint.ux.core_user_flows.map((flow, i) => (
              <div key={i} className="bg-zinc-900 rounded-xl border border-zinc-800 px-4 py-3">
                <p className="font-semibold text-white text-sm mb-2">
                  {flow.name}
                  {flow.happy_path && <span className="ml-2 text-xs text-emerald-400">✓ happy path</span>}
                </p>
                <ol className="space-y-1">
                  {flow.steps.map((step, j) => (
                    <li key={j} className="text-zinc-400 text-sm flex gap-2">
                      <span className="text-zinc-600 shrink-0">{j + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </Section>

        <Section id="deployment" title="Deployment" icon="🚀">
          <InfoGrid items={[
            { label: 'Platform', value: blueprint.deployment.platform },
            { label: 'CI/CD', value: blueprint.deployment.ci_cd },
            { label: 'Monitoring', value: blueprint.deployment.monitoring },
          ]} />
          <div className="mt-4">
            <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
              Environment Variables
            </p>
            <div className="space-y-1.5">
              {blueprint.deployment.environment_variables.map((ev, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <code className="text-amber-400 font-mono text-xs bg-zinc-900 px-2 py-0.5 rounded">
                    {ev.name}
                  </code>
                  <span className="text-zinc-400 flex-1">{ev.description}</span>
                  {ev.secret && <span className="text-xs text-red-400">🔒 secret</span>}
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section id="risks" title="Risk Assessment" icon="⚠️">
          <div className="space-y-2">
            {blueprint.risks.map((risk, i) => (
              <div key={i} className="bg-zinc-900 rounded-lg border border-zinc-800 px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <SeverityBadge severity={risk.severity} />
                  <span className="font-semibold text-white text-sm">{risk.title}</span>
                </div>
                <p className="text-zinc-400 text-sm mb-2">{risk.description}</p>
                <p className="text-xs text-zinc-500">
                  <span className="text-zinc-400">Mitigation:</span> {risk.mitigation}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="scaling" title="Scaling Strategy" icon="📈">
          <InfoGrid items={[
            { label: 'Initial Capacity', value: blueprint.scaling_strategy.initial_capacity },
            { label: 'Caching', value: blueprint.scaling_strategy.caching_strategy },
          ]} />
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Bottlenecks</p>
              <ul className="space-y-1">
                {blueprint.scaling_strategy.bottlenecks.map((b, i) => (
                  <li key={i} className="text-zinc-400 text-sm flex gap-2"><span className="text-red-400">•</span>{b}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Scaling Triggers</p>
              <ul className="space-y-1">
                {blueprint.scaling_strategy.scaling_triggers.map((t, i) => (
                  <li key={i} className="text-zinc-400 text-sm flex gap-2"><span className="text-emerald-400">•</span>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <Section id="roadmap" title="Implementation Roadmap" icon="🗺️">
          <div className="space-y-3">
            {blueprint.roadmap.milestones.map((m, i) => (
              <div key={i} className="flex gap-4">
                <div className="shrink-0 w-14 text-right">
                  <span className="text-xs font-bold text-violet-400">Wk {m.week}</span>
                </div>
                <div className="flex-1 bg-zinc-900 rounded-lg border border-zinc-800 px-3 py-2.5">
                  <p className="font-semibold text-white text-sm mb-1">{m.title}</p>
                  <ul className="space-y-0.5">
                    {m.deliverables.map((d, j) => (
                      <li key={j} className="text-zinc-400 text-xs flex gap-1.5">
                        <span className="text-zinc-600">—</span>{d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="debate" title="Debate Summary" icon="💬">
          <div className="space-y-4">
            {blueprint.debate_summary.key_decisions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Key Decisions</p>
                <ul className="space-y-1.5">
                  {blueprint.debate_summary.key_decisions.map((d, i) => (
                    <li key={i} className="text-zinc-300 text-sm flex gap-2">
                      <span className="text-emerald-400 shrink-0">✓</span>{d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {blueprint.debate_summary.open_questions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Open Questions</p>
                <ul className="space-y-1.5">
                  {blueprint.debate_summary.open_questions.map((q, i) => (
                    <li key={i} className="text-zinc-300 text-sm flex gap-2">
                      <span className="text-amber-400 shrink-0">?</span>{q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Object.keys(blueprint.debate_summary.agent_positions).length > 0 && (
              <div>
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Agent Positions</p>
                <div className="space-y-2">
                  {Object.entries(blueprint.debate_summary.agent_positions).map(([agent, position]) => (
                    <div key={agent} className="bg-zinc-900 rounded-lg px-3 py-2 text-sm">
                      <span className="font-semibold text-white mr-2">{agent}:</span>
                      <span className="text-zinc-400">{position}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Section>
      </div>
    </div>
  );
}

// Helper sub-components

function Section({ id, title, icon, children }: {
  id: string; title: string; icon: string; children: React.ReactNode;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-zinc-900/40 border border-zinc-800 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h2 className="font-semibold text-white">{title}</h2>
      </div>
      <div className="px-5 py-4">{children}</div>
    </motion.section>
  );
}

function InfoGrid({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i}>
          <p className="text-xs font-medium text-zinc-500 mb-0.5">{item.label}</p>
          <p className="text-zinc-300 text-sm">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: 'text-emerald-400 bg-emerald-500/10',
    POST: 'text-blue-400 bg-blue-500/10',
    PUT: 'text-amber-400 bg-amber-500/10',
    PATCH: 'text-amber-400 bg-amber-500/10',
    DELETE: 'text-red-400 bg-red-500/10',
  };
  return (
    <span className={cn('font-mono text-xs font-bold px-1.5 py-0.5 rounded', colors[method] ?? 'text-zinc-400')}>
      {method}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const styles: Record<string, string> = {
    critical: 'bg-red-500/20 text-red-400',
    high: 'bg-orange-500/20 text-orange-400',
    medium: 'bg-amber-500/20 text-amber-400',
    low: 'bg-zinc-700 text-zinc-400',
  };
  return (
    <span className={cn('text-xs px-1.5 py-0.5 rounded font-medium capitalize', styles[severity] ?? 'bg-zinc-700 text-zinc-400')}>
      {severity}
    </span>
  );
}
