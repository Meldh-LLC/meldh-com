"""Give search the card descriptions and readable table rows on article pages."""
import re
from html import escape

from mkdocs.plugins import CombinedEvent, event_priority


def _table(match):
    # Markdown tables here have one header row and a label in the first column.
    rows = [
        re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>", row, re.S)
        for row in re.findall(r"<tr>(.*?)</tr>", match[0], re.S)
    ]
    if not rows or not rows[0] or any(len(row) != len(rows[0]) for row in rows):
        return match[0]
    paragraphs = []
    for row in rows[1:]:
        cells = [f"{key}: {value}" for key, value in zip(rows[0][1:], row[1:])]
        paragraphs.append("<p>" + ". ".join([row[0], *cells]) + ".</p>")
    return "\n".join(paragraphs)


@event_priority(50)
def _prepare(context, *, page, **kwargs):
    if page.meta.get("og_type") == "article":
        context["_original_article"] = page.content
        summary = escape(page.meta["description"])
        page.content = page.content.replace("</h1>", f"</h1><p>{summary}</p>", 1)
        page.content = re.sub(r"<table>.*?</table>", _table, page.content, flags=re.S)


@event_priority(-50)
def _restore(context, *, page, **kwargs):
    if "_original_article" in context:
        page.content = context.pop("_original_article")


# Material indexes page.content at priority zero, before the page is rendered.
on_page_context = CombinedEvent(_prepare, _restore)
