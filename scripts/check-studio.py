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


def check_layout(sample, name, width):
    # These invariants catch misplaced content even if a reference image is already wrong.
    problems = sample.evaluate("""root => {
        const issues = [];
        const rect = el => el.getBoundingClientRect();
        const middle = el => rect(el).y + rect(el).height / 2;
        if (document.documentElement.scrollWidth > innerWidth || root.scrollWidth > root.clientWidth + 1)
            issues.push('horizontal overflow');
        for (const field of root.querySelectorAll('.ds-field__control')) {
            for (const part of field.querySelectorAll(
                '.ds-field__input,.ds-field__affix,.ds-field__clear,.ds-date__button>span:first-child,.ds-date__button>svg,.ds-select__chevron'
            )) {
                const delta = middle(part) - middle(field);
                if (Math.abs(delta) > 1) issues.push([part.outerHTML.slice(0, 70), delta]);
            }
            const trigger = field.querySelector('.ds-date__button,.ds-select__input');
            if (!trigger) continue;
            if (Math.abs(rect(trigger).height - field.clientHeight) > 1 ||
                Math.abs(rect(trigger).width - field.clientWidth) > 1) issues.push('incomplete hit area');
            const icon = field.querySelector('svg');
            const rtl = getComputedStyle(field).direction === 'rtl';
            const gap = rtl ? rect(icon).left - rect(field).left : rect(field).right - rect(icon).right;
            const padding = parseFloat(getComputedStyle(field).getPropertyValue('--ds-field-md-padding-x'));
            if (Math.abs(gap - padding - field.clientLeft) > 1) issues.push(['icon inset', gap, padding]);
        }
        const title = root.querySelector('.ds-appbar__title');
        if (title && Math.abs(middle(title) - middle(title.closest('header'))) > 1) issues.push('app bar title');
        const bar = root.querySelector('.ds-progress');
        if (bar) {
            const fill = rect(bar.querySelector('.ds-progress__fill'));
            const rtl = getComputedStyle(bar).direction === 'rtl';
            if (rtl ? fill.left <= rect(bar).left : fill.right >= rect(bar).right) issues.push('progress direction');
        }
        return issues;
    }""")
    assert not problems, (name, width, problems)


def check_calendar(page, sample):
    field = sample.locator('.ds-date')
    # The lower edge used to be outside the clickable button.
    field.click(position={"x": 6, "y": field.bounding_box()["height"] - 5})
    panel = page.locator('.ds-popover')
    expect(panel).to_be_visible()
    result = panel.evaluate("""panel => {
        const rect = el => el.getBoundingClientRect();
        const center = el => rect(el).x + rect(el).width / 2;
        const anchor = panel.parentElement.querySelector('.ds-date');
        const box = rect(panel);
        const expected = Math.max(8, Math.min(center(anchor) - box.width / 2, innerWidth - 8 - box.width));
        const grid = panel.querySelector('.ds-calendar__grid');
        const heads = [...grid.querySelectorAll('th')];
        const days = [...grid.querySelectorAll('tbody button')];
        return {
            positioned: Math.abs(box.x - expected) < 1 && box.top >= 7 && box.bottom <= innerHeight - 7,
            centered: Math.abs(center(grid) - center(panel)) < 1,
            headings: heads.length === 7 && heads.every(h => h.scrollWidth <= h.clientWidth + 1),
            days: days.length === 42 && days.every((d,i) => rect(d).left >= box.left && rect(d).right <= box.right
                && Math.abs(center(d) - center(heads[i % 7])) < 1),
        };
    }""")
    assert all(result.values()), (page.viewport_size, result)
    page.keyboard.press('Escape')
    expect(panel).to_be_hidden()
    expect(field.locator("button")).to_be_focused()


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
    for name in ["Button", "AmountField", "BankCard", "Checkbox", "Slider", "TextField", "DatePicker", "Select", "TransactionRow"]:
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
    catalog = json.loads((site / "registry.json").read_text())["components"]
    for width, region, scheme in [(1320, "0", "dark"), (720, "2", "light"), (360, "3", "dark"), (320, "1", "light")]:
        page.set_viewport_size({"width": width, "height": 900})
        page.get_by_label("Region", exact=True).select_option(region)
        page.get_by_label("Color mode").select_option(scheme)
        for name in catalog:
            page.locator(".catalog").get_by_role("button", name=name, exact=True).evaluate("el => el.click()")
            expect(page.locator("section>h1")).to_have_text(name)
            assert not sample.locator('[role=alert]').filter(has_text="Use valid JSON").count(), name
            assert "Invalid props" not in sample.inner_text(), name
            check_layout(sample, name, width)
            if name == "DatePicker":
                check_calendar(page, sample)
            if name in ("TabBar", "SegmentedControl", "Tabs", "Sidebar"):
                # Check both ends. An RTL indicator can line up initially but move the wrong way.
                for index in [0, 1]:
                    sample.locator("button").nth(index).click()
                    page.wait_for_function("""index => {
                        const root = document.querySelector('.sample');
                        const indicator = root.querySelector('.ds-tabbar__indicator,.ds-segmented__indicator,.ds-tabs__indicator,.ds-sidebar__indicator');
                        const active = root.querySelector('button[aria-current],button[aria-checked=true],button[aria-selected=true]');
                        if (!indicator || active !== root.querySelectorAll('button')[index]) return false;
                        const a = active.getBoundingClientRect(), i = indicator.getBoundingClientRect();
                        return Math.abs(a.left - i.left) <= 1 && Math.abs(a.width - i.width) <= 1
                            && i.top >= a.top - 1 && i.bottom <= a.bottom + 1;
                    }""", arg=index)

    # Stress the empty state and the hit area with the largest Studio spacing and control height.
    for title in ["Spacing", "Control height"]:
        page.get_by_label(title, exact=False).press("End")
    for name, props in [
        ("DatePicker", {"label": "Start date", "placeholder": "Choose a date"}),
        ("Select", {"label": "Plan", "placeholder": "Choose a plan", "options": [{"label": "Monthly", "value": "m"}]}),
    ]:
        page.locator(".catalog").get_by_role("button", name=name, exact=True).click()
        page.get_by_label("Edit props as JSON").fill(json.dumps(props))
        expect(sample.locator("[data-empty]")).to_be_visible()
        check_layout(sample, name, 320)
        if name == "DatePicker":
            check_calendar(page, sample)
            sample.locator(".ds-date__button").click()
            page.locator(".ds-calendar__day[tabindex='0']").press("Enter")
            expect(sample.locator(".ds-date__button")).not_to_have_attribute("data-empty", "true")
            check_layout(sample, name, 320)
        else:
            sample.locator("select").select_option("m")
            check_layout(sample, name, 320)
    page.set_viewport_size({"width": 1320, "height": 900})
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
    print(f"{len(catalog)} samples at 4 widths, calendar, prop editor, RTL slide, 18 theme snapshots and axe checks passed")
