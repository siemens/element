/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, DebugElement, inputBinding, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { SiChatContainerComponent } from './si-chat-container.component';

@Component({
  imports: [SiChatContainerComponent],
  template: `
    <si-chat-container colorVariant="base-0" noAutoScroll="false">
      <div class="test-message">Test message</div>
    </si-chat-container>
  `
})
class TestHostComponent {}

@Component({
  imports: [SiChatContainerComponent],
  template: `<si-chat-container noAutoScroll />`
})
class NoAutoScrollHostComponent {}

interface TestMessage {
  id: number;
  text: string;
  height?: number;
}

@Component({
  imports: [SiChatContainerComponent],
  template: `
    <div style="height: 200px; display: flex;" [style.width.px]="containerWidth()">
      <si-chat-container [noAutoScroll]="noAutoScroll()">
        @for (msg of messages(); track msg.id) {
          <div class="chat-msg" style="flex-shrink: 0;" [style.min-height.px]="msg.height ?? 60">
            {{ msg.text }}
          </div>
        }
      </si-chat-container>
    </div>
  `
})
class ScrollTestHostComponent {
  readonly containerWidth = signal(400);
  readonly noAutoScroll = signal<boolean | string>(false);
  readonly messages = signal<TestMessage[]>([
    { id: 1, text: 'Message 1' },
    { id: 2, text: 'Message 2' },
    { id: 3, text: 'Message 3' },
    { id: 4, text: 'Message 4' },
    { id: 5, text: 'Message 5' }
  ]);
}

