"""Run against the static production artifact with Python Playwright and Chromium."""
import http.server
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright, expect


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


os.chdir(Path(__file__).resolve().parents[1] / "apps/docs/dist")
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = "http://127.0.0.1:" + str(server.server_port) + "/"

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
    static = browser.new_page(java_script_enabled=False)
    static.goto(url)
    expect(static.get_by_text("Review transfer")).to_be_visible()
    expect(static.get_by_role("heading", level=1)).to_be_visible()
    static.close()
    page = browser.new_page(has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    page.set_default_timeout(8000)
    page.goto(url)
    page.get_by_text("Review transfer").wait_for()
    for width in [1440, 390, 320]:
        page.set_viewport_size({"width": width, "height": 900})
        assert page.evaluate("document.documentElement.scrollWidth") <= width, width
        if os.getenv("QA_SCREENSHOTS"):
            page.screenshot(path=f"/tmp/moksha-{width}.png")
    page.set_viewport_size({"width": 390, "height": 900})
    page.get_by_role("button", name="Dark mode").click()
    page.locator("select").select_option("2")
    field = page.get_by_label("Amount", exact=True)
    field.fill("-500")
    expect(page.get_by_text("Review transfer")).to_be_disabled()
    field.fill("1.250,75")
    page.get_by_text("Review transfer").click()
    expect(page.locator(".summary")).to_contain_text("1.250,75")
    page.get_by_role("checkbox").check()
    slider = page.get_by_role("button", name="Slide to send")
    slider.scroll_into_view_if_needed()
    rect = slider.bounding_box()
    cdp = page.context.new_cdp_session(page)
    x, y = rect["x"] + 30, rect["y"] + 30
    for end in ["touchCancel", "touchEnd"]:
        for step in range(9):
            cdp.send("Input.dispatchTouchEvent", {
                "type": "touchMove" if step else "touchStart",
                "touchPoints": [{"x": x + (rect["width"] - 60) * .96 * step / 8, "y": y}],
            })
        page.wait_for_function("parseFloat(document.querySelector('.ds-slide').style.getPropertyValue('--ds-slide-progress')) > 0.9")
        cdp.send("Input.dispatchTouchEvent", {"type": end, "touchPoints": []})
        if end == "touchCancel":
            expect(slider).to_have_attribute("data-state", "idle")
            expect(slider).to_have_css("--ds-slide-offset", "0px")
    page.get_by_text("Try again").click()
    slider.press("Enter")
    page.get_by_text("Start again").click()
    for width in [320, 390]:
        page.set_viewport_size({"width": width, "height": 850})
        for story in ["light-and-dark", "all-buttons", "all-inputs"]:
            page.goto(url + "storybook/iframe.html?viewMode=story&id=showcase--" + story)
            page.locator("#showcase").wait_for()
            actual = page.evaluate("document.documentElement.scrollWidth")
            print(story, width, actual)
            assert actual <= width, (story, width, actual)
    assert not errors, errors
    browser.close()
