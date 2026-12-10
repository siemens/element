/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { type Link, type Node, type Parent } from 'mdast';

import { SiMarkdownOptions } from './si-markdown-options';
import { SiMarkdownComponent } from './si-markdown.component';
import { SiMarkdownExtensionComponent } from './si-markdown.types';

@Component({
  selector: 'si-test-custom-link',
  template: '<span class="custom-link">{{ url() }}</span>'
})
class CustomLinkComponent implements SiMarkdownExtensionComponent {
  readonly node = input.required<Node>();
  readonly parent = input.required<Parent>();
  readonly options = input<any>();
  protected readonly url = computed(() => (this.node() as Link).url);
}

describe('SiMarkdownComponent', () => {
  let fixture: ComponentFixture<SiMarkdownComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(SiMarkdownComponent);
    element = fixture.nativeElement;
  });

  it('does not render a fragment for empty markdown', async () => {
    await fixture.whenStable();
    await fixture.whenStable();

    expect(element.querySelector('si-markdown-fragment')).toBeNull();
  });

  it('renders markdown using the built-in templates', async () => {
    fixture.componentRef.setInput(
      'markdown',
      `# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6

A paragraph with [a link](https://element.siemens.io "Element"), *emphasized*, **important**, and ~~deleted~~ text.[^1]

> A quoted paragraph.

- Unordered item
- [x] Completed task
- [ ] Open task

3. Third item
4. Fourth item

| Left | Center | Right |
| :--- | :----: | ---: |
| One | Two | Three |

![Sample image](https://example.com/image.png "Sample title")

---

First line  
Second line
`
    );
    await fixture.whenStable();
    await vi.waitFor(() => expect(element.querySelectorAll('td')).toHaveLength(3));

    expect(element.querySelector('.h1')).toHaveTextContent('Heading 1');
    expect(element.querySelector('.h2')).toHaveTextContent('Heading 2');
    expect(element.querySelector('.h3')).toHaveTextContent('Heading 3');
    expect(element.querySelector('.h4')).toHaveTextContent('Heading 4');
    expect(element.querySelector('.h5')).toHaveTextContent('Heading 5');
    expect(element.querySelector('.h6')).toHaveTextContent('Heading 6');
    expect(element.querySelector('p')).toMatchTextContent(
      'A paragraph with a link, emphasized, important, and deleted text.'
    );
    expect(element.querySelector('blockquote')).toHaveTextContent('A quoted paragraph.');
    expect(element.querySelector('a')).toHaveAttribute('href', 'https://element.siemens.io');
    expect(element.querySelector('a')).toHaveAttribute('title', 'Element');
    expect(element.querySelector('em')).toHaveTextContent('emphasized');
    expect(element.querySelector('strong')).toHaveTextContent('important');
    expect(element.querySelector('del')).toHaveTextContent('deleted');
    expect(element.querySelector('ul')).toHaveTextContent('Unordered itemCompleted taskOpen task');
    expect(element.querySelector('ol')).toHaveAttribute('start', '3');
    expect(element.querySelectorAll('li')).toHaveLength(5);
    expect(element.querySelectorAll('input[type="checkbox"]')).toHaveLength(2);
    expect(element.querySelectorAll('input[type="checkbox"]')[0]).toBeChecked();
    expect(element.querySelectorAll('input[type="checkbox"]')[1]).not.toBeChecked();
    expect(element.querySelector('si-markdown-table')).not.toBeNull();
    expect(element.querySelector('table')).toHaveClass('markdown-table', 'table', 'mb-0');
    expect(element.querySelectorAll('th')).toHaveLength(3);
    expect(element.querySelectorAll('th')[0]).toHaveStyle({ textAlign: 'left' });
    expect(element.querySelectorAll('th')[1]).toHaveStyle({ textAlign: 'center' });
    expect(element.querySelectorAll('th')[2]).toHaveStyle({ textAlign: 'right' });
    expect(element.querySelector('img')).toHaveAttribute('src', 'https://example.com/image.png');
    expect(element.querySelector('img')).toHaveAttribute('alt', 'Sample image');
    expect(element.querySelector('img')).toHaveAttribute('title', 'Sample title');
    expect(element.querySelector('hr')).toBeInTheDocument();
    expect(element.querySelector('br')).toBeInTheDocument();
  });

  it('renders link and image references using their definitions', async () => {
    fixture.componentRef.setInput(
      'markdown',
      `[foo]: /url "title"

[foo]

The reference can be used multiple times like here [foo]

![Building image as reference][imageref]

[imageref]: ./assets/images/building-1.webp

![imageref][]`
    );
    await fixture.whenStable();
    await expect.poll(() => element.querySelectorAll('img')).toHaveLength(2);

    const links = element.querySelectorAll('a');
    const images = element.querySelectorAll('img');

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveTextContent('foo');
    expect(links[0]).toHaveAttribute('href', '/url');
    expect(links[0]).toHaveAttribute('title', 'title');
    expect(links[1]).toHaveTextContent('foo');
    expect(links[1]).toHaveAttribute('href', '/url');
    expect(images[0]).toHaveAttribute('src', './assets/images/building-1.webp');
    expect(images[0]).toHaveAttribute('alt', 'Building image as reference');
    expect(images[1]).toHaveAttribute('src', './assets/images/building-1.webp');
    expect(images[1]).toHaveAttribute('alt', 'imageref');
  });

  it('renders sanitized inline HTML', async () => {
    fixture.componentRef.setInput(
      'markdown',
      '<img class="unsafe-html" src="image.png" onerror="alert()">'
    );
    await fixture.whenStable();
    await expect.poll(() => element.querySelector('.unsafe-html')).toBeInTheDocument();

    const unsafeImage = element.querySelector('.unsafe-html');

    expect(unsafeImage).not.toHaveAttribute('onerror');
  });

  it('replaces existing type handlers without duplicating templates', async () => {
    const options = new SiMarkdownOptions().installExtension({
      types: [{ type: 'link', component: CustomLinkComponent }]
    });

    expect(options.getTypeHandlers().filter(handler => handler.type === 'link')).toHaveLength(1);

    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('markdown', '[Example](https://example.com)');
    await fixture.whenStable();
    await expect.poll(() => element.querySelector('.custom-link')).toBeInTheDocument();

    expect(element.querySelector('.custom-link')).toHaveTextContent('https://example.com');
    expect(element.querySelector('si-markdown-link')).toBeNull();
  });
});
