/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Locator, page, userEvent } from 'vitest/browser';

import { SiVoiceInputDirective } from './si-voice-input.directive';
import { VoiceInputRecognition, VoiceInputResultEvent } from './si-voice-input.model';
import { SiVoiceInputProvider } from './si-voice-input.provider';

class RecognitionMock implements VoiceInputRecognition {
  continuous = false;
  interimResults = false;
  lang = '';
  onend: (() => void) | null = null;
  onresult: ((event: VoiceInputResultEvent) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
}

@Component({
  imports: [SiVoiceInputDirective],
  template: `<button
    type="button"
    siVoiceInput
    continuous
    [disabled]="disabled()"
    [lang]="lang()"
    [(value)]="value"
    (listeningChange)="changes($event)"
    (completed)="completions($event)"
    (errorOccurred)="errors($event)"
    >Dictate</button
  >`
})
class TestHostComponent {
  readonly value = signal('Existing draft');
  readonly disabled = signal(false);
  readonly lang = signal('');
  readonly changes = vi.fn();
  readonly completions = vi.fn();
  readonly errors = vi.fn();
}

describe('SiVoiceInputDirective', () => {
  let recognition!: RecognitionMock;
  let create: ReturnType<typeof vi.fn<() => VoiceInputRecognition | undefined>>;

  beforeEach(() => {
    create = vi.fn(() => (recognition = new RecognitionMock()));
    TestBed.configureTestingModule({
      providers: [{ provide: SiVoiceInputProvider, useValue: { supported: true, create } }]
    });
  });

  const setup = async (): Promise<{
    fixture: ComponentFixture<TestHostComponent>;
    button: Locator;
    voiceInput: SiVoiceInputDirective;
    host: TestHostComponent;
  }> => {
    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    const button = page.elementLocator(fixture.nativeElement).getByRole('button');
    const voiceInput: SiVoiceInputDirective = fixture.debugElement
      .query(By.directive(SiVoiceInputDirective))
      .injector.get(SiVoiceInputDirective);
    return { fixture, button, voiceInput, host: fixture.componentInstance };
  };

  it('reflects whether recognition is active', async () => {
    const { fixture, button } = await setup();
    await userEvent.click(button);
    await fixture.whenStable();
    await expect.element(button).toHaveAttribute('aria-pressed', 'true');
    recognition.onend?.();
    await fixture.whenStable();
    await expect.element(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('configures the provider for continuous interim results in the requested language', async () => {
    const { fixture, button, host } = await setup();
    host.lang.set('de-DE');
    await fixture.whenStable();
    await userEvent.click(button);
    expect(recognition).toMatchObject({ continuous: true, interimResults: true, lang: 'de-DE' });
  });

  it('replaces interim results and retains the final transcript', async () => {
    const { fixture, button, host } = await setup();
    await userEvent.click(button);
    recognition.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'Hello' } }] });
    recognition.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'Hello world' } }] });
    await fixture.whenStable();
    expect(host.value()).toBe('Existing draft Hello world');
    await userEvent.click(button);
    recognition.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'Hello world.' } }] });
    recognition.onend?.();
    await fixture.whenStable();
    expect(host.value()).toBe('Existing draft Hello world.');
  });

  it('stays active after stopping until the provider ends the attempt', async () => {
    const { fixture, button, host } = await setup();
    expect(host.changes).not.toHaveBeenCalled();
    await userEvent.click(button);
    await fixture.whenStable();
    expect(host.changes).toHaveBeenCalledExactlyOnceWith(true);
    recognition.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'Hello' } }] });
    await userEvent.click(button);
    await fixture.whenStable();
    expect(recognition.stop).toHaveBeenCalledOnce();
    expect(host.changes).not.toHaveBeenCalledWith(false);
    recognition.onend?.();
    await fixture.whenStable();
    expect(host.changes.mock.calls).toEqual([[true], [false]]);
    expect(host.completions).toHaveBeenCalledExactlyOnceWith('Hello');
  });

  it('keeps recognized text on error, skips completed, and allows retry after denial', async () => {
    const { fixture, button, host } = await setup();
    await userEvent.click(button);
    recognition.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'Draft addition' } }] });
    recognition.onerror?.({ error: 'not-allowed' });
    await fixture.whenStable();
    expect(host.value()).toBe('Existing draft Draft addition');
    expect(host.errors).toHaveBeenCalledWith('not-allowed');
    expect(host.completions).not.toHaveBeenCalled();

    await userEvent.click(button);
    expect(create).toHaveBeenCalledTimes(2);
    expect(recognition.start).toHaveBeenCalledOnce();
  });

  it('allows restarting synchronously from an errorOccurred listener without duplicate listeningChange emissions', async () => {
    const { fixture, button, voiceInput, host } = await setup();
    host.errors.mockImplementationOnce(() => voiceInput.start());

    await userEvent.click(button);
    await fixture.whenStable();
    recognition.onerror?.({ error: 'network' });
    await fixture.whenStable();

    expect(create).toHaveBeenCalledTimes(2);
    expect(recognition.start).toHaveBeenCalledOnce();
    expect(host.changes.mock.calls).toEqual([[true]]);
    await expect.element(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not emit listeningChange when start fails synchronously', async () => {
    const { fixture, button, host } = await setup();
    create.mockImplementationOnce(() => {
      recognition = new RecognitionMock();
      recognition.start.mockImplementationOnce(() => {
        throw new Error('boom');
      });
      return recognition;
    });

    await userEvent.click(button);
    await fixture.whenStable();

    expect(host.changes).not.toHaveBeenCalled();
    expect(host.errors).toHaveBeenCalledWith('unknown');
  });

  it('aborts recognition if a consumer cancels from listeningChange', async () => {
    const { fixture, button, voiceInput, host } = await setup();
    host.changes.mockImplementation((listening: boolean) => listening && voiceInput.cancel());

    await userEvent.click(button);
    await fixture.whenStable();

    expect(recognition.abort).toHaveBeenCalledOnce();
    expect(host.changes.mock.calls).toEqual([[true], [false]]);
    expect(host.completions).not.toHaveBeenCalled();
  });

  it('ignores stale callbacks after cancellation', async () => {
    const { fixture, button, voiceInput, host } = await setup();
    await userEvent.click(button);
    const lateResult = recognition.onresult;
    const lateError = recognition.onerror;
    voiceInput.cancel();
    expect(host.completions).not.toHaveBeenCalled();
    host.value.set('Edited after cancel');
    lateResult?.({ results: [{ isFinal: true, 0: { transcript: 'stale' } }] });
    lateError?.({ error: 'not-allowed' });
    await fixture.whenStable();
    expect(host.value()).toBe('Edited after cancel');
    expect(host.errors).not.toHaveBeenCalled();
    expect(recognition.abort).toHaveBeenCalledOnce();
  });

  it('aborts recognition when disabled', async () => {
    const { fixture, button, host } = await setup();
    await userEvent.click(button);
    host.disabled.set(true);
    await fixture.whenStable();
    await expect.element(button).toBeDisabled();
    expect(recognition.abort).toHaveBeenCalledOnce();
  });

  it('aborts recognition when destroyed', async () => {
    const { fixture, button } = await setup();
    await userEvent.click(button);
    fixture.destroy();
    expect(recognition.abort).toHaveBeenCalledOnce();
  });

  it('disables the button and reports unknown when start is called while unsupported', async () => {
    TestBed.overrideProvider(SiVoiceInputProvider, {
      useValue: { supported: false, create: () => undefined }
    });
    const { button, voiceInput, host } = await setup();
    await expect.element(button).toBeDisabled();
    voiceInput.start();
    expect(host.errors).toHaveBeenCalledWith('unknown');
  });

  it('joins final and interim segments without duplicating the saved draft', async () => {
    const { fixture, button, voiceInput, host } = await setup();
    await userEvent.click(button);
    recognition.onresult?.({
      results: [
        { isFinal: true, 0: { transcript: ' Hello ' } },
        { isFinal: false, 0: { transcript: ' world ' } }
      ]
    });
    await fixture.whenStable();
    expect(host.value()).toBe('Existing draft Hello world');
    voiceInput.cancel();
    await fixture.whenStable();
    expect(host.value()).toBe('Existing draft');
    expect(host.completions).not.toHaveBeenCalled();
  });

  it.each(['completed', 'empty', 'cancelled', 'error'] as const)(
    'emits completed only on normal recognition end (%s)',
    async outcome => {
      const { fixture, button, voiceInput, host } = await setup();
      await userEvent.click(button);
      if (outcome !== 'empty') {
        recognition.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'Hello' } }] });
      }

      if (outcome === 'completed' || outcome === 'empty') {
        recognition.onend?.();
      } else if (outcome === 'cancelled') {
        voiceInput.cancel();
      } else {
        recognition.onerror?.({ error: 'network' });
      }
      await fixture.whenStable();

      const expectedCalls =
        outcome === 'completed' ? [['Hello']] : outcome === 'empty' ? [['']] : [];
      expect(host.completions.mock.calls).toEqual(expectedCalls);
    }
  );
});
