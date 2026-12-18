/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkScrollableModule } from '@angular/cdk/scrolling';
import { isPlatformBrowser } from '@angular/common';
import {
  AfterContentInit,
  Component,
  effect,
  ElementRef,
  input,
  OnDestroy,
  PLATFORM_ID,
  viewChild,
  inject
} from '@angular/core';

const BOTTOM_THRESHOLD = 5;
const USER_SCROLL_INTENT_MS = 500;

/**
 * A declarative container component for displaying a chat interface with automatic scroll-to-bottom behavior.
 *
 * This component provides the layout and styling for a chat interface, managing scrolling behavior
 * to keep the newest messages visible while respecting user scrolling actions. It automatically
 * scrolls to the bottom when new content is added, unless the user has scrolled up to view older messages.
 *
 * Use via content projection:
 * - Default content: Chat messages displayed in the scrollable messages container or a welcome screen (empty state).
 * - `si-inline-notification` selector: Notification component displayed above the input area
 * - `si-chat-input` or `[siChatContainerInput]` selector: Input controls for composing messages
 *
 * @see {@link SiChatInputComponent} for the chat input wrapper component
 * @see {@link SiChatContainerInputDirective} for other input controls to slot in
 * @see {@link SiAiMessageComponent} for AI messages to slot in
 * @see {@link SiUserMessageComponent} for user messages (in AI chats) to slot in
 * @see {@link SiChatMessageComponent} for the chat message wrapper component to slot in other messages
 *
 * @experimental
 *
 * @figmaMainComponentId 20647:65879
 */
@Component({
  selector: 'si-chat-container',
  imports: [CdkScrollableModule],
  templateUrl: './si-chat-container.component.html',
  styleUrl: './si-chat-container.component.scss',
  host: {
    class: 'd-flex si-layout-inner flex-grow-1 flex-column h-100 w-100',
    '[class]': 'colorVariant()'
  }
})
export class SiChatContainerComponent implements AfterContentInit, OnDestroy {
  private readonly messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');
  private readonly messagesContent = viewChild<ElementRef<HTMLDivElement>>('messagesContent');
  private readonly platformId = inject(PLATFORM_ID);

  private isUserAtBottom = true;
  private lastScrollTop = 0;
  private userScrollUpUntil = 0;
  private isPointerDownOnScrollbar = false;
  private rafId: number | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private listenerAbortController: AbortController | undefined;

  /**
   * The color variant to apply to the container.
   * @defaultValue 'base-0'
   */
  readonly colorVariant = input<string>('base-0');

  /**
   * Disables automatic scrolling to the bottom when new content is added.
   * @defaultValue false
   */
  readonly noAutoScroll = input(false, {
    transform: (value: boolean | string) => value === '' || value === true
  });

  constructor() {
    effect(() => {
      const container = this.messagesContainer();
      const content = this.messagesContent();
      if (container && content) {
        this.setupResizeObserver(container.nativeElement, content.nativeElement);
        if (!this.noAutoScroll()) {
          this.performAutoScroll();
        }
      }
    });
  }

  ngAfterContentInit(): void {
    this.performAutoScroll();
  }

