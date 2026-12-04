"""Bundled callback for Zensical's export-only HTML preprocessing."""

from zensical.config import get_config

from .settings import load_settings
from .structured_content import preprocess_content
from .structured_examples import preprocess_examples


def preprocess(html, output):
  settings = load_settings(get_config())
  if not settings.enabled:
    return html
  html = preprocess_examples(html, settings.examples_dir)
  return preprocess_content(html)
