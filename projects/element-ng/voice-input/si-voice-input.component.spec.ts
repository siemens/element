/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { inputBinding, outputBinding, signal, twoWayBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { onTestFinished } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { SiVoiceInputComponent } from './si-voice-input.component';
import {
  VoiceInputRecognition,
  VoiceInputResultEvent,
  VoiceInputWaveformMode
} from './si-voice-input.model';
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

  it('renders the waveform while listening only when enabled and hides it when ended', async () => {
    const waveform = signal<VoiceInputWaveformMode>('none');
    const fixture = TestBed.createComponent(SiVoiceInputComponent, {
      bindings: [inputBinding('waveform', waveform)]
    });
    await fixture.whenStable();

    fixture.componentInstance.start();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('si-voice-waveform')).toBeNull();

    waveform.set('simulated');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('si-voice-waveform')).not.toBeNull();

    fixture.componentInstance.stop();
    recognition.onend?.();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('si-voice-waveform')).toBeNull();
  });

  it('waits for the recorder stream without requesting another microphone', async () => {
    using getUserMedia = vi
      .spyOn(navigator.mediaDevices, 'getUserMedia')
      .mockRejectedValue(new Error());
    using source = vi.spyOn(AudioContext.prototype, 'createMediaStreamSource');
    const stream = signal<MediaStream | null>(null);
    const fixture = TestBed.createComponent(SiVoiceInputComponent, {
      bindings: [
        inputBinding('waveform', () => 'microphone'),
        inputBinding('microphoneStream', stream)
      ]
    });
    await fixture.whenStable();
    fixture.componentInstance.start();
    await fixture.whenStable();
    expect(source).not.toHaveBeenCalled();

    const host = page.elementLocator(fixture.nativeElement);
    await expect.element(host.getByRole('status')).toHaveTextContent('Listening…');
    await expect.element(host.getByRole('button', { name: 'Stop dictation' })).toBeEnabled();

    const context = new AudioContext();
    onTestFinished(() => context.close());
    stream.set(context.createMediaStreamDestination().stream);
    await fixture.whenStable();
    expect(source).toHaveBeenCalledExactlyOnceWith(stream());
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it('requests microphone metering only in microphone mode', async () => {
    using getUserMedia = vi
      .spyOn(navigator.mediaDevices, 'getUserMedia')
      .mockRejectedValue(new Error('denied'));

    const waveform = signal<VoiceInputWaveformMode>('simulated');
    const fixture = TestBed.createComponent(SiVoiceInputComponent, {
      bindings: [inputBinding('waveform', waveform)]
    });
    await fixture.whenStable();

    fixture.componentInstance.start();
    await fixture.whenStable();
    expect(getUserMedia).not.toHaveBeenCalled();

    waveform.set('microphone');
    await fixture.whenStable();
    expect(getUserMedia).toHaveBeenCalledExactlyOnceWith({ audio: true });
  });
});
