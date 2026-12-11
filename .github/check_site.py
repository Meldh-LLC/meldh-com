"""Exercise the published layout in a browser before deploying it."""
import argparse
import re
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urljoin, urlparse
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright


@contextmanager
def local_site(directory):
    handler = partial(SimpleHTTPRequestHandler, directory=str(directory.resolve()))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            worker.join()


def check_copy(page):
    # Capture the selection without writing to the system clipboard.
    page.evaluate("""() => {
        window.copied = [];
        document.execCommand = command => {
            if (command !== "copy") return false;
            window.copied.push(getSelection().toString());
            return true;
        };
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText: async text => window.copied.push(text) }
        });
    }""")
    blocks = page.locator("main pre")
    assert blocks.count() >= 2, "Missing Qwen code examples"
    expect(page.locator("main [data-clipboard-target]")).to_have_count(blocks.count())
    for index, block in enumerate(blocks.all(), 1):
        button = block.locator("[data-clipboard-target]")
        assert button.evaluate("""button => {
            const targets = document.querySelectorAll(button.dataset.clipboardTarget);
            return targets.length === 1 && targets[0] === button.closest("pre").querySelector("code");
        }"""), f"Copy {index} must target just its own code block"
        button.press("Enter")
        captured = page.evaluate("window.copied.splice(0)")
        notice = page.locator(".md-dialog__inner")
        expect(notice).to_have_text("Copied to clipboard")
        assert notice.evaluate("""el => getComputedStyle(el).color !==
            getComputedStyle(el.closest('.md-dialog')).backgroundColor"""), "Invisible Copy notice"
        expected = block.locator("code").text_content().removesuffix("\n")
        assert len(captured) == 1 and captured[0].removesuffix("\n") == expected, f"Copy {index} selected the wrong text"


def check_search(page, base):
    def open_search():
        page.goto(base)
        page.get_by_role("button", name="Search", exact=True).click()

    query = page.get_by_role("textbox", name="Search")
    groups = page.locator(".md-search-result__item")
    first_link = groups.first.locator("a").first
    passage = groups.first.locator('a[href*="#"]:visible').first

    def find(phrase, path, section=None):
        # Consecutive queries can return the same page. Wait for the old list to clear.
        query.fill("")
        expect(groups).to_have_count(0, timeout=3000)
        query.fill(phrase)
        expect(first_link, phrase).to_have_attribute("href", re.compile(re.escape(path) + r"(?:[?#]|$)"), timeout=3000)
        if section:
            expect(passage, phrase).to_have_attribute("href", re.compile("#" + re.escape(section) + "$"), timeout=3000)

    qwen = "writing/qwen3-template-thinking/"
    perspectives = "writing/why-we-chose-a-separate-perspectives-model-for-olune/"
    essay = "writing/when-good-philosophy-gets-the-situation-wrong/"
    for case in (("contact", "/", "contact"), ("privacy requests", "privacy/", "changes-and-contact")):
        open_search()
        find(*case)
        destination = passage.evaluate("link => link.href")
        query.press("Enter")
        expect(page).to_have_url(destination)

    def marked_text(phrase):
        open_search()
        find(phrase, qwen)
        query.press("Enter")
        expect(page.locator("main mark[data-md-highlight]").first).to_be_attached()
        # Bracket the highlights in a copy to check their boundaries in the article.
        return page.locator("main").evaluate("""main => {
            const copy = main.cloneNode(true);
            for (const mark of copy.querySelectorAll("mark[data-md-highlight]"))
                mark.replaceWith("[" + mark.textContent + "]");
            return copy.textContent;
        }""")

    counts = marked_text("0 of 288")
    assert "[0] of [288]" in counts, "Missing highlighted counts"
    assert not re.search(r"\d\.\[|\]\.\d", counts), "Partial decimal or version highlight"
    assert "[0.31.2]" in marked_text("0.31.2"), "Missing full version highlight"

    open_search()
    find("Can I quote your research?", "terms/", "published-material")
    find("privacy contact", "privacy/", "changes-and-contact")
    find("terms of service", "terms/")
    find("how long is my data kept", "privacy/", "retention-and-deletion")
    find("research articles", "research/")
    find("response reports", "privacy/", "retention-and-deletion")
    find("38 of 48", perspectives, "what-the-comparison-measured")
    find("94/174", qwen)
    find("ollama show <model> --template", qwen, "recommendations")
    find("Can I quote this?", "terms/", "published-material")
    find("how do I delete a report", "privacy/")
    find("data retention", "privacy/", "retention-and-deletion")
    find("fact retention", essay, "a-correction-has-to-reach-the-advice")
    expect(groups.locator('a[href*="privacy/"]').first).to_be_visible()
    for link in (first_link, passage):
        page.keyboard.press("ArrowDown")
        expect(link).to_be_focused()
        expect(link).to_have_accessible_name(link.locator("h1, h2").inner_text())

    query.focus()
    find("philosophy", essay)
    destination = first_link.evaluate("link => link.href")
    first_link.click()
    expect(page).to_have_url(destination)


