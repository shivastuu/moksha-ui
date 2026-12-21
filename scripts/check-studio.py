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


def check_engine(pw, url, engine):
    # Pixel baselines stay Chromium-specific. Exercise behavior and geometry in each engine.
    browser = getattr(pw, engine).launch()
    page = browser.new_page(viewport={"width": 360, "height": 800}, reduced_motion="reduce")
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    sample = page.locator(".sample")
    page.goto(url + "?studio=DatePicker")
    sample.wait_for()
    for width, scheme in [(360, "dark"), (1280, "light")]:
        page.set_viewport_size({"width": width, "height": 900})
        page.get_by_label("Color mode").select_option(scheme)
        expect(page.locator(".canvas [data-ds-scheme]").first).to_have_attribute("data-ds-scheme", scheme)
        sample.scroll_into_view_if_needed()
        check_layout(sample, "DatePicker", width)
        check_calendar(page, sample)
    page.goto(url + "?studio=Combobox")
    field = sample.get_by_role("combobox")
    field.fill("be")
    field.press("End")
    field.press("Enter")
    expect(field).to_have_value("Berlin")
    page.goto(url + "?studio=DataTable")
    sample.get_by_role("button", name="Next page").click()
    expect(sample.get_by_role("status")).to_have_text("Page 2 of 2")
    sample.get_by_role("button", name="Orders").click()
    expect(sample.locator("tbody tr").first).to_contain_text("Orbit")
    page.goto(url + "?studio=CommandPalette")
    launcher = sample.get_by_role("button", name="Open CommandPalette")
    launcher.focus()
    launcher.press("Enter")
    expect(sample.get_by_role("dialog").get_by_role("combobox", name="Search actions")).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog")).to_have_count(0)
    expect(launcher).to_be_focused()
    assert not errors, (engine, errors)
    browser.close()
    print(engine, "date field, calendar, search, paging and focus checks passed")


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=site)) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = "http://127.0.0.1:" + str(server.server_port) + "/"
    if os.getenv("MOKSHA_ENGINE"):
        check_engine(pw, url, os.environ["MOKSHA_ENGINE"])
        server.shutdown()
        raise SystemExit(0)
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
    page.set_viewport_size({"width": 360, "height": 800})

    def visit(view, name="Button", app="banking"):
        page.goto(url + "?studio=" + name + "&view=" + view + "&app=" + app)
        page.locator("section>h1").wait_for()
        assert page.evaluate("document.documentElement.scrollWidth") <= 360, (view, name, app)

    def press(label):
        sample.get_by_role("button", name=label, exact=True).click()

    visit("components", "Combobox")
    field = sample.get_by_role("combobox")
    field.fill("be")
    expect(sample.get_by_role("option")).to_have_count(2)
    field.press("ArrowDown")
    field.press("Enter")
    expect(field).to_have_value("Berlin")

    visit("components", "DataTable")
    press("Next page")
    expect(sample.get_by_role("status")).to_have_text("Page 2 of 2")
    press("Orders")
    expect(sample.locator("tbody tr").first).to_contain_text("Orbit")
    press("Orders")
    expect(sample.locator("tbody tr").first).to_contain_text("Vale")

    expect(sample.get_by_role("status")).to_have_text("Page 1 of 2")
    page.get_by_text("Theme and accessibility inspector", exact=True).click()
    page.get_by_role("button", name="Check accessibility", exact=True).click()
    expect(page.get_by_text("Last scan · 0 rule violations", exact=False)).to_be_visible()
    visit("components", "DateRangePicker")
    sample.locator(".ds-date__button").first.click()
    page.locator(".ds-calendar__day[tabindex='0']").press("PageDown")
    page.keyboard.press("Enter")
    expect(sample.locator(".ds-date__button").last).to_have_attribute("data-empty", "true")

    visit("components", "VirtualizedList")
    viewport = sample.get_by_role("list")
    assert viewport.get_by_role("listitem").count() < 15
    viewport.evaluate("el => el.scrollTop = el.scrollHeight")
    expect(viewport).to_contain_text("Transfer #460")

    visit("components", "CommandPalette")
    press("Open CommandPalette")
    action = page.get_by_role("combobox", name="Search actions")
    expect(action).to_be_visible()
    action.fill("transfer")
    action.press("Enter")
    expect(sample.get_by_role("status")).to_have_text("Action received")
    expect(page.get_by_role("dialog")).to_have_count(0)

    visit("templates")
    press("Send money")
    sample.get_by_role("combobox").fill("Mina")
    sample.get_by_role("option").first.click()
    sample.get_by_label("Amount", exact=True).fill("3000")
    expect(sample.get_by_role("button", name="Review transfer")).to_be_disabled()
    sample.get_by_label("Amount", exact=True).fill("15")
    press("Review transfer")
    press("Simulate transfer")
    press("Back to accounts")
    expect(sample).to_contain_text("2,485")

    visit("templates", app="authentication")
    press("Continue")
    sample.locator("input").first.fill("000000")
    press("Verify code")
    expect(sample).to_contain_text("does not match")
    sample.locator("input").first.fill("381942")
    press("Verify code")
    press("Sign out")

    visit("templates", app="analytics-dashboard")
    sample.get_by_role("radio", name="4 weeks").click()
    sample.locator("input").first.fill("Retail")
    expect(sample.locator("tbody tr")).to_have_count(1)
    press("Show breakdown")
    expect(sample).to_contain_text("Week 4")

    visit("templates", app="store-checkout")
    sample.get_by_label("Demo delivery address").fill("12 Market Street")
    sample.get_by_role("radio", name="Express").click()
    press("Review order")
    expect(sample).to_contain_text("$33.00")
    press("Simulate order")
    press("New order")

    visit("bundles", "DatePicker")
    page.get_by_role("button", name="React Native", exact=True).click()
    page.get_by_label("Filter sizes").fill("DateRangePicker")
    page.locator(".ranking button").click()
    expect(page.locator("section > .import-cost").get_by_text("@moksha-ui/core/DateRangePicker", exact=True)).to_be_visible()

    page.get_by_text("Included modules", exact=False).click()
    expect(page.locator("details .import-cost").get_by_text("DateRangePicker/DateRangePicker.native.js", exact=True)).to_be_visible()
    visit("assistant", "DataTable")
    page.get_by_label("Integration target").select_option("Next.js App Router")
    expect(page.locator(".prompt")).to_contain_text("Next.js App Router")
    expect(page.locator(".prompt")).to_contain_text("@moksha-ui/core/DataTable")

    visit("figma")
    page.get_by_label("Control height", exact=False).press("End")
    href = page.get_by_text("Download tokens").get_attribute("href")
    from urllib.parse import unquote
    assert json.loads(unquote(href.split(",", 1)[1]))["control"]["height"]["$value"] == "64px"
    assert not errors, errors

    assert not issues, issues
    browser.close()
    server.shutdown()
    print(f"{len(catalog)} samples at 4 widths, calendar, prop editor, RTL slide, 18 theme snapshots and axe checks passed")
