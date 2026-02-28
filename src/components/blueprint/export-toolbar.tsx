'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { BlueprintData } from '@/lib/blueprint/schema';
import { blueprintToMarkdown } from '@/lib/blueprint/exporter';

interface ExportToolbarProps {
  sessionId: string;
  blueprint: BlueprintData | null;
}

export function ExportToolbar({ sessionId, blueprint }: ExportToolbarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    if (!blueprint) return;
    const md = blueprintToMarkdown(blueprint);
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    if (!blueprint) return;
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blueprint-${sessionId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = () => {
    if (!blueprint) return;
    const md = blueprintToMarkdown(blueprint);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blueprint-${sessionId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopyMarkdown}
        className="border-zinc-700 text-zinc-300 hover:text-white"
      >
        {copied ? '✓ Copied!' : 'Copy Markdown'}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownloadMarkdown}
        className="border-zinc-700 text-zinc-300 hover:text-white"
      >
        ↓ .md
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownloadJSON}
        className="border-zinc-700 text-zinc-300 hover:text-white"
      >
        ↓ .json
      </Button>
    </div>
  );
}