def check_site(chromium, base, executable):
    browser = chromium.launch(executable_path=executable)
    page = browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
    try:
        page.goto(urljoin(base, "research/"))
        articles = page.locator(".meldh-feature-link").evaluate_all("links => links.map(a => a.href)")
        assert articles, "The Research archive is empty"
        sitemap = page.request.get(urljoin(base, "sitemap.xml"))
        assert sitemap.ok
        published = {
            urlparse(node.text).path for node in ElementTree.fromstring(sitemap.body()).findall(".//{*}loc")
            if "/writing/" in node.text
        }
        assert published == {urlparse(url).path for url in articles}, "Archive and sitemap differ"
        for url in [base, urljoin(base, "research/"), *articles]:
            page.goto(url)
            research = page.locator("header").get_by_role("link", name="Research", exact=True)
            expect(research).to_be_visible()
            assert research.evaluate("a => a.href") == urljoin(base, "research/")
            if url in articles:
                back = page.get_by_role("link", name="All research", exact=True)
                expect(back).to_be_visible()
                assert back.evaluate("link => link.href") == urljoin(base, "research/")
        page.goto(base)
        results = page.locator(".md-search__output")
        assert results.evaluate("el => el.inert")
        dark = page.get_by_role("button", name="Switch to dark mode")
        dark.focus()
        page.keyboard.press("Space")
        light = page.get_by_role("button", name="Switch to light mode")
        expect(light).to_be_focused()
        page.reload()
        light.focus()
        page.keyboard.press("Enter")
        expect(page.locator("body")).to_have_attribute("data-md-color-scheme", "default")

        for width in (320, 390, 768, 1024, 1440):
            page.set_viewport_size({"width": width, "height": 800})
            for url in [base, urljoin(base, "research/"), *articles]:
                page.goto(url)
                assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), (url, width)
        page.set_viewport_size({"width": 320, "height": 800})
        for path in ("writing/qwen3-template-thinking/", "writing/why-we-chose-a-separate-perspectives-model-for-olune/"):
            url = urljoin(base, path)
            page.goto(url)
            for table in page.locator("main table").all():
                assert table.evaluate("""table => {
                    const area = table.closest('.md-typeset__scrollwrap');
                    return !area || area.scrollWidth <= area.clientWidth + 1;
                }"""), url
        page.get_by_role("link", name="Meldh home", exact=True).click()
        expect(page).to_have_url(base)
        page.goto(urljoin(base, "writing/qwen3-template-thinking/"))
        page.get_by_role("link", name="Jump to the recommendations").click()
        expect(page.locator("#recommendations")).to_be_in_viewport()
        # Section tracking updates the URL after scrolling settles.
        page.wait_for_timeout(600)
        assert urlparse(page.url).fragment == "recommendations"
        page.reload()
        expect(page.locator("#recommendations")).to_be_in_viewport()
        expect(page.locator(".md-header__title .md-header__ellipsis")).to_be_hidden()

        # A copied heading address must survive the debounced section tracker.
        qwen = urljoin(base, "writing/qwen3-template-thinking/")
        fragment = "how-we-tested-answers-to-false-premises"
        page.goto(qwen + "#" + fragment)
        expect(page.locator("#" + fragment)).to_be_in_viewport()
        page.wait_for_timeout(600)
        assert urlparse(page.url).fragment == fragment
        page.reload()
        expect(page.locator("#" + fragment)).to_be_in_viewport()

        # A reader can activate Skip and the shortcut without waiting between keys.
        page.emulate_media(reduced_motion="no-preference")
        page.goto("about:blank")
        page.goto(qwen)
        for key in ("Tab", "Enter", "Tab", "Tab", "Enter"):
            page.keyboard.press(key)
        expect(page.locator("#recommendations")).to_be_in_viewport()
        page.wait_for_timeout(600)
        assert urlparse(page.url).fragment == "recommendations"
        page.emulate_media(reduced_motion="reduce")

        page.goto(qwen)
        page.keyboard.press("Tab")
        expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#main-content")).to_be_focused()
        title = page.locator("main h1")
        expect(title).to_be_in_viewport()
        assert title.evaluate("""h => h.getBoundingClientRect().top >=
            document.querySelector("header").getBoundingClientRect().bottom"""), "Header covers the title"
        check_copy(page)

        page.set_viewport_size({"width": 320, "height": 225})
        page.goto(base)
        search = page.get_by_role("button", name="Search", exact=True)
        search.press("Enter")
        expect(page.get_by_role("textbox", name="Search")).to_be_focused()
        # The theme locks scrolling after the panel opens and restores it on close.
        locked = page.locator("body[data-md-scrolllock]")
        expect(locked).to_be_attached()
        page.keyboard.press("Tab")
        expect(locked).not_to_be_attached()
        expect(search).to_have_attribute("aria-expanded", "false")
        card = page.locator(".meldh-feature-link").first
        expect(card).to_be_focused()
        expect(card.locator("h3")).to_be_in_viewport()

        for width in (390, 1280):
            page.set_viewport_size({"width": width, "height": 800})
            page.goto(base)
            if width == 390:
                page.get_by_role("button", name="Search", exact=True).click()
            field = page.get_by_role("textbox", name="Search")
            field.fill("fact retention")
            hits = page.locator(".md-search-result__link")
            expect(hits.first).to_be_visible()
            clear = page.get_by_role("button", name="Clear", exact=True)
            field.press("Tab")
            if width == 390:
                expect(page.get_by_role("button", name="Close search")).to_be_focused()
                page.keyboard.press("Tab")
            expect(clear).to_be_focused()
            page.keyboard.press("Tab")
            expect(hits.first).to_be_focused()
            page.keyboard.press("Shift+Tab")
            expect(clear).to_be_focused()
            clear.click()
            expect(field).to_have_value("")
            expect(hits).to_have_count(0)
            expect(page.locator(".md-search-result__meta")).to_have_text("Type to start searching")
            field.press("Enter")
            expect(field).to_be_focused()
            expect(page).to_have_url(base)
            if width == 390:
                assert page.locator("main").evaluate("el => !!el.closest('[inert]')")
                page.get_by_role("button", name="Close search").press("Space")
                opener = page.get_by_role("button", name="Search", exact=True)
                expect(opener).to_be_focused()
                opener.press("Enter")
                field.fill("fact retention")
                expect(hits.first).to_be_visible()
                field.press("Escape")
                opener.press("Enter")
                expect(field).to_be_focused()
                expect(page).to_have_url(base)
                page.set_viewport_size({"width": 1280, "height": 800})
                expect(field).not_to_be_focused()
                field.click()
                field.fill("privacy requests")
                expect(hits.first).to_be_visible()
                field.press("Escape")
                assert page.locator("main").evaluate("el => !el.closest('[inert]')")

        page.set_viewport_size({"width": 390, "height": 800})
        for policy in ("privacy", "terms"):
            page.goto(urljoin(base, policy + "/"))
            page.get_by_role("button", name="Menu", exact=True).click()
            contents = page.get_by_role("button", name=f"{policy.title()} table of contents", exact=True)
            expect(contents).to_have_attribute("aria-expanded", "false")
            contents.press("Enter")
            back = page.get_by_role("button", name="Back to main menu from table of contents")
            expect(back).to_be_focused()
            page.keyboard.press("Tab")
            assert page.locator(".md-sidebar--primary .md-nav--secondary").evaluate(
                "node => node.contains(document.activeElement)"
            )
            page.keyboard.press("Escape")
            expect(contents).to_be_focused()
            page.keyboard.press("Escape")
            expect(page.get_by_role("button", name="Menu", exact=True)).to_be_focused()
            page.keyboard.press("Enter")
            contents.press("Enter")
            page.keyboard.press("Tab")
            page.keyboard.press("Enter")
            expect(page.locator("main h2:target")).to_be_focused()

        page.set_viewport_size({"width": 390, "height": 800})
        page.goto(base)
        page.keyboard.press("Tab")
        expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#main-content")).to_be_focused()
        menu = page.get_by_role("button", name="Menu", exact=True)
        drawer = page.locator(".md-sidebar--primary")
        assert drawer.evaluate("panel => panel.inert")
        menu.focus()
        page.keyboard.press("Enter")
        expect(menu).to_have_attribute("aria-expanded", "true")
        close = drawer.get_by_role("button", name="Close menu")
        expect(close).to_be_focused()
        page.keyboard.press("Tab")
        assert drawer.evaluate("panel => panel.contains(document.activeElement)")
        page.keyboard.press("Escape")
        expect(menu).to_be_focused()
        expect(menu).to_have_attribute("aria-expanded", "false")
        assert drawer.evaluate("panel => panel.inert")
        page.keyboard.press("Space")
        close.click()
        expect(menu).to_be_focused()

        legacy = (
            "chat-template-settings-determine-whether-qwen3s-thinking-mode-survives-fine-tuning",
            "deliberation-measurably-reduces-fabrication-under-false-premises",
        )
        for fragment in legacy:
            page.goto("about:blank")
            page.goto(urljoin(base, f"writing/qwen3-template-thinking/#{fragment}"))
            page.wait_for_function("""id => {
                const heading = document.getElementById(id)?.closest("h1, h2");
                if (!heading) return false;
                const top = heading.getBoundingClientRect().top;
                return top >= document.querySelector("header").getBoundingClientRect().bottom && top < innerHeight;
            }""", arg=fragment)

        check_search(page, base)
    finally:
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=Path("site"))
    parser.add_argument("--url", help="Check an existing served site instead")
    parser.add_argument("--chrome", help="Use a locally installed Chromium executable")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        if args.url:
            check_site(playwright.chromium, args.url, args.chrome)
        else:
            with local_site(args.site) as address:
                check_site(playwright.chromium, address, args.chrome)
    print("Navigation and responsive browser checks passed.")
