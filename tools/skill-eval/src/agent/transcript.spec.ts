/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { describe, expect, it } from 'vitest';

import { transcriptFixture } from '../testing/transcript';
import { normalizeTranscript } from './transcript';

describe('OpenCode transcript normalization', () => {
  it('finds skill calls in intermediate turns and returns the final answer', () => {
    const response = normalizeTranscript(transcriptFixture());

    expect(response).toMatchObject({ output: 'Implemented', metadata: { toolCalls: 2 } });
    expect(response.metadata.skillCalls).toMatchObject([{ name: 'element', is_error: false }]);
  });

  it('counts reasoning and cached input once across the whole session', () => {
    const transcript = transcriptFixture();
    expect(normalizeTranscript(transcript)).toMatchObject({
      cost: 0.12,
      tokenUsage: {
        total: 165,
        prompt: 140,
        completion: 25,
        cached: 30,
        completionDetails: { reasoning: 5, cacheReadInputTokens: 30, cacheCreationInputTokens: 10 }
      },
      metadata: { tokens: transcript.info.tokens }
    });
  });

  it('preserves zero cost and usage without reasoning or caching', () => {
    const transcript = transcriptFixture();
    transcript.info.cost = 0;
    transcript.info.tokens = { input: 100, output: 20, reasoning: 0, cache: { read: 0, write: 0 } };

    expect(normalizeTranscript(transcript)).toMatchObject({
      cost: 0,
      tokenUsage: { total: 120, prompt: 100, completion: 20, cached: 0 }
    });
  });
});
