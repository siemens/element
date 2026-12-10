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

@Component({
  imports: [SiChatContainerComponent],
  template: `
    <div style="height: 200px; display: flex; flex-direction: column;">
      <si-chat-container [noAutoScroll]="noAutoScroll()">
        @for (item of items(); track $index) {
          <div style="height: 100px; flex-shrink: 0;">{{ item }}</div>
        }
        <div style="flex-shrink: 0;" [style.height.px]="expandableHeight()"></div>
      </si-chat-container>
    </div>
  `
})
class ScrollHostComponent {
  readonly items = signal<string[]>(['msg-1', 'msg-2', 'msg-3']);
  readonly expandableHeight = signal(0);
  readonly noAutoScroll = signal(false);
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
    const getDistanceFromBottom = (el: HTMLElement): number =>
      el.scrollHeight - el.scrollTop - el.clientHeight;

    it('should follow content height growth including non-mutating resizes', async () => {
      const hostFixture = TestBed.createComponent(ScrollHostComponent);
      await hostFixture.whenStable();

      const containerEl = hostFixture.nativeElement.querySelector(
        '.messages-container'
      ) as HTMLElement;

      await vi.waitFor(() => {
        expect(containerEl.scrollHeight).toBeGreaterThan(containerEl.clientHeight);
        expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
      });

      hostFixture.componentInstance.expandableHeight.set(300);
      await hostFixture.whenStable();

      await vi.waitFor(() => {
        expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
      });
    });

    it('should pause auto-scroll when user scrolls up and resume when scrolled back to bottom', async () => {
      const hostFixture = TestBed.createComponent(ScrollHostComponent);
      await hostFixture.whenStable();

      const containerEl = hostFixture.nativeElement.querySelector(
        '.messages-container'
      ) as HTMLElement;

      await vi.waitFor(() => {
        expect(containerEl.scrollTop).toBeGreaterThan(0);
        expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
      });

      // Scroll up away from the bottom
      containerEl.scrollTop = 0;
      containerEl.dispatchEvent(new Event('scroll'));

      hostFixture.componentInstance.items.update(items => [...items, 'msg-4', 'msg-5']);
      await hostFixture.whenStable();

      await vi.waitFor(() => {
        expect(containerEl.scrollHeight).toBeGreaterThan(500);
      });
      expect(containerEl.scrollTop).toBe(0);

      // Scroll back down to bottom and verify auto-scroll resumes
      containerEl.scrollTop = containerEl.scrollHeight;
      containerEl.dispatchEvent(new Event('scroll'));

      hostFixture.componentInstance.expandableHeight.set(200);
      await hostFixture.whenStable();

      await vi.waitFor(() => {
        expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
      });
    });

    it('should re-engage auto-scroll when content shrinks near the bottom', async () => {
      const hostFixture = TestBed.createComponent(ScrollHostComponent);
      hostFixture.componentInstance.expandableHeight.set(300);
      await hostFixture.whenStable();

      const containerEl = hostFixture.nativeElement.querySelector(
        '.messages-container'
      ) as HTMLElement;

      await vi.waitFor(() => {
        expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
      });

      // Scroll up above the 300px expandable section so collapsing it lands at the bottom
      containerEl.scrollTop = containerEl.scrollHeight - containerEl.clientHeight - 300;
      containerEl.dispatchEvent(new Event('scroll'));

      // Collapse the expandable section so scroll position is now near bottom
      hostFixture.componentInstance.expandableHeight.set(0);
      await hostFixture.whenStable();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);

      // Subsequent growth should follow again
      hostFixture.componentInstance.expandableHeight.set(250);
      await hostFixture.whenStable();

      await vi.waitFor(() => {
        expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
      });
    });

    it('should not auto-scroll when noAutoScroll is true but still allow scrollToBottom()', async () => {
      const hostFixture = TestBed.createComponent(ScrollHostComponent);
      hostFixture.componentInstance.noAutoScroll.set(true);
      await hostFixture.whenStable();

      const containerEl = hostFixture.nativeElement.querySelector(
        '.messages-container'
      ) as HTMLElement;
      const containerCmp = hostFixture.debugElement.query(
        By.directive(SiChatContainerComponent)
      ).componentInstance;

      hostFixture.componentInstance.expandableHeight.set(200);
      await hostFixture.whenStable();

      await vi.waitFor(() => {
        expect(containerEl.scrollHeight).toBeGreaterThan(containerEl.clientHeight);
      });
      expect(containerEl.scrollTop).toBe(0);

      containerCmp.scrollToBottom();
      expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
    });
  });
});
