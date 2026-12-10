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
 */
const BOTTOM_EPSILON_PX = 2;
const REATTACH_THRESHOLD_PX = 50;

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

  private isAutoScrollActive = true;
  private lastScrollTop = 0;
  private ignoreScrollToTop: number | undefined;
  private previousContentHeight: number | undefined;
  private resizeObserver: ResizeObserver | undefined;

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
      }
    });
  }

  ngAfterContentInit(): void {
    if (!this.noAutoScroll() && this.isAutoScrollActive) {
      this.scrollToBottomImmediate();
    }
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private getDistanceFromBottom(element: HTMLElement): number {
    return element.scrollHeight - element.scrollTop - element.clientHeight;
  }

  private scrollToBottomImmediate(): void {
    const container = this.messagesContainer();
    if (!container) {
      return;
    }

    const element = container.nativeElement;
    const previousScrollTop = element.scrollTop;
    element.scrollTop = element.scrollHeight;
    const nextScrollTop = element.scrollTop;
    if (nextScrollTop !== previousScrollTop) {
      this.ignoreScrollToTop = nextScrollTop;
    }
    this.lastScrollTop = nextScrollTop;
  }

  private handleResize(): void {
    const container = this.messagesContainer()?.nativeElement;
    const content = this.messagesContent()?.nativeElement;
    if (!container || !content) {
      return;
    }

    const currentHeight = content.getBoundingClientRect().height;
    const previousHeight = this.previousContentHeight;
    this.previousContentHeight = currentHeight;

    if (this.noAutoScroll()) {
      return;
    }

    if (previousHeight !== undefined && currentHeight < previousHeight) {
      if (
        !this.isAutoScrollActive &&
        this.getDistanceFromBottom(container) <= REATTACH_THRESHOLD_PX
      ) {
        this.isAutoScrollActive = true;
      }
    }

    if (this.isAutoScrollActive) {
      this.scrollToBottomImmediate();
    }
  }

  private setupResizeObserver(container: HTMLDivElement, content: HTMLDivElement): void {
    if (!isPlatformBrowser(this.platformId) || this.resizeObserver) {
      return;
    }

    this.previousContentHeight = content.getBoundingClientRect().height;
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });

    this.resizeObserver.observe(content);
    this.resizeObserver.observe(container);
  }

  protected onScroll(): void {
    const container = this.messagesContainer();
    if (!container) {
      return;
    }

    const element = container.nativeElement;
    const currentScrollTop = element.scrollTop;

    if (
      this.ignoreScrollToTop !== undefined &&
      Math.abs(currentScrollTop - this.ignoreScrollToTop) <= BOTTOM_EPSILON_PX
    ) {
      this.ignoreScrollToTop = undefined;
      this.lastScrollTop = currentScrollTop;
      return;
    }

    this.ignoreScrollToTop = undefined;
    const distanceFromBottom = this.getDistanceFromBottom(element);

    if (distanceFromBottom <= BOTTOM_EPSILON_PX) {
      this.isAutoScrollActive = true;
    } else if (currentScrollTop < this.lastScrollTop) {
      this.isAutoScrollActive = false;
    } else if (
      currentScrollTop > this.lastScrollTop &&
      distanceFromBottom <= REATTACH_THRESHOLD_PX
    ) {
      this.isAutoScrollActive = true;
    }

    this.lastScrollTop = currentScrollTop;
  }

  /**
   * Scrolls to the bottom of the messages container immediately.
   * This method forces a scroll even if the user has scrolled up.
   */
  public scrollToBottom(): void {
    this.isAutoScrollActive = true;
    this.scrollToBottomImmediate();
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
    const previousScrollTop = element.scrollTop;
    element.scrollTop = 0;
    const nextScrollTop = element.scrollTop;
    if (nextScrollTop !== previousScrollTop) {
      this.ignoreScrollToTop = nextScrollTop;
    }
    this.lastScrollTop = nextScrollTop;
    this.isAutoScrollActive = this.getDistanceFromBottom(element) <= BOTTOM_EPSILON_PX;
  }

  /**
   * Focuses the messages container element.
   */
  public focus(): void {
    const container = this.messagesContainer();
    container?.nativeElement.focus();
  }
}
