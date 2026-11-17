/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { inputBinding, outputBinding, signal, twoWayBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { page, userEvent } from 'vitest/browser';

import { SiVoiceInputComponent } from './si-voice-input.component';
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

describe('SiVoiceInputComponent', () => {
  let recognition!: RecognitionMock;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: SiVoiceInputProvider,
          useValue: { supported: true, create: () => (recognition = new RecognitionMock()) }
        }
      ]
    });
  });

  it('renders a standard dictation button with accessible labels and live status', async () => {
    const value = signal('');
    const listeningChange = vi.fn();
    const completed = vi.fn();
    const fixture = TestBed.createComponent(SiVoiceInputComponent, {
      bindings: [
        twoWayBinding('value', value),
        outputBinding('listeningChange', listeningChange),
        outputBinding('completed', completed)
      ]
    });
    await fixture.whenStable();

    const host = page.elementLocator(fixture.nativeElement);
    const startButton = host.getByRole('button', { name: 'Start dictation', exact: true });
    await expect.element(startButton).toBeInTheDocument();
    await expect.element(host.getByRole('status')).toHaveTextContent('');

    await userEvent.click(startButton);
    await fixture.whenStable();

    const stopButton = host.getByRole('button', { name: 'Stop dictation', exact: true });
    await expect.element(stopButton).toHaveAttribute('aria-pressed', 'true');
    await expect.element(host.getByRole('status')).toHaveTextContent('Listening…');
    expect(listeningChange).toHaveBeenCalledWith(true);

    recognition.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'Hello world' } }] });
    await userEvent.click(stopButton);
    recognition.onend?.();
    await fixture.whenStable();

    expect(value()).toBe('Hello world');
    expect(completed).toHaveBeenCalledExactlyOnceWith('Hello world');
    expect(listeningChange.mock.calls).toEqual([[true], [false]]);
    await expect.element(startButton).toHaveAttribute('aria-pressed', 'false');
    await expect.element(host.getByRole('status')).toHaveTextContent('');
  });

  it('forwards configuration inputs and imperative controls to the underlying directive', async () => {
    const value = signal('Draft');
    const lang = signal('de-DE');
    const continuous = signal(true);
    const fixture = TestBed.createComponent(SiVoiceInputComponent, {
      bindings: [
        twoWayBinding('value', value),
        inputBinding('lang', lang),
        inputBinding('continuous', continuous)
      ]
    });
    await fixture.whenStable();

    fixture.componentInstance.start();
    expect(recognition).toMatchObject({ continuous: true, lang: 'de-DE' });
    recognition.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'interim' } }] });
    await fixture.whenStable();
    expect(value()).toBe('Draft interim');

    fixture.componentInstance.cancel();
    await fixture.whenStable();
    expect(recognition.abort).toHaveBeenCalledOnce();
    expect(value()).toBe('Draft');
  });

  it('disables the button when unsupported', async () => {
    TestBed.overrideProvider(SiVoiceInputProvider, {
      useValue: { supported: false, create: () => undefined }
    });
    const fixture = TestBed.createComponent(SiVoiceInputComponent);
    await fixture.whenStable();

    const host = page.elementLocator(fixture.nativeElement);
    await expect.element(host.getByRole('button', { name: 'Start dictation' })).toBeDisabled();
  });
});
