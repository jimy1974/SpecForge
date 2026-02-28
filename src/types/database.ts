export type SessionStatus = 'pending' | 'debating' | 'synthesizing' | 'complete' | 'error';
export type AgentRoleDB = 'pm' | 'architect' | 'ux' | 'db';
export type VoteDB = 'agree' | 'disagree' | 'abstain';

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  title: string;
  idea_text: string;
  status: SessionStatus;
  created_at: string;
  updated_at: string;
}

export interface DebateTurnDB {
  id: string;
  session_id: string;
  round_number: number;
  turn_number: number;
  agent_role: AgentRoleDB;
  content: string;
  vote: VoteDB | null;
  created_at: string;
}

export interface BlueprintDB {
  id: string;
  session_id: string;
  markdown_content: string | null;
  json_content: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}
