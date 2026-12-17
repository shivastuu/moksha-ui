"""Check the production docs using a local server, with external requests blocked."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import threading
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
site = root / "apps/docs/dist"
baseline = root / "scripts/visual"
baseline.mkdir(exist_ok=True)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def snapshot(locator, name):
    path = baseline / (name + ".png")
    if os.getenv("UPDATE_VISUALS") == "1":
        locator.screenshot(path=path, animations="disabled")
        return
    actual = Path("visual-results") / path.name
    locator.screenshot(path=actual, animations="disabled")
    before = Image.open(path).convert("RGB")
    after = Image.open(actual).convert("RGB")
    assert before.size == after.size, (name, before.size, after.size)
    difference = ImageChops.difference(before, after)
    # Ignore small antialiasing changes between Chromium patch releases.
    changed = sum(difference.convert("L").histogram()[36:])
    assert changed / (before.width * before.height) < 0.025, (name, changed)


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=site)) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = "http://127.0.0.1:" + str(server.server_port) + "/"
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 1320, "height": 900}, reduced_motion="reduce")
    page.set_default_timeout(12000)
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "?studio=Button")
    sample = page.locator(".sample")
    sample.wait_for()
    page.add_script_tag(path=str(root / "node_modules/axe-core/axe.min.js"))
    issues = []
    for name in ["Button", "AmountField", "BankCard", "Checkbox", "Slider", "TextField", "DatePicker", "TransactionRow"]:
        page.locator(".catalog").get_by_role("button", name=name, exact=True).click()
        for scheme in ["light", "dark"]:
            page.get_by_label("Color mode").select_option(scheme)
            expect(page.locator(".canvas [data-ds-scheme]").first).to_have_attribute("data-ds-scheme", scheme)
            snapshot(sample, name + "-" + scheme)
            violations = page.evaluate("""async () => (await axe.run('.sample', {
                runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
            })).violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)])""")
            if violations:
                issues.append([name, scheme, violations])
    for name in json.loads((site / "registry.json").read_text())["components"]:
        page.locator(".catalog").get_by_role("button", name=name, exact=True).click()
        expect(page.locator("section>h1")).to_have_text(name)
        assert "Invalid props" not in sample.inner_text(), name
    page.locator(".catalog").get_by_role("button", name="Button", exact=True).click()
    page.get_by_label("Edit props as JSON").fill('{"children":"Try it"}')
    expect(sample.get_by_role("button")).to_have_text("Try it")
    page.get_by_label("Region").select_option("3")
    page.locator(".catalog").get_by_role("button", name="SlideToConfirm").click()
    knob = page.locator(".ds-slide__knob")
    knob.scroll_into_view_if_needed()
    rect = knob.bounding_box()
    track = page.locator(".ds-slide").bounding_box()
    assert rect["x"] > track["x"] + track["width"] / 2
    page.mouse.move(rect["x"] + 20, rect["y"] + 20)
    page.mouse.down()
    page.mouse.move(track["x"] + 22, rect["y"] + 20, steps=8)
    page.mouse.up()
    expect(page.locator(".ds-slide")).to_have_attribute("data-state", "done")
    page.set_viewport_size({"width": 360, "height": 800})
    assert page.evaluate("document.documentElement.scrollWidth") <= 360
    assert not errors, errors
    assert not issues, issues
    browser.close()
    server.shutdown()
    print("Catalog, prop editor, RTL slide, mobile layout, 16 theme snapshots and axe checks passed")
