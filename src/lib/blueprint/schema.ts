import { z } from 'zod';

// Accepts either a plain string or { description: string } object
const flexString = z.preprocess(
  (val) => (typeof val === 'object' && val !== null && 'description' in val ? (val as Record<string, unknown>).description : val),
  z.string()
);

// Accepts string[], { description: string }[], or { decision: string, rationale?: string }[]
const flexStringArray = z.preprocess(
  (val) => {
    if (!Array.isArray(val)) return val;
    return val.map((item) => {
      if (typeof item === 'string') return item;
      if (typeof item === 'object' && item !== null) {
        const obj = item as Record<string, unknown>;
        if ('decision' in obj) return `${obj.decision}${obj.rationale ? ` — ${obj.rationale}` : ''}`;
        if ('description' in obj) return obj.description;
        return JSON.stringify(item);
      }
      return String(item);
    });
  },
  z.array(z.string())
);

// Accepts a string or an object (serialises to JSON string)
const flexBodyField = z.preprocess(
  (val) => (val === null || val === undefined ? undefined : typeof val === 'string' ? val : JSON.stringify(val)),
  z.string().optional()
);

// Lowercase enum coercion
function lowerEnum<T extends string>(values: [T, ...T[]]) {
  return z.preprocess(
    (val) => (typeof val === 'string' ? val.toLowerCase() : val),
    z.enum(values)
  );
}

const TechChoiceSchema = z.object({
  name: z.string(),
  version: z.string().nullish(),
  rationale: z.string(),
  alternatives_considered: z.array(z.string()).optional(),
});

const TechStackSchema = z.object({
  frontend: z.array(TechChoiceSchema),
  backend: z.array(TechChoiceSchema),
  database: z.array(TechChoiceSchema),
  infrastructure: z.array(TechChoiceSchema),
  third_party_services: z.array(TechChoiceSchema),
});

const DbColumnSchema = z.object({
  name: z.string(),
  type: z.string(),
  description: z.string().optional(),
  nullable: z.boolean().optional(),
  default: z.string().optional(),
  references: z.string().optional(),
  notes: z.string().optional(),
});

const DbTableSchema = z.object({
  name: z.string(),
  description: z.string(),
  columns: z.array(DbColumnSchema),
  indexes: z.array(z.string()),
  rls_policies: z.array(z.string()),
});

const ComponentSchema = z.object({
  name: z.string(),
  path: z.string(),
  type: z.string(), // relaxed from strict enum
  description: z.string(),
  props: z.array(z.object({
    name: z.string(),
    type: z.string(),
    required: z.boolean().optional(),
  })).optional(),
  dependencies: z.array(z.string()).optional(),
});

const ApiEndpointSchema = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  path: z.string(),
  description: z.string(),
  auth_required: z.boolean(),
  request_body: flexBodyField,
  response_body: flexBodyField,
  notes: z.preprocess(
    (val) => (Array.isArray(val) && val.length === 0 ? undefined : val),
    z.string().optional()
  ),
});

const UserFlowStepsPreprocess = z.preprocess(
  (val) => {
    if (!Array.isArray(val)) return val;
    return val.map((item) => {
      if (typeof item === 'string') return item;
      if (typeof item === 'object' && item !== null && 'description' in item) {
        return (item as Record<string, unknown>).description;
      }
      return String(item);
    });
  },
  z.array(z.string())
);

const UserFlowSchema = z.object({
  name: z.string(),
  steps: UserFlowStepsPreprocess,
  happy_path: z.preprocess(
    (val) => {
      if (typeof val === 'boolean') return val;
      if (Array.isArray(val)) return val.length > 0;
      return true;
    },
    z.boolean()
  ),
});

const RiskSchema = z.object({
  title: z.string(),
  severity: lowerEnum(['low', 'medium', 'high', 'critical']),
  likelihood: lowerEnum(['low', 'medium', 'high']),
  description: z.string(),
  mitigation: z.string(),
});

const MilestoneSchema = z.object({
  week: z.number(),
  title: z.string(),
  deliverables: flexStringArray,
});

export const BlueprintSchema = z.object({
  meta: z.object({
    title: z.string(),
    one_liner: z.string(),
    problem_statement: z.string(),
    target_users: z.array(z.string()),
    core_value_proposition: z.string(),
    mvp_scope_note: z.string(),
  }),
  tech_stack: TechStackSchema,
  data_model: z.object({
    tables: z.array(DbTableSchema),
    er_summary: z.string(),
  }),
  api_endpoints: z.array(ApiEndpointSchema),
  component_architecture: z.object({
    components: z.array(ComponentSchema),
    state_management: z.string(),
    data_fetching_strategy: z.string(),
  }),
  ux: z.object({
    core_user_flows: z.array(UserFlowSchema),
    key_screens: z.array(z.object({
      name: z.string(),
      description: z.string(),
      key_elements: flexStringArray,
    })),
    design_decisions: flexStringArray,
  }),
  deployment: z.object({
    platform: z.string(),
    environment_variables: z.array(z.object({
      name: z.string(),
      description: z.string(),
      secret: z.boolean(),
    })),
    ci_cd: z.string(),
    monitoring: z.string(),
  }),
  risks: z.array(RiskSchema),
  scaling_strategy: z.object({
    initial_capacity: z.string(),
    bottlenecks: flexStringArray,
    scaling_triggers: flexStringArray,
    caching_strategy: z.string(),
  }),
  roadmap: z.object({
    total_weeks: z.number(),
    milestones: z.array(MilestoneSchema),
    critical_path: flexStringArray,
  }),
  debate_summary: z.object({
    consensus_state: z.string(),
    key_decisions: flexStringArray,
    open_questions: flexStringArray,
    agent_positions: z.record(z.string(), z.string()),
  }),
});

export type BlueprintData = z.infer<typeof BlueprintSchema>;