describe('SiChatContainerComponent', () => {
  let fixture: ComponentFixture<SiChatContainerComponent>;
  let debugElement: DebugElement;
  let colorVariant: WritableSignal<string>;
  let noAutoScroll: WritableSignal<boolean>;

  beforeEach(() => {
    colorVariant = signal('base-0');
    noAutoScroll = signal(false);

    fixture = TestBed.createComponent(SiChatContainerComponent, {
      bindings: [
        inputBinding('colorVariant', colorVariant),
        inputBinding('noAutoScroll', noAutoScroll)
      ]
    });
    debugElement = fixture.debugElement;
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have default colorVariant of base-0', () => {
    expect(colorVariant()).toBe('base-0');
  });

  it('should have default noAutoScroll of false', () => {
    expect(noAutoScroll()).toBe(false);
  });

  it('should apply color variant class', async () => {
    colorVariant.set('base-1');
    await fixture.whenStable();

    expect(debugElement.nativeElement.className).toContain('base-1');
  });

  it('should render messages container', async () => {
    await fixture.whenStable();

    const messagesContainer = debugElement.query(By.css('.messages-container'));
    expect(messagesContainer).toBeTruthy();
  });

  it('should render chat input area', async () => {
    await fixture.whenStable();

    const inputArea = debugElement.query(By.css('.chat-input-area'));
    expect(inputArea).toBeTruthy();
  });

  it('should project content into messages container', async () => {
    const testFixture = TestBed.createComponent(SiChatContainerComponent);
    await testFixture.whenStable();

    const messagesContainer = testFixture.debugElement.query(By.css('.messages-container'));
    expect(messagesContainer).toBeTruthy();
  });

  it('should have focus method', () => {
    expect(typeof fixture.componentInstance.focus).toBe('function');
  });

  it('should handle noAutoScroll boolean transform', async () => {
    noAutoScroll.set(true);
    await fixture.whenStable();
    expect(fixture.componentInstance.noAutoScroll()).toBe(true);

    noAutoScroll.set(false);
    await fixture.whenStable();
    expect(fixture.componentInstance.noAutoScroll()).toBe(false);
  });

  it('should handle noAutoScroll empty string transform', async () => {
    const hostFixture = TestBed.createComponent(NoAutoScrollHostComponent);
    await hostFixture.whenStable();

    const container = hostFixture.debugElement.query(By.directive(SiChatContainerComponent));
    expect(container.componentInstance.noAutoScroll()).toBe(true);
  });

  it('should update color variant when input changes', async () => {
    colorVariant.set('base-2');
    await fixture.whenStable();

    expect(fixture.componentInstance.colorVariant()).toBe('base-2');
    expect(debugElement.nativeElement.className).toContain('base-2');
  });

  it('should render with custom color variant', async () => {
    colorVariant.set('base-3');
    await fixture.whenStable();

    expect(debugElement.nativeElement).toHaveClass('base-3');
  });

  it('should have correct host classes', async () => {
    await fixture.whenStable();

    expect(debugElement.nativeElement).toHaveClass('d-flex');
    expect(debugElement.nativeElement).toHaveClass('si-layout-inner');
    expect(debugElement.nativeElement).toHaveClass('flex-grow-1');
    expect(debugElement.nativeElement).toHaveClass('flex-column');
    expect(debugElement.nativeElement).toHaveClass('h-100');
    expect(debugElement.nativeElement).toHaveClass('w-100');
  });

  it('should handle scroll events', async () => {
    await fixture.whenStable();

    const messagesContainer = debugElement.query(By.css('.messages-container'));
    expect(messagesContainer).toBeTruthy();

    messagesContainer.nativeElement.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should project content into input area', () => {
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    const containerDebugElement = hostFixture.debugElement.query(
      By.directive(SiChatContainerComponent)
    );
    expect(containerDebugElement).toBeTruthy();

    const testMessage = containerDebugElement.query(By.css('.test-message'));
    expect(testMessage).toBeTruthy();
    expect(testMessage.nativeElement).toHaveTextContent('Test message');
  });

  it('should cleanup observers on destroy', () => {
    const ngOnDestroySpy = vi.spyOn(fixture.componentInstance, 'ngOnDestroy');
    fixture.componentInstance.ngOnDestroy();
    expect(ngOnDestroySpy).toHaveBeenCalled();
  });

  it('should call ngAfterContentInit', () => {
    const newFixture = TestBed.createComponent(SiChatContainerComponent);
    const newComponent = newFixture.componentInstance;
    const ngAfterContentInitSpy = vi.spyOn(newComponent, 'ngAfterContentInit');
    newComponent.ngAfterContentInit();
    expect(ngAfterContentInitSpy).toHaveBeenCalled();
  });

  describe('auto-scroll behavior', () => {
    let hostFixture: ComponentFixture<ScrollTestHostComponent>;
    let host: ScrollTestHostComponent;
    let chatContainer: SiChatContainerComponent;
    let messagesContainer: HTMLElement;

    const waitFrames = async (): Promise<void> => {
      await hostFixture.whenStable();
      await new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
    };

    const distanceFromBottom = (): number =>
      messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight;

    beforeEach(async () => {
      hostFixture = TestBed.createComponent(ScrollTestHostComponent);
      host = hostFixture.componentInstance;
      await waitFrames();
      chatContainer = hostFixture.debugElement.query(
        By.directive(SiChatContainerComponent)
      ).componentInstance;
      messagesContainer = hostFixture.nativeElement.querySelector('.messages-container');
    });

    it('should scroll to the bottom on initial render', () => {
      expect(messagesContainer.scrollHeight).toBeGreaterThan(messagesContainer.clientHeight);
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should stay at the bottom when new messages are added', async () => {
      host.messages.update(list => [...list, { id: 6, text: 'Message 6', height: 200 }]);
      await waitFrames();

      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should stay at the bottom when layout narrows and text wraps', async () => {
      const longText = 'This is a long chat message that will wrap onto multiple lines. '.repeat(
        10
      );
      host.messages.update(list => [...list, { id: 6, text: longText, height: 40 }]);
      await waitFrames();
      const initialScrollHeight = messagesContainer.scrollHeight;

      host.containerWidth.set(150);
      await waitFrames();

      expect(messagesContainer.scrollHeight).toBeGreaterThan(initialScrollHeight);
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should stay at the bottom when async content inside a message grows without DOM mutations', async () => {
      const lastMsg = messagesContainer.querySelector<HTMLElement>('.chat-msg:last-child')!;
      const initialScrollHeight = messagesContainer.scrollHeight;

      lastMsg.style.minHeight = '350px';
      await waitFrames();

      expect(messagesContainer.scrollHeight).toBeGreaterThan(initialScrollHeight);
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should not auto-scroll after the user manually scrolls up', async () => {
      const scrolledUpTop = Math.max(0, messagesContainer.scrollTop - 40);
      messagesContainer.dispatchEvent(new WheelEvent('wheel', { deltaY: -40 }));
      messagesContainer.scrollTop = scrolledUpTop;
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      host.messages.update(list => [...list, { id: 6, text: 'Message 6', height: 200 }]);
      await waitFrames();

      expect(messagesContainer.scrollTop).toBe(scrolledUpTop);
      expect(distanceFromBottom()).toBeGreaterThan(5);
    });

    it('should re-stick to the bottom after the user scrolls back to the bottom', async () => {
      messagesContainer.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
      messagesContainer.scrollTop = 0;
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      host.messages.update(list => [...list, { id: 6, text: 'Message 6', height: 150 }]);
      await waitFrames();
      expect(messagesContainer.scrollTop).toBe(0);

      // User scrolls back to the bottom
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      // Subsequent new message and resize should stick to the bottom again
      host.messages.update(list => [...list, { id: 7, text: 'Message 7', height: 200 }]);
      await waitFrames();

      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should not detach auto-scroll when a scroll event fires during content growth', async () => {
      const lastMsg = messagesContainer.querySelector<HTMLElement>('.chat-msg:last-child')!;
      // Grow content by > 100px and fire a stale scroll event before observers settle
      lastMsg.style.minHeight = '300px';
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should stay at the bottom when content briefly shrinks and clamps scrollTop before growing', async () => {
      // Simulate ghost loading placeholder that is taller, then replaced by answer content:
      // removing the placeholder shrinks scrollHeight and clamps scrollTop downward,
      // then the rendered answer grows scrollHeight before scroll/resize observers settle.
      host.messages.update(list => [...list, { id: 6, text: 'Loading...', height: 150 }]);
      await waitFrames();
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);

      const lastMsg = messagesContainer.querySelector<HTMLElement>('.chat-msg:last-child')!;
      lastMsg.style.minHeight = '10px';
      // Force layout so browser clamps scrollTop downward
      void messagesContainer.scrollTop;
      lastMsg.style.minHeight = '300px';
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should stay at the bottom when content briefly shrinks and clamps scrollTop before returning to the same height', async () => {
      host.messages.update(list => [...list, { id: 6, text: 'Loading...', height: 150 }]);
      await waitFrames();
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);

      const lastMsg = messagesContainer.querySelector<HTMLElement>('.chat-msg:last-child')!;
      lastMsg.style.minHeight = '10px';
      // Force layout so browser clamps scrollTop downward
      void messagesContainer.scrollTop;
      // Restore same height in the same frame so ResizeObserver sees no net height delta
      lastMsg.style.minHeight = '150px';
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should detach auto-scroll when user wheels up during content growth', async () => {
      const lastMsg = messagesContainer.querySelector<HTMLElement>('.chat-msg:last-child')!;
      messagesContainer.dispatchEvent(new WheelEvent('wheel', { deltaY: -40 }));
      const scrolledUpTop = Math.max(0, messagesContainer.scrollTop - 40);
      messagesContainer.scrollTop = scrolledUpTop;
      lastMsg.style.minHeight = '300px';
      messagesContainer.dispatchEvent(new Event('scroll'));
      await waitFrames();

      expect(messagesContainer.scrollTop).toBe(scrolledUpTop);
      expect(distanceFromBottom()).toBeGreaterThan(5);
    });

    it('should pause auto-scroll on scrollToTop and resume on scrollToBottom', async () => {
      chatContainer.scrollToTop();
      await waitFrames();
      expect(messagesContainer.scrollTop).toBe(0);

      host.messages.update(list => [...list, { id: 6, text: 'Message 6', height: 150 }]);
      await waitFrames();
      expect(messagesContainer.scrollTop).toBe(0);

      chatContainer.scrollToBottom();
      await waitFrames();
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);

      host.messages.update(list => [...list, { id: 7, text: 'Message 7', height: 150 }]);
      await waitFrames();
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should respect noAutoScroll and resume scrolling when re-enabled', async () => {
      host.noAutoScroll.set(true);
      await waitFrames();
      const scrollTopBefore = messagesContainer.scrollTop;

      host.messages.update(list => [...list, { id: 6, text: 'Message 6', height: 200 }]);
      await waitFrames();
      expect(messagesContainer.scrollTop).toBe(scrollTopBefore);
      expect(distanceFromBottom()).toBeGreaterThan(5);

      host.noAutoScroll.set(false);
      await waitFrames();
      expect(distanceFromBottom()).toBeLessThanOrEqual(5);
    });

    it('should not auto-scroll when noAutoScroll is set to the string "true"', async () => {
      host.noAutoScroll.set('true');
      await waitFrames();

      host.messages.update(list => [...list, { id: 6, text: 'Message 6', height: 200 }]);
      await waitFrames();

      expect(distanceFromBottom()).toBeGreaterThan(5);
    });
  });
});
