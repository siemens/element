(function () {
  'use strict';

  const gridIcon =
    '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path d="M208 224H80c-8.84 0-16-7.16-16-16V80c0-8.84 7.16-16 16-16h128c8.84 0 16 7.16 16 16v128c0 8.84-7.16 16-16 16M96 192h96V96H96zm336 32H304c-8.84 0-16-7.16-16-16V80c0-8.84 7.16-16 16-16h128c8.84 0 16 7.16 16 16v128c0 8.84-7.16 16-16 16m-112-32h96V96h-96zm112 256H304c-8.84 0-16-7.16-16-16V304c0-8.84 7.16-16 16-16h128c8.84 0 16 7.16 16 16v128c0 8.84-7.16 16-16 16m-112-32h96v-96h-96zm-112 32H80c-8.84 0-16-7.16-16-16V304c0-8.84 7.16-16 16-16h128c8.84 0 16 7.16 16 16v128c0 8.84-7.16 16-16 16M96 416h96v-96H96z"/></svg>';
  const listIcon =
    '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path d="M432 272H159c-8.84 0-16-7.16-16-16s7.16-16 16-16h273c8.84 0 16 7.16 16 16s-7.16 16-16 16m0-112H159c-8.84 0-16-7.16-16-16s7.16-16 16-16h273c8.84 0 16 7.16 16 16s-7.16 16-16 16m0 224H159c-8.84 0-16-7.16-16-16s7.16-16 16-16h273c8.84 0 16 7.16 16 16s-7.16 16-16 16"/><circle cx="80" cy="144" r="16"/><circle cx="80" cy="256" r="16"/><circle cx="80" cy="368" r="16"/></svg>';

  function initComponentIndex() {
    const grids = [...document.querySelectorAll('.component-grid')];
    if (!grids.length) {
      return;
    }

    const firstHeading = grids[0].previousElementSibling;
    if (!firstHeading || firstHeading.tagName !== 'H2') {
      return;
    }

    const index = document.createElement('div');
    index.className = 'component-index';
    const toolbar = document.createElement('div');
    toolbar.className = 'component-index__toolbar';
    const toggle = document.createElement('div');
    toggle.className = 'component-view-toggle';
    toggle.setAttribute('role', 'group');
    toggle.setAttribute('aria-label', 'Component display');
    toggle.innerHTML = `<button type="button" class="component-view-toggle__button" data-view="grid" aria-label="Grid view" aria-pressed="true" title="Grid view">${gridIcon}</button><button type="button" class="component-view-toggle__button" data-view="list" aria-label="List view" aria-pressed="false" title="List view">${listIcon}</button>`;
    firstHeading.before(index);
    toolbar.append(toggle);
    index.append(toolbar);

    for (const grid of grids) {
      const heading = grid.previousElementSibling;
      if (!heading || heading.tagName !== 'H2') {
        continue;
      }

      const section = document.createElement('section');
      section.className = 'component-section';
      section.setAttribute('aria-labelledby', heading.id);
      const header = document.createElement('div');
      header.className = 'component-section__header';
      section.append(header, grid);
      header.append(heading);
      index.append(section);
    }

    const setView = view => {
      for (const grid of grids) {
        grid.dataset.view = view;
      }
      for (const button of toggle.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.view === view));
      }
    };

    toggle.addEventListener('click', event => {
      const button = event.target.closest('button[data-view]');
      if (button && toggle.contains(button)) {
        setView(button.dataset.view);
      }
    });

    const siteHeader = document.querySelector('.md-header');
    if (siteHeader) {
      const updateOffset = () => {
        const height =
          getComputedStyle(siteHeader).position === 'sticky' ? siteHeader.offsetHeight : 0;
        document.documentElement.style.setProperty('--component-index-sticky-top', `${height}px`);
      };
      new ResizeObserver(updateOffset).observe(siteHeader);
      updateOffset();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initComponentIndex);
  } else {
    initComponentIndex();
  }
})();
