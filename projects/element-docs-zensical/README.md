# Siemens Element Docs for Zensical

Install the locally built `siemens-element-docs-zensical` wheel into the same Python environment as Zensical. The wheel includes the rendering templates and stylesheet. The commands below assume you have already configured `extra.element_docs` and run `element-docs extract` from `@siemens/element-docs-extractor` to generate the JSON artifacts.

## Markdown export hook

With Zensical 0.1.2, `llmstxt.preprocess` takes a script path relative to `mkdocs.yml`, not an import name. Create `tools/docs/llms_preprocess.py` next to (not inside) the documentation tree:

```python
from siemens_element_docs_zensical.llms_preprocess import preprocess  # noqa: F401
```

Point your existing `llmstxt` plugin configuration at the shim:

```yaml
plugins:
  - llmstxt:
      preprocess: tools/docs/llms_preprocess.py
```

## Stylesheet and CLI

Install the config hook in `mkdocs.yml` alongside your existing `extra.element_docs` settings:

```yaml
extra:
  element_docs_install: !!python/name:siemens_element_docs_zensical.zensical_navigation.install
```

The hook tells Zensical to publish and load the bundled `_src/docs-builder.css` directly from the installed package and registers the API Jinja macros (`[[ api(...) ]]`, `[[ api_type(...) ]]`, `[[ api_types() ]]`) in both default and API mode. It leaves the site's theme in place, and you don't need to copy the stylesheet into `docs_dir`.

```sh
element-docs-zensical generate-pages
zensical build --clean --strict
```

`element-docs-zensical generate-pages` accepts `--config <path>` (default: `mkdocs.yml`). Relative paths within the config resolve from the config's directory, just as in Zensical.

## Find the template for a piece of API documentation

Start with what you see on the page. A Jinja macro such as `[[ api('SiButtonComponent') ]]` selects what to show; the TypeScript doc comment supplies the text; the Jinja template controls where and how it appears.

- **Card heading, selector, import, or main description:** [`html/symbol.html.jinja`](siemens_element_docs_zensical/templates/html/symbol.html.jinja). The call to `layout.blocks(view.documentation, local)` renders the main description.
- **Inputs, Outputs, Properties, or Methods list:** [`html/macros.html.jinja`](siemens_element_docs_zensical/templates/html/macros.html.jinja). `member_table()` renders each member's name, badges, type, default, and description (`row.documentation`).
- **Related type card or function signature:** [`html/symbol.html.jinja`](siemens_element_docs_zensical/templates/html/symbol.html.jinja) renders the card header. In [`html/macros.html.jinja`](siemens_element_docs_zensical/templates/html/macros.html.jinja), `member_table()` renders member lists and `signatures()` handles standalone functions.
- **An embed for just one member:** [`html/member.html.jinja`](siemens_element_docs_zensical/templates/html/member.html.jinja) uses the same `member_table()` macro as a full card.
- **Bold text, inline code, links, or fenced examples:** In [`shared/content.html.jinja`](siemens_element_docs_zensical/templates/shared/content.html.jinja), `fragments()` formats text within a paragraph; [`html/macros.html.jinja`](siemens_element_docs_zensical/templates/html/macros.html.jinja) provides `blocks()` and [`html/markdown.md.jinja`](siemens_element_docs_zensical/templates/html/markdown.md.jinja) provides Markdown helpers.
- **Generated reference pages under `api/`:** In the [reference page templates](siemens_element_docs_zensical/templates/), `root` and `package` build the overview pages (with `package` also rendering primary entry-point symbols when present), and `entrypoint.md.jinja` writes the Markdown shell and API macro calls for one secondary entry point.

For example, the [Typeahead page](../../docs/components/sorting-filtering/typeahead.md) embeds `SiTypeaheadDirective`, and the [Cards page](../../docs/components/layout-navigation/cards.md) embeds `SiActionCardComponent`. Both main descriptions go through the same `view.documentation` call in `html/symbol.html.jinja`; there is no separate template per Angular declaration kind.
