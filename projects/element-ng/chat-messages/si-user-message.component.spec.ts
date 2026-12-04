/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, DebugElement, inputBinding, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MenuItemAction } from '@siemens/element-ng/menu';
import { page, userEvent } from 'vitest/browser';

import { Attachment } from './si-attachment-list.component';
import { SiUserMessageComponent as TestComponent } from './si-user-message.component';

@Component({
  imports: [TestComponent],
  template: `<si-user-message>
    <span data-testid="projected-content">Projected user content</span>
  </si-user-message>`
})
class ProjectedContentHostComponent {}

describe('SiUserMessageComponent', () => {
  let fixture: ComponentFixture<TestComponent>;
  let debugElement: DebugElement;
  let content: WritableSignal<string>;
  let actions: WritableSignal<MenuItemAction[]>;
  let secondaryActions: WritableSignal<MenuItemAction[]>;
  let attachments: WritableSignal<Attachment[]>;
  let actionParam: WritableSignal<unknown>;

  beforeEach(() => {
    content = signal('');
    actions = signal<MenuItemAction[]>([]);
    secondaryActions = signal<MenuItemAction[]>([]);
    attachments = signal<Attachment[]>([]);
    actionParam = signal<unknown>(undefined);

    fixture = TestBed.createComponent(TestComponent, {
      bindings: [
        inputBinding('content', content),
        inputBinding('actions', actions),
        inputBinding('secondaryActions', secondaryActions),
        inputBinding('attachments', attachments),
        inputBinding('actionParam', actionParam)
      ]
    });
    debugElement = fixture.debugElement;
  });

  it('should use end alignment for chat message', async () => {
    await fixture.whenStable();

    const chatMessage = debugElement.query(By.css('si-chat-message'));
    expect(chatMessage.componentInstance.alignment()).toBe('end');
  });

  it('should project content when content input is empty', async () => {
    const hostFixture = TestBed.createComponent(ProjectedContentHostComponent);
    await hostFixture.whenStable();

    const projectedContent = hostFixture.nativeElement.querySelector(
      'si-chat-message [data-testid="projected-content"]'
    );
    expect(projectedContent).toHaveTextContent('Projected user content');
  });

  it('should render text content', async () => {
    content.set('User message');
    await fixture.whenStable();

    const textContent = fixture.nativeElement.querySelector('si-chat-message .text-pre-wrap');
    expect(textContent).toHaveTextContent('User message');
  });

  it('should render action buttons when actions are provided', async () => {
    actions.set([
      {
        type: 'action',
        label: 'Edit',
        icon: 'element-edit',
        action: () => {}
      }
    ]);
    await fixture.whenStable();

    const actionButtons = fixture.nativeElement.querySelectorAll('[siChatMessageAction] button');
    expect(actionButtons).toHaveLength(1);
    expect(actionButtons[0]).toHaveAttribute('aria-label', 'Edit');
  });

  it('should reveal a focused action button when showing its tooltip', async () => {
    fixture.nativeElement.style.pointerEvents = 'none';
    actions.set([{ type: 'action', label: 'Edit', icon: 'element-edit', action: () => {} }]);
    await fixture.whenStable();

    const actionGroup = fixture.nativeElement.querySelector('.user-message-actions') as HTMLElement;

    expect(getComputedStyle(actionGroup).opacity).toBe('0');

    await userEvent.tab();
    await fixture.whenStable();

    await expect.element(page.getByRole('button', { name: 'Edit' })).toHaveFocus();
    expect(getComputedStyle(actionGroup).opacity).toBe('1');
    await expect.element(page.getByRole('tooltip', { name: 'Edit' })).toBeInTheDocument();
  });

  it('should not render action buttons when no actions and no secondary actions', async () => {
    actions.set([]);
    secondaryActions.set([]);
    await fixture.whenStable();

    const actionButtons = fixture.nativeElement.querySelectorAll('[siChatMessageAction] button');
    expect(actionButtons).toHaveLength(0);
  });

  it('should render secondary actions menu trigger', async () => {
    secondaryActions.set([
      {
        type: 'action' as const,
        label: 'Delete',
        action: () => {}
      }
    ]);
    await fixture.whenStable();

    const menuTrigger = fixture.nativeElement.querySelector('button.cdk-menu-trigger');
    expect(menuTrigger).toBeTruthy();
  });

  it('should render all action buttons', async () => {
    actions.set([
      {
        type: 'action',
        label: 'Edit',
        icon: 'element-edit',
        action: () => {}
      },
      {
        type: 'action',
        label: 'Copy',
        icon: 'element-export',
        action: () => {}
      }
    ]);
    await fixture.whenStable();

    const actionButtons = fixture.nativeElement.querySelectorAll('[siChatMessageAction] button');
    expect(actionButtons).toHaveLength(2);
    expect(actionButtons[0]).toHaveAttribute('aria-label', 'Edit');
    expect(actionButtons[1]).toHaveAttribute('aria-label', 'Copy');
  });

  it('should render secondary actions menu', async () => {
    secondaryActions.set([
      {
        type: 'action' as const,
        label: 'Delete',
        action: () => {}
      }
    ]);
    await fixture.whenStable();

    const menuTrigger = fixture.nativeElement.querySelector('button.cdk-menu-trigger');
    expect(menuTrigger).toBeTruthy();
  });

  it('should call action with actionParam', async () => {
    const actionSpy = vi.fn();
    const testActions: MenuItemAction[] = [
      {
        type: 'action',
        label: 'Edit',
        icon: 'element-edit',
        action: actionSpy
      }
    ];

    actions.set(testActions);
    actionParam.set('test-param');
    await fixture.whenStable();

    const actionButton = fixture.nativeElement.querySelector('[siChatMessageAction] button');
    actionButton.click();

    expect(actionSpy).toHaveBeenCalledWith('test-param', testActions[0]);
  });

  it('should not render attachment list when no attachments', async () => {
    attachments.set([]);
    await fixture.whenStable();

    const attachmentList = debugElement.query(By.css('si-attachment-list'));
    expect(attachmentList).toBeFalsy();
  });

  it('should render attachment list when attachments are provided', async () => {
    attachments.set([{ name: 'file1.txt' }, { name: 'file2.pdf' }]);
    await fixture.whenStable();

    const attachmentList = debugElement.query(By.css('si-attachment-list'));
    expect(attachmentList).toBeTruthy();
  });
});
