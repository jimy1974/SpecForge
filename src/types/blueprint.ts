export interface TechChoice {
  name: string;
  version?: string;
  rationale: string;
  alternatives_considered?: string[];
}

export interface TechStack {
  frontend: TechChoice[];
  backend: TechChoice[];
  database: TechChoice[];
  infrastructure: TechChoice[];
  third_party_services: TechChoice[];
}

export interface DbColumn {
  name: string;
  type: string;
  nullable: boolean;
  default?: string;
  references?: string;
  notes?: string;
}

export interface DbTable {
  name: string;
  description: string;
  columns: DbColumn[];
  indexes: string[];
  rls_policies: string[];
}

export interface ComponentDef {
  name: string;
  path: string;
  type: 'page' | 'layout' | 'feature' | 'shared' | 'ui';
  description: string;
  props?: { name: string; type: string; required: boolean }[];
  dependencies?: string[];
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  auth_required: boolean;
  request_body?: string;
  response_body?: string;
  notes?: string;
}

export interface UserFlow {
  name: string;
  steps: string[];
  happy_path: boolean;
}

export interface Risk {
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  likelihood: 'low' | 'medium' | 'high';
  description: string;
  mitigation: string;
}

export interface Milestone {
  week: number;
  title: string;
  deliverables: string[];
}

export interface Blueprint {
  meta: {
    title: string;
    one_liner: string;
    problem_statement: string;
    target_users: string[];
    core_value_proposition: string;
    mvp_scope_note: string;
  };
  tech_stack: TechStack;
  data_model: {
    tables: DbTable[];
    er_summary: string;
  };
  api_endpoints: ApiEndpoint[];
  component_architecture: {
    components: ComponentDef[];
    state_management: string;
    data_fetching_strategy: string;
  };
  ux: {
    core_user_flows: UserFlow[];
    key_screens: { name: string; description: string; key_elements: string[] }[];
    design_decisions: string[];
  };
  deployment: {
    platform: string;
    environment_variables: { name: string; description: string; secret: boolean }[];
    ci_cd: string;
    monitoring: string;
  };
  risks: Risk[];
  scaling_strategy: {
    initial_capacity: string;
    bottlenecks: string[];
    scaling_triggers: string[];
    caching_strategy: string;
  };
  roadmap: {
    total_weeks: number;
    milestones: Milestone[];
    critical_path: string[];
  };
  debate_summary: {
    consensus_state: string;
    key_decisions: string[];
    open_questions: string[];
    agent_positions: Record<string, string>;
  };
}
