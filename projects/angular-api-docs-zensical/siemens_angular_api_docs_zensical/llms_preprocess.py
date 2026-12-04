"""Bundled callback for Zensical's export-only HTML preprocessing."""

from zensical.config import get_config

from .renderer import load_renderer
from .settings import load_settings
from .structured import preprocess_api
from .structured_content import preprocess_content
from .structured_examples import preprocess_examples


def preprocess(html, output):
  settings = load_settings(get_config())
  if not settings.enabled:
    return html
  html = preprocess_examples(html, settings.examples_dir)
  html = preprocess_content(html)
  if 'data-api-symbol' not in html:
    return html
  renderer = load_renderer(settings.artifact_path)
  return preprocess_api(html, renderer.adapter.data, output, renderer=renderer)
