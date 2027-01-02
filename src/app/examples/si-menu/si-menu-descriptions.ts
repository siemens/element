/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Component, signal } from '@angular/core';
import {
  elementChat,
  elementCopy,
  elementDelete,
  elementExport,
  elementRestore
} from '@siemens/element-icons';
import { addIcons } from '@siemens/element-ng/icon';
import { MenuItem, SiMenuModule } from '@siemens/element-ng/menu';

@Component({
  selector: 'app-sample',
  imports: [SiMenuModule, CdkMenuTrigger],
  templateUrl: './si-menu-descriptions.html',
  host: {
    class: 'p-5'
  }
})
export class SampleComponent {
  readonly view = signal('table');
  readonly showArchived = signal(true);

  readonly icons = addIcons({
    elementChat,
    elementCopy,
    elementDelete,
    elementExport,
    elementRestore
  });

  readonly factoryItems = signal<MenuItem[]>([
    {
      type: 'action',
      label: 'Duplicate',
      description: 'Create a copy in the current folder',
      icon: this.icons.elementCopy,
      action: () => {}
    },
    {
      type: 'group',
      label: 'Export as',
      description: 'Download report in another format',
      icon: this.icons.elementExport,
      children: [
        { type: 'action', label: 'CSV', description: 'Spreadsheet-compatible', action: () => {} },
        { type: 'action', label: 'PDF', description: 'Print-ready document', action: () => {} }
      ]
    },
    {
      type: 'action',
      label: 'Comments',
      description: 'Review unread team discussions and resolve open review threads',
      icon: this.icons.elementChat,
      badge: 3,
      badgeColor: 'info',
      action: () => {}
    },
    { type: 'divider' },
    {
      type: 'checkbox',
      label: 'Show archived',
      description: 'Include archived entries in the list',
      checked: true,
      action: () => this.toggleFactoryArchived()
    },
    {
      type: 'action',
      label: 'Delete',
      description: 'Move permanently to trash',
      icon: this.icons.elementDelete,
      disabled: true,
      action: () => {}
    }
  ]);

  toggleArchived(): void {
    this.showArchived.update(value => !value);
  }

  private toggleFactoryArchived(): void {
    this.factoryItems.update(items =>
      items.map(item => (item.type === 'checkbox' ? { ...item, checked: !item.checked } : item))
    );
  }
}
