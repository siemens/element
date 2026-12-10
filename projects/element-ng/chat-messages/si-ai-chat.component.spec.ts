/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DebugElement, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ChatMessage, SiAiChatComponent } from '@siemens/element-ng/chat-messages';
import { MenuItemAction } from '@siemens/element-ng/menu';
import { page } from 'vitest/browser';

describe('SiAiChatComponent', () => {
  let fixture: ComponentFixture<SiAiChatComponent>;
  let debugElement: DebugElement;
  let component: SiAiChatComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiAiChatComponent],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();

    fixture = TestBed.createComponent(SiAiChatComponent);
    debugElement = fixture.debugElement;
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default sending state of false', () => {
    expect(component.sending()).toBe(false);
  });

  it('should have default loading state of false', () => {
    expect(component.loading()).toBe(false);
  });

  it('should have default disableInterrupt state of false', () => {
    expect(component.disableInterrupt()).toBe(false);
  });

  it('should have default interrupting state of false', () => {
    expect(component.interrupting()).toBe(false);
  });

  it('should have default noAutoScroll of false', () => {
    expect(component.noAutoScroll()).toBe(false);
  });

  it('should have default colorVariant of base-0', () => {
    expect(component.colorVariant()).toBe('base-0');
  });

  it('should have default aiIcon of element-ai', () => {
    expect(component.aiIcon()).toBe('element-ai');
  });

  it('should automatically expand activities and show the latest detail by default', () => {
    expect(component.autoExpand()).toBe(true);
    expect(component.show()).toBe('auto');
  });

  it('should show the welcome screen by default when messages is omitted', async () => {
    await expect
      .element(fixture.nativeElement.querySelector('si-ai-welcome-screen'))
      .toBeInTheDocument();
  });

  it.each([{ messages: undefined }, { messages: [] }])(
    'should hide the welcome screen when disabled with messages=$messages',
    async ({ messages }) => {
      fixture.componentRef.setInput('hideWelcomeScreen', true);
      fixture.componentRef.setInput('messages', messages);
      await fixture.whenStable();

      await expect
        .element(fixture.nativeElement.querySelector('si-ai-welcome-screen'))
        .not.toBeInTheDocument();
    }
  );

  it('should update the welcome screen when toggled for an empty conversation', async () => {
    fixture.componentRef.setInput('messages', []);
    await fixture.whenStable();

    const welcomeScreen = (): HTMLElement | null =>
      fixture.nativeElement.querySelector('si-ai-welcome-screen');
    await expect.element(welcomeScreen()).toBeInTheDocument();

    fixture.componentRef.setInput('hideWelcomeScreen', true);
    await fixture.whenStable();
    await expect.element(welcomeScreen()).not.toBeInTheDocument();

    fixture.componentRef.setInput('hideWelcomeScreen', false);
    await fixture.whenStable();
    await expect.element(welcomeScreen()).toBeInTheDocument();
  });

  it('should not show the enabled welcome screen while loading', async () => {
    fixture.componentRef.setInput('messages', []);
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();

    await expect
      .element(fixture.nativeElement.querySelector('si-ai-welcome-screen'))
      .not.toBeInTheDocument();
    await expect.element(fixture.nativeElement.querySelector('si-ai-message')).toBeInTheDocument();
  });

  it('should not render empty state when messages exist', async () => {
    const messages: ChatMessage[] = [
      {
        type: 'user',
        content: 'Hello'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    await fixture.whenStable();

    const welcomeScreen = debugElement.query(By.css('si-ai-welcome-screen'));
    expect(welcomeScreen).toBeFalsy();
  });

  it('should render user messages', () => {
    const messages: ChatMessage[] = [
      {
        type: 'user',
        content: 'Hello'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const userMessage = debugElement.query(By.css('si-user-message'));
    const markdown = debugElement.query(By.css('si-user-message si-markdown'));
    expect(userMessage).toBeTruthy();
    expect(markdown.componentInstance.markdown()).toBe('Hello');
  });

  it('should render AI messages', () => {
    const messages: ChatMessage[] = [
      {
        type: 'ai',
        content: 'Hello there!'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const aiMessage = debugElement.query(By.css('si-ai-message'));
    const markdown = debugElement.query(By.css('si-ai-message si-markdown'));
    expect(aiMessage).toBeTruthy();
    expect(markdown.componentInstance.markdown()).toBe('Hello there!');
  });

  it('should show the welcome screen for both empty and undefined messages', async () => {
    fixture.componentRef.setInput('messages', []);
    await fixture.whenStable();

    expect(debugElement.query(By.css('si-ai-welcome-screen'))).toBeTruthy();

    fixture.componentRef.setInput('messages', undefined);
    await fixture.whenStable();

    expect(debugElement.query(By.css('si-ai-welcome-screen'))).toBeTruthy();
  });

  it('should render and clear a loading placeholder without a messages input', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();

    expect(debugElement.queryAll(By.css('si-ai-message'))).toHaveLength(1);
    expect(debugElement.query(By.css('si-ai-welcome-screen'))).toBeNull();

    fixture.componentRef.setInput('loading', false);
    await fixture.whenStable();

    expect(debugElement.queryAll(By.css('si-ai-message'))).toHaveLength(0);
    expect(debugElement.query(By.css('si-ai-welcome-screen'))).toBeTruthy();
  });

  it('should render loading AI message when loading is true', () => {
    fixture.componentRef.setInput('messages', []);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const aiMessages = debugElement.queryAll(By.css('si-ai-message'));
    expect(aiMessages.length).toBeGreaterThan(0);
  });

  it('should handle user message with attachments', () => {
    const messages: ChatMessage[] = [
      {
        type: 'user',
        content: 'Here are some files',
        attachments: [{ name: 'file1.txt' }, { name: 'file2.pdf' }]
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const userMessage = debugElement.query(By.css('si-user-message'));
    expect(userMessage.componentInstance.attachments()).toHaveLength(2);
  });

  it('should handle signal content in AI messages', () => {
    const contentSignal = signal('Streaming content...');
    const messages: ChatMessage[] = [
      {
        type: 'ai',
        content: contentSignal
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const markdown = debugElement.query(By.css('si-ai-message si-markdown'));
    expect(markdown.componentInstance.markdown()).toBe('Streaming content...');
  });

  it('should expand only the latest detail of the latest activity', () => {
    const messages: ChatMessage[] = [
      {
        type: 'activity',
        name: 'Searching',
        input: { query: 'motors' },
        output: 'Found **three** results'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.componentRef.setInput('show', 'both');
    fixture.detectChanges();

    const activity = debugElement.query(By.css('si-activity-message'));
    const parts = debugElement.queryAll(By.css('si-activity-message-part'));
    const markdown = debugElement.queryAll(By.css('si-activity-message-part si-markdown'));
    expect(activity.componentInstance.heading()).toBe('Searching');
    expect(parts).toHaveLength(2);
    expect(parts[0].componentInstance.expanded()).toBe(false);
    expect(parts[1].componentInstance.expanded()).toBe(true);
    expect(markdown).toHaveLength(1);
    expect(markdown[0].componentInstance.markdown()).toBe('Found **three** results');
  });

  it('should show output instead of inputs in auto mode', () => {
    fixture.componentRef.setInput('messages', [
      {
        type: 'activity',
        name: 'Searching',
        input: ['motors', 'drives'],
        output: 'Found results'
      }
    ] satisfies ChatMessage[]);
    fixture.detectChanges();

    const markdown = debugElement.query(By.css('si-activity-message si-markdown'));
    expect(debugElement.query(By.css('si-activity-message-part'))).toBeNull();
    expect(markdown.componentInstance.markdown()).toBe('Found results');
  });

  it('should render a single string input directly', () => {
    fixture.componentRef.setInput('show', 'inputs');
    fixture.componentRef.setInput('messages', [
      { type: 'activity', name: 'Editing', input: 'Updated content' }
    ] satisfies ChatMessage[]);
    fixture.detectChanges();

    const markdown = debugElement.query(By.css('si-activity-message si-markdown'));
    expect(debugElement.query(By.css('si-activity-message-part'))).toBeNull();
    expect(markdown.componentInstance.markdown()).toBe('Updated content');
  });

  it('should allow activity expansion to override the global setting', () => {
    fixture.componentRef.setInput('autoExpand', false);
    fixture.componentRef.setInput('messages', [
      { type: 'activity', name: 'Reasoning', content: 'Details', autoExpand: true }
    ] satisfies ChatMessage[]);
    fixture.detectChanges();

    const activity = debugElement.query(By.css('si-activity-message'));
    expect(activity.componentInstance.expanded()).toBe(true);
  });

  it('should allow individual record inputs to opt into expansion', () => {
    fixture.componentRef.setInput('autoExpand', false);
    fixture.componentRef.setInput('show', 'inputs');
    fixture.componentRef.setInput('messages', [
      {
        type: 'activity',
        name: 'Searching',
        input: { query: 'motors', source: 'manuals' },
        autoExpandInputs: ['source']
      }
    ] satisfies ChatMessage[]);
    fixture.detectChanges();

    const parts = debugElement.queryAll(By.css('si-activity-message-part'));
    expect(parts).toHaveLength(2);
    expect(parts[0].componentInstance.expanded()).toBe(false);
    expect(parts[1].componentInstance.expanded()).toBe(true);
  });

  it('should allow output expansion to opt out of the global setting', () => {
    fixture.componentRef.setInput('messages', [
      {
        type: 'activity',
        name: 'Searching',
        output: 'Found results',
        autoExpandOutputs: false
      }
    ] satisfies ChatMessage[]);
    fixture.detectChanges();

    const activity = debugElement.query(By.css('si-activity-message'));
    expect(activity.componentInstance.expanded()).toBe(false);
    expect(debugElement.query(By.css('si-activity-message-part'))).toBeNull();
  });

  it('should render reasoning directly in the activity message', () => {
    const messages: ChatMessage[] = [
      {
        type: 'activity',
        content: 'Checking **performance**'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const activity = debugElement.query(By.css('si-activity-message'));
    const markdown = debugElement.query(By.css('si-activity-message si-markdown'));
    expect(activity.componentInstance.expanded()).toBe(true);
    expect(markdown.componentInstance.markdown()).toBe('Checking **performance**');
  });

  it('should collapse details after a newer activity', () => {
    const messages: ChatMessage[] = [
      { type: 'activity', name: 'First', output: 'First output' },
      { type: 'ai', content: 'Intermediate response' },
      { type: 'activity', name: 'Second', output: 'Second output' }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const activities = debugElement.queryAll(By.css('si-activity-message'));
    const markdown = debugElement.queryAll(By.css('si-activity-message si-markdown'));
    expect(activities[0].componentInstance.expanded()).toBe(false);
    expect(activities[1].componentInstance.expanded()).toBe(true);
    expect(debugElement.query(By.css('si-activity-message-part'))).toBeNull();
    expect(markdown).toHaveLength(1);
    expect(markdown[0].componentInstance.markdown()).toBe('Second output');
  });

  it('should collapse activity details when followed by a user message', () => {
    const messages: ChatMessage[] = [
      { type: 'activity', name: 'Search', output: 'Found a result' },
      { type: 'ai', content: 'Result' },
      { type: 'user', content: 'Follow-up question' }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const activity = debugElement.query(By.css('si-activity-message'));
    expect(activity.componentInstance.expanded()).toBe(false);
    expect(debugElement.query(By.css('si-activity-message-part'))).toBeNull();
  });

  it('should render and automatically expand the latest activity trace', () => {
    const messages: ChatMessage[] = [
      {
        type: 'activity-trace',
        name: 'Analysis',
        messages: [
          { type: 'activity', name: 'Search', content: 'Search details' },
          { type: 'activity', name: 'Reasoning', content: 'Relevant details' }
        ]
      },
      { type: 'ai', content: 'Result' }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const trace = debugElement.query(By.css('si-activity-trace'));
    const activities = debugElement.queryAll(By.css('si-activity-message'));
    expect(trace.componentInstance.expanded()).toBe(true);
    expect(activities).toHaveLength(2);
    expect(activities[0].componentInstance.expanded()).toBe(false);
    expect(activities[1].componentInstance.expanded()).toBe(true);
  });

  it('should collapse an activity trace when followed by a user message', () => {
    const messages: ChatMessage[] = [
      {
        type: 'activity-trace',
        name: 'Analysis',
        messages: [{ type: 'activity', name: 'Search', content: 'Search details' }]
      },
      { type: 'ai', content: 'Result' },
      { type: 'user', content: 'Follow-up question' }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const trace = debugElement.query(By.css('si-activity-trace'));
    expect(trace.componentInstance.expanded()).toBe(false);
    expect(debugElement.query(By.css('si-activity-message'))).toBeNull();
  });

  it('should allow a nested activity to opt into expansion', () => {
    fixture.componentRef.setInput('autoExpand', false);
    fixture.componentRef.setInput('messages', [
      {
        type: 'activity-trace',
        name: 'Analysis',
        messages: [
          {
            type: 'activity',
            name: 'Workflow',
            content: 'Workflow details',
            messages: [
              {
                type: 'activity',
                name: 'Read',
                content: 'Read details',
                autoExpand: true
              }
            ]
          }
        ]
      }
    ] satisfies ChatMessage[]);
    fixture.detectChanges();

    const trace = debugElement.query(By.css('si-activity-trace'));
    const activities = debugElement.queryAll(By.css('si-activity-message'));
    expect(trace.componentInstance.expanded()).toBe(true);
    expect(activities).toHaveLength(2);
    expect(activities[0].componentInstance.expanded()).toBe(true);
    expect(activities[1].componentInstance.expanded()).toBe(true);
  });

  it('should compute inputInterruptible correctly', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disableInterrupt', false);
    fixture.componentRef.setInput('sending', false);
    fixture.componentRef.setInput('interrupting', false);
    fixture.detectChanges();

    expect(component.inputInterruptible()).toBe(true);

    fixture.componentRef.setInput('interrupting', true);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('disableInterrupt', true);
    fixture.componentRef.setInput('sending', true);
    fixture.detectChanges();

    expect(component.inputInterruptible()).toBe(true);

    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('interrupting', false);
    fixture.detectChanges();

    expect(component.inputInterruptible()).toBe(false);
  });

  it('should compute inputSending correctly', () => {
    fixture.componentRef.setInput('sending', true);
    fixture.componentRef.setInput('interrupting', false);
    fixture.detectChanges();

    expect(component.inputSending()).toBe(true);

    fixture.componentRef.setInput('sending', false);
    fixture.componentRef.setInput('interrupting', true);
    fixture.detectChanges();

    expect(component.inputSending()).toBe(true);

    fixture.componentRef.setInput('sending', false);
    fixture.componentRef.setInput('interrupting', false);
    fixture.detectChanges();

    expect(component.inputSending()).toBe(false);
  });

  it('should handle multiple message types in sequence', () => {
    const messages: ChatMessage[] = [
      {
        type: 'user',
        content: 'Question'
      },
      {
        type: 'ai',
        content: 'Answer'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const userMessages = debugElement.queryAll(By.css('si-user-message'));
    const aiMessages = debugElement.queryAll(By.css('si-ai-message'));

    expect(userMessages).toHaveLength(1);
    expect(aiMessages).toHaveLength(1);
  });

  it('should render welcome screen with custom greeting', () => {
    const customGreeting = 'Hello there!';
    fixture.componentRef.setInput('messages', []);
    fixture.componentRef.setInput('greeting', customGreeting);
    fixture.detectChanges();

    const welcomeScreen = debugElement.query(By.css('si-ai-welcome-screen'));
    expect(welcomeScreen.nativeElement.textContent).toContain(customGreeting);
  });

  it('should render welcome screen with custom welcome message', () => {
    const customMessage = 'How can I help you today?';
    fixture.componentRef.setInput('messages', []);
    fixture.componentRef.setInput('welcomeMessage', customMessage);
    fixture.detectChanges();

    const welcomeScreen = debugElement.query(By.css('si-ai-welcome-screen'));
    expect(welcomeScreen.nativeElement.textContent).toContain(customMessage);
  });

  it('should display prompt suggestions in welcome screen', () => {
    const suggestions = [{ text: 'What can you do?' }];
    fixture.componentRef.setInput('messages', []);
    fixture.componentRef.setInput('promptSuggestions', suggestions);
    fixture.detectChanges();

    const welcomeScreen = debugElement.query(By.css('si-ai-welcome-screen'));
    expect(welcomeScreen.nativeElement.textContent).toContain('What can you do?');
  });

  it('should handle AI message with actions', () => {
    const actions: MenuItemAction[] = [
      {
        type: 'action',
        label: 'Copy',
        icon: 'element-export',
        action: () => {}
      }
    ];

    const messages: ChatMessage[] = [
      {
        type: 'ai',
        content: 'AI response',
        actions
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const aiMessage = debugElement.query(By.css('si-ai-message'));
    expect(aiMessage.componentInstance.actions()).toEqual(actions);
  });

  it('should render status notification when statusSeverity is set', () => {
    fixture.componentRef.setInput('statusSeverity', 'warning');
    fixture.componentRef.setInput('statusMessage', 'Warning message');
    fixture.detectChanges();

    const notification = debugElement.query(By.css('si-inline-notification'));
    expect(notification).toBeTruthy();
  });

  it('should not render status notification when statusSeverity is not set', () => {
    fixture.detectChanges();

    const notification = debugElement.query(By.css('si-inline-notification'));
    expect(notification).toBeFalsy();
  });

  it('should have focus method', () => {
    expect(typeof component.focus).toBe('function');
  });

  it('should compute inputSending with both true', () => {
    fixture.componentRef.setInput('sending', true);
    fixture.componentRef.setInput('interrupting', true);
    fixture.detectChanges();

    expect(component.inputSending()).toBe(true);
  });

  it('should not be interruptible when disableInterrupt is true', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disableInterrupt', true);
    fixture.componentRef.setInput('sending', false);
    fixture.detectChanges();

    expect(component.inputInterruptible()).toBe(false);
  });

  it('should not be interruptible when sending is true', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('disableInterrupt', false);
    fixture.componentRef.setInput('sending', true);
    fixture.detectChanges();

    expect(component.inputInterruptible()).toBe(false);
  });

  it('should handle loading state with existing messages', () => {
    const messages: ChatMessage[] = [
      {
        type: 'user',
        content: 'Question'
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const aiMessages = debugElement.queryAll(By.css('si-ai-message'));
    expect(aiMessages.length).toBeGreaterThan(0);
  });

  it('should handle signal content updates', () => {
    const contentSignal = signal('Initial content');
    const messages: ChatMessage[] = [
      {
        type: 'ai',
        content: contentSignal
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const markdown = debugElement.query(By.css('si-ai-message si-markdown'));
    expect(markdown.componentInstance.markdown()).toBe('Initial content');

    contentSignal.set('Updated content');
    fixture.detectChanges();

    expect(markdown.componentInstance.markdown()).toBe('Updated content');
  });

  it('should handle empty content signal', () => {
    const contentSignal = signal('');
    const messages: ChatMessage[] = [
      {
        type: 'ai',
        content: contentSignal
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const aiMessage = debugElement.query(By.css('si-ai-message'));
    expect(aiMessage).toBeTruthy();
  });

  it('should apply color variant to underlying container', () => {
    fixture.componentRef.setInput('colorVariant', 'base-1');
    fixture.detectChanges();

    const chatContainer = debugElement.query(By.css('si-chat-container'));
    expect(chatContainer.componentInstance.colorVariant()).toBe('base-1');
  });

  it('should pass noAutoScroll to underlying container', () => {
    fixture.componentRef.setInput('noAutoScroll', true);
    fixture.detectChanges();

    const chatContainer = debugElement.query(By.css('si-chat-container'));
    expect(chatContainer.componentInstance.noAutoScroll()).toBe(true);
  });

  it('should handle user messages with actions', () => {
    const actions: MenuItemAction[] = [
      {
        type: 'action',
        label: 'Edit',
        icon: 'element-edit',
        action: () => {}
      }
    ];

    const messages: ChatMessage[] = [
      {
        type: 'user',
        content: 'User message',
        actions
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();

    const userMessage = debugElement.query(By.css('si-user-message'));
    expect(userMessage.componentInstance.actions()).toEqual(actions);
  });

  it('should update primary and secondary actions when a message changes', async () => {
    const handler = vi.fn();
    const actions: MenuItemAction[] = Array.from({ length: 4 }, (_, index) => ({
      type: 'action',
      label: `Action ${index + 1}`,
      icon: 'element-export',
      action: handler
    }));
    const message: ChatMessage = { type: 'ai', content: 'Response', actions };
    fixture.componentRef.setInput('messages', [message]);
    await fixture.whenStable();

    const updatedMessage: ChatMessage = {
      ...message,
      actions: [actions[3], { ...actions[0], disabled: true }, actions[2], actions[1]]
    };
    fixture.componentRef.setInput('messages', [updatedMessage]);
    await fixture.whenStable();

    await expect.element(page.getByRole('button', { name: 'Action 4' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Action 1' })).toBeDisabled();
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Action 2' }).click();

    expect(handler).toHaveBeenCalledExactlyOnceWith(updatedMessage, actions[1]);
  });

  it('should keep an open action menu usable while content streams and new messages arrive', async () => {
    const handler = vi.fn();
    const content = signal('Initial response');
    const actions: MenuItemAction[] = Array.from({ length: 4 }, (_, index) => ({
      type: 'action',
      label: `Action ${index + 1}`,
      icon: 'element-export',
      action: handler
    }));
    const message: ChatMessage = { type: 'ai', content, actions };
    fixture.componentRef.setInput('messages', [message]);
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    await page.getByRole('button', { name: 'More actions' }).click();
    const menuItem = page.getByRole('menuitem', { name: 'Action 4' });
    menuItem.element().focus();

    content.set('Updated response');
    await fixture.whenStable();
    await expect.element(menuItem).toHaveFocus();

    fixture.componentRef.setInput('messages', [
      message,
      { type: 'user', content: 'Next question' }
    ]);
    await fixture.whenStable();

    await expect.element(menuItem).toHaveFocus();
    await menuItem.click();
    expect(handler).toHaveBeenCalledExactlyOnceWith(message, actions[3]);
  });

  it('should handle messages with more than 3 actions', async () => {
    const actions: MenuItemAction[] = [
      { type: 'action', label: 'Action 1', icon: 'element-icon1', action: () => {} },
      { type: 'action', label: 'Action 2', icon: 'element-icon2', action: () => {} },
      { type: 'action', label: 'Action 3', icon: 'element-icon3', action: () => {} },
      { type: 'action', label: 'Action 4', icon: 'element-icon4', action: () => {} },
      { type: 'action', label: 'Action 5', icon: 'element-icon5', action: () => {} }
    ];

    const messages: ChatMessage[] = [
      {
        type: 'ai',
        content: 'AI response',
        actions
      }
    ];

    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();
    await fixture.whenStable();

    const actionButtons = fixture.nativeElement.querySelectorAll('[siChatMessageAction] button');

    expect(actionButtons).toHaveLength(4);
  });

  describe('auto-scroll on fresh load', () => {
    const getDistanceFromBottom = (el: HTMLElement): number =>
      el.scrollHeight - el.scrollTop - el.clientHeight;

    const createConversationWithTrace = (): ChatMessage[] => [
      { type: 'user', content: 'First question about the dataset structure.' },
      {
        type: 'ai',
        content:
          'Here is a detailed analysis of the dataset and its columns.\n\n- Column A\n- Column B\n- Column C'
      },
      { type: 'user', content: 'Can you inspect the performance bottlenecks?' },
      {
        type: 'activity-trace',
        name: 'Analyzing performance',
        autoExpand: true,
        messages: [
          {
            type: 'activity',
            name: 'Inspecting files',
            content: 'Loaded the dataset and checked memory profile across all partitions.'
          },
          {
            type: 'activity',
            name: 'Evaluating optimizations',
            content: 'Chunked reading reduces peak memory usage significantly.'
          }
        ]
      },
      {
        type: 'ai',
        content: 'Process the file in chunks and stream the aggregation step.'
      }
    ];

    it('should scroll to the bottom when messages with activity traces load after welcome screen', async () => {
      fixture.nativeElement.style.maxHeight = '240px';
      await fixture.whenStable();

      // Starts on the welcome screen
      await expect
        .element(fixture.nativeElement.querySelector('si-ai-welcome-screen'))
        .toBeInTheDocument();

      // Pass messages asynchronously once available
      fixture.componentRef.setInput('messages', createConversationWithTrace());
      await fixture.whenStable();

      const containerEl = fixture.nativeElement.querySelector('.messages-container') as HTMLElement;

      await vi.waitFor(
        () => {
          const traceContent = fixture.nativeElement.querySelector(
            'si-activity-trace .content-motion'
          ) as HTMLElement | null;
          expect(traceContent).toBeTruthy();
          expect(traceContent!.classList.contains('content-enter')).toBe(false);
          expect(traceContent!.getBoundingClientRect().height).toBeGreaterThan(0);
          expect(containerEl.scrollHeight).toBeGreaterThan(containerEl.clientHeight);
          expect(containerEl.textContent).toContain('Process the file in chunks');
          expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
        },
        { timeout: 3000 }
      );
    });

    it('should stay at the top when noAutoScroll is true on fresh load', async () => {
      fixture.nativeElement.style.maxHeight = '240px';
      fixture.componentRef.setInput('noAutoScroll', true);
      await fixture.whenStable();

      fixture.componentRef.setInput('messages', createConversationWithTrace());
      await fixture.whenStable();

      const containerEl = fixture.nativeElement.querySelector('.messages-container') as HTMLElement;

      await vi.waitFor(
        () => {
          expect(containerEl.scrollHeight).toBeGreaterThan(containerEl.clientHeight);
          expect(containerEl.textContent).toContain('Process the file in chunks');
        },
        { timeout: 3000 }
      );
      expect(containerEl.scrollTop).toBe(0);
    });

    it('should not pull user back to bottom when new messages arrive after scrolling up', async () => {
      fixture.nativeElement.style.maxHeight = '240px';
      fixture.componentRef.setInput('messages', createConversationWithTrace());
      await fixture.whenStable();

      const containerEl = fixture.nativeElement.querySelector('.messages-container') as HTMLElement;

      await vi.waitFor(
        () => {
          const traceContent = fixture.nativeElement.querySelector(
            'si-activity-trace .content-motion'
          ) as HTMLElement | null;
          expect(traceContent).toBeTruthy();
          expect(traceContent!.classList.contains('content-enter')).toBe(false);
          expect(traceContent!.getBoundingClientRect().height).toBeGreaterThan(0);
          expect(containerEl.scrollHeight).toBeGreaterThan(containerEl.clientHeight);
          expect(containerEl.textContent).toContain('Process the file in chunks');
          expect(getDistanceFromBottom(containerEl)).toBeLessThanOrEqual(2);
        },
        { timeout: 3000 }
      );

      // User scrolls up to read earlier messages
      containerEl.scrollTop = 0;
      containerEl.dispatchEvent(new Event('scroll'));

      fixture.componentRef.setInput('messages', [
        ...createConversationWithTrace(),
        { type: 'ai', content: 'A newly arrived follow-up answer.' }
      ]);
      await fixture.whenStable();

      await vi.waitFor(() => {
        expect(containerEl.textContent).toContain('A newly arrived follow-up answer.');
      });
      expect(containerEl.scrollTop).toBe(0);
    });
  });
});
