'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const EXAMPLES = [
  'A mobile app where dog owners can find and book verified dog walkers in their neighborhood, with GPS tracking and in-app payments.',
  'An AI-powered tool that reviews your resume against a job posting and tells you what to improve.',
  'A platform for indie musicians to sell direct-to-fan music subscriptions with exclusive content and early access.',
];

export default function NewSessionPage() {
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (idea.trim().length < 20) {
      setError('Please describe your idea in at least 20 characters.');
      return;
    }
    if (idea.trim().length > 2000) {
      setError('Keep your idea under 2000 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }

    // Auto-generate title from first sentence / 60 chars
    const title = idea.trim().split(/[.!?]/)[0].slice(0, 80).trim() || idea.trim().slice(0, 60);

    const { data: session, error: insertError } = await supabase
      .from('sessions')
      .insert({ user_id: user.id, title, idea_text: idea.trim() })
      .select()
      .single();

    if (insertError || !session) {
      setError('Failed to create session. Please try again.');
      setLoading(false);
      return;
    }

    router.push(`/session/${session.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Describe your idea</h1>
        <p className="text-zinc-400 text-sm mt-2">
          Be specific about what the product does, who it&apos;s for, and what problem it solves.
          The more detail, the better the debate.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Textarea
            value={idea}
            onChange={e => setIdea(e.target.value)}
            placeholder="e.g. A marketplace where freelance designers can sell icon packs and UI kits as digital downloads, with a subscription model for unlimited access..."
            className="min-h-40 bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 resize-none focus:ring-violet-500 focus:border-violet-500"
            maxLength={2000}
          />
          <div className="flex justify-between mt-1.5">
            <span className="text-xs text-zinc-600">Min 20 characters</span>
            <span className={`text-xs ${idea.length > 1800 ? 'text-amber-400' : 'text-zinc-600'}`}>
              {idea.length} / 2000
            </span>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        <Button
          type="submit"
          disabled={loading || idea.trim().length < 20}
          className="w-full bg-violet-600 hover:bg-violet-500 text-white h-11"
        >
          {loading ? 'Creating session…' : '⚡ Launch War Room'}
        </Button>
      </form>

      {/* Example ideas */}
      <div className="mt-10">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">Example ideas</p>
        <div className="space-y-2">
          {EXAMPLES.map((example, i) => (
            <button
              key={i}
              onClick={() => setIdea(example)}
              className="w-full text-left text-sm text-zinc-400 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-lg px-4 py-3 transition-colors"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