  ngOnDestroy(): void {
    if (this.rafId !== undefined) {
      cancelAnimationFrame(this.rafId);
      this.rafId = undefined;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.listenerAbortController?.abort();
    this.listenerAbortController = undefined;
  }

  private setUserAtBottom(atBottom: boolean): void {
    this.isUserAtBottom = atBottom;
    const element = this.messagesContainer()?.nativeElement;
    if (element) {
      // Disable browser scroll anchoring while pinned to the bottom so collapsing content above
      // does not shift scrollTop upward and falsely detach auto-scroll.
      element.style.overflowAnchor = atBottom ? 'none' : '';
    }
  }

  private isAtBottom(element: HTMLElement): boolean {
    return element.scrollHeight - element.scrollTop - element.clientHeight <= BOTTOM_THRESHOLD;
  }

  private hasUserScrollUpIntent(): boolean {
    return this.isPointerDownOnScrollbar || performance.now() <= this.userScrollUpUntil;
  }

  private scrollElementToBottom(element: HTMLElement): void {
    if (typeof element.scrollTo === 'function') {
      element.scrollTo({ top: element.scrollHeight, behavior: 'instant' });
    } else {
      element.scrollTop = element.scrollHeight;
    }
    this.lastScrollTop = element.scrollTop;
  }

  private performAutoScroll(): void {
    if (this.noAutoScroll() || !this.isUserAtBottom) {
      return;
    }

    const container = this.messagesContainer();
    if (!container) {
      return;
    }

    const element = container.nativeElement;
    if (element.clientHeight === 0) {
      return;
    }

    // Respect an upward user scroll even if its scroll event has not been processed yet,
    // without mistaking browser scrollTop clamping during layout transitions for user scrolling.
    if (
      this.hasUserScrollUpIntent() &&
      element.scrollTop < this.lastScrollTop &&
      !this.isAtBottom(element)
    ) {
      this.setUserAtBottom(false);
      this.lastScrollTop = element.scrollTop;
      return;
    }

    this.scrollElementToBottom(element);

    // WebKit/Safari may clamp scrollTop to stale scroll bounds when scrolling synchronously
    // inside a ResizeObserver callback; re-check on the next animation frame.
    if (isPlatformBrowser(this.platformId) && this.rafId === undefined) {
      this.rafId = requestAnimationFrame(() => {
        this.rafId = undefined;
        if (this.noAutoScroll() || !this.isUserAtBottom) {
          return;
        }
        const current = this.messagesContainer()?.nativeElement;
        if (current && current.clientHeight > 0 && !this.isAtBottom(current)) {
          if (this.hasUserScrollUpIntent() && current.scrollTop < this.lastScrollTop) {
            this.setUserAtBottom(false);
            this.lastScrollTop = current.scrollTop;
            return;
          }
          this.scrollElementToBottom(current);
        }
      });
    }
  }

  private setupResizeObserver(container: HTMLDivElement, content: HTMLDivElement): void {
    if (!isPlatformBrowser(this.platformId) || this.resizeObserver) {
      return;
    }

    container.style.overflowAnchor = this.isUserAtBottom ? 'none' : '';
    this.lastScrollTop = container.scrollTop;

    this.listenerAbortController = new AbortController();
    const { signal } = this.listenerAbortController;
    const markUserScrollUp = (durationMs = USER_SCROLL_INTENT_MS): void => {
      this.userScrollUpUntil = Math.max(this.userScrollUpUntil, performance.now() + durationMs);
    };

    container.addEventListener(
      'wheel',
      event => {
        if (event.deltaY < 0) {
          markUserScrollUp();
        }
      },
      { passive: true, signal }
    );
    container.addEventListener('touchmove', () => markUserScrollUp(), {
      passive: true,
      signal
    });
    container.addEventListener(
      'touchend',
      () => {
        if (performance.now() <= this.userScrollUpUntil) {
          markUserScrollUp(1000);
        }
      },
      { passive: true, signal }
    );
    container.addEventListener(
      'pointerdown',
      event => {
        if (event.target === container) {
          this.isPointerDownOnScrollbar = true;
          markUserScrollUp();
        }
      },
      { passive: true, signal }
    );
    const clearPointerDown = (): void => {
      this.isPointerDownOnScrollbar = false;
    };
    window.addEventListener('pointerup', clearPointerDown, { passive: true, signal });
    window.addEventListener('pointercancel', clearPointerDown, { passive: true, signal });
    container.addEventListener(
      'keydown',
      event => {
        if (
          event.key === 'ArrowUp' ||
          event.key === 'PageUp' ||
          event.key === 'Home' ||
          (event.key === ' ' && event.shiftKey)
        ) {
          markUserScrollUp();
        }
      },
      { passive: true, signal }
    );

    this.resizeObserver = new ResizeObserver(() => {
      this.performAutoScroll();
    });

    this.resizeObserver.observe(container);
    this.resizeObserver.observe(content);
  }

  protected onScroll(): void {
    const container = this.messagesContainer();
    if (!container) {
      return;
    }

    const element = container.nativeElement;
    if (element.clientHeight === 0) {
      return;
    }

    const currentScrollTop = element.scrollTop;
    const atBottom = this.isAtBottom(element);
    const userScrolledUp = this.hasUserScrollUpIntent();

    if (atBottom) {
      this.setUserAtBottom(true);
      if (!this.isPointerDownOnScrollbar) {
        this.userScrollUpUntil = 0;
      }
      this.lastScrollTop = currentScrollTop;
    } else if (userScrolledUp && currentScrollTop < this.lastScrollTop) {
      this.setUserAtBottom(false);
      this.lastScrollTop = currentScrollTop;
    } else if (this.isUserAtBottom && !this.noAutoScroll()) {
      // Browser clamped scrollTop during a layout transition without user scroll intent;
      // restore the bottom scroll position.
      this.scrollElementToBottom(element);
    } else {
      this.lastScrollTop = currentScrollTop;
    }
  }

  /**
   * Scrolls to the bottom of the messages container immediately.
   * This method forces a scroll even if the user has scrolled up.
   */
  public scrollToBottom(): void {
    this.userScrollUpUntil = 0;
    this.isPointerDownOnScrollbar = false;
    this.setUserAtBottom(true);
    const container = this.messagesContainer();
    if (!container) {
      return;
    }

    this.scrollElementToBottom(container.nativeElement);
  }

  /**
   * Scrolls to the top of the messages container immediately.
   */
  public scrollToTop(): void {
    const container = this.messagesContainer();
    if (!container) {
      return;
    }

    const element = container.nativeElement;
    if (typeof element.scrollTo === 'function') {
      element.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      element.scrollTop = 0;
    }
    this.lastScrollTop = element.scrollTop;
    this.userScrollUpUntil = 0;
    this.isPointerDownOnScrollbar = false;
    this.setUserAtBottom(this.isAtBottom(element));
  }

  /**
   * Focuses the messages container element.
   */
  public focus(): void {
    const container = this.messagesContainer();
    container?.nativeElement.focus();
  }
}
