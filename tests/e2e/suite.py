"""Browser workflows for an authorised, disposable demo class with a single student."""
import json
import os
import secrets
import unittest
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("E2E_URL", "http://localhost:3000").rstrip("/") + "/app.html"
API = os.getenv("E2E_API_BASE")
EMAIL = {role: os.environ[f"E2E_{role.upper()}_EMAIL"] for role in ("student", "lecturer", "admin")}
PASSWORD = os.environ["E2E_PASSWORD"]
TAG = secrets.token_hex(5)
FILE = {"name": "algebra.txt", "mimeType": "text/plain", "buffer": b"Quadratic equations"}


def act(page, action):
    return page.locator(f'[data-act="{action}"]')


def go(page, route):
    page.locator(f'aside nav a[href="#{route}"]').click()
    expect(page.locator(".outlet .loading")).to_have_count(0)
    expect(page.locator("h1")).to_be_focused()


def save(page):
    page.locator("dialog[open] [type=submit]").click()
    expect(page.locator("#dialog")).not_to_be_visible()


def select_first(page, name):
    group = page.locator(f'.pick:has([name="{name}"])')
    group.locator("[aria-haspopup]").click()
    group.get_by_role("option").first.click()


def sign_in(page, role, password=PASSWORD):
    page.locator("[name=email]").fill(EMAIL[role])
    page.locator("[name=password]").fill(password)
    page.locator(".auth [type=submit]").click()


class Campus(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = sync_playwright().start()
        cls.browser = cls.p.chromium.launch(executable_path=os.getenv("CHROMIUM"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.p.stop()

    def page(self, role=None, width=1280):
        page = self.browser.new_page(viewport={"width": width, "height": 840},
                                     reduced_motion="reduce")
        self.addCleanup(page.context.close)
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        self.addCleanup(self.assertEqual, errors, [])
        if API:
            page.add_init_script("window.CAMPORA_API_BASE=" + json.dumps(API))
        page.goto(URL + "#login")
        if role:
            sign_in(page, role)
            expect(page.locator(".shell header .role")).to_have_text(role, ignore_case=True)
            page.keyboard.press("Escape")
            expect(page.locator(".welcome")).to_be_visible()
        return page

    def test_01_dashboard(self):
        p = self.page("student")
        for label in ("Attendance", "Today’s classes", "Pending tasks", "Latest announcements"):
            expect(p.locator(".outlet")).to_contain_text(label)
        p.goto(URL + "#people")
        expect(p).to_have_url(URL + "#dashboard")
        p.locator('aside [data-do="logout"]').click()
        expect(p.locator(".auth")).to_be_visible()
        self.assertIsNone(p.evaluate("sessionStorage.getItem('campora.session')"))

    def test_02_attendance(self):
        staff = self.page("lecturer")
        go(staff, "attendance")
        expect(staff.locator("[data-person]")).to_have_count(1)
        act(staff, "all").click()
        expect(act(staff, "yes")).to_have_attribute("aria-pressed", "true")
        staff.locator("[data-undo]").click()
        expect(act(staff, "save")).to_be_disabled()
        act(staff, "remaining").click()
        expect(act(staff, "yes")).to_be_focused()
        act(staff, "yes").click()
        act(staff, "save").click()
        expect(staff.locator(".toast").filter(has_text="Attendance saved")).to_be_visible()
        student = self.page("student")
        expect(student.locator(".welcome")).to_contain_text("100%")

    def test_03_notes(self):
        staff = self.page("lecturer")
        go(staff, "notes")
        act(staff, "upload").click()
        staff.locator("dialog [name=title]").fill(TAG)
        staff.locator("input[type=file]").set_input_files(FILE)
        save(staff)
        p = self.page("student")
        go(p, "notes")
        expect(p.locator(".resultsArea")).to_contain_text(TAG)
        with p.expect_download() as transfer:
            act(p, "download").first.click()
        self.assertEqual(transfer.value.path().read_bytes(), FILE["buffer"])

    def test_04_assignment(self):
        staff = self.page("lecturer")
        go(staff, "assignments")
        act(staff, "create").click()
        staff.locator("dialog [name=title]").fill(TAG)
        staff.locator("dialog textarea").fill("Solve the worksheet.")
        save(staff)
        p = self.page("student")
        go(p, "assignments")
        p.locator("section").filter(has_text=TAG).locator("[data-act=submit]").click()
        p.locator("input[type=file]").set_input_files(FILE)
        save(p)
        staff.reload()
        staff.locator("section").filter(has_text=TAG).locator("[data-act=review]").click()
        expect(staff.locator("tbody [data-act=file]").first).to_be_visible()
        act(staff, "column").first.click()
        expect(staff.locator("th").first).to_have_attribute("aria-sort", "ascending")
        staff.locator("[data-review] input").fill(TAG)
        expect(staff.locator("tbody")).to_have_count(0)
        staff.locator("[data-review] input").fill("")
        expect(staff.locator("tbody")).to_be_visible()

    def test_05_announcements(self):
        staff = self.page("lecturer")
        go(staff, "announcements")
        act(staff, "compose").click()
        staff.locator("dialog [name=title]").fill(TAG)
        staff.locator("dialog textarea").fill("Exam dates are ready.")
        save(staff)
        p = self.page("student")
        go(p, "announcements")
        badge = p.locator("summary").filter(has_text=TAG).locator(".badge")
        expect(badge).to_be_visible()
        act(p, "seen").click()
        expect(badge).to_have_count(0)
        expect(p.locator(".outlet")).to_contain_text(TAG)

    def test_06_admin(self):
        p = self.page("admin")
        go(p, "people")
        act(p, "add").click()
        p.locator("dialog [name=name]").fill(TAG)
        p.locator("dialog [name=email]").fill(TAG+"@example.org")
        p.locator("dialog [name=password]").fill(secrets.token_urlsafe())
        select_first(p, "class_id")
        save(p)
        p.locator("[type=search]").fill(TAG)
        expect(p.locator("tbody")).to_contain_text(TAG)
        go(p, "academics")
        act(p, "subject").click()
        p.locator("dialog [name=name]").fill(TAG)
        select_first(p, "class_id")
        select_first(p, "lecturer_id")
        with p.expect_response("**/api/admin/subjects") as write:
            save(p)
        self.assertTrue(write.value.ok)
        go(p, "reports")
        expect(p.locator("tbody")).to_contain_text(TAG)

        act(p, "column").last.click()
        expect(p.locator("th").last).to_have_attribute("aria-sort", "ascending")
        act(p, "band").last.click()
        expect(p.locator("tbody")).to_contain_text(TAG)
        act(p, "band").nth(1).click()
        expect(p.locator("tbody")).not_to_contain_text(TAG)

    def test_07_mobile_offline(self):
        p = self.page("student", 375)
        self.assertEqual(p.evaluate("document.documentElement.scrollWidth"), 375)
        p.locator(".bottom [data-do=more]").click()
        p.locator("dialog [data-mode-choice=dark]").click()
        p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        p.reload()
        expect(p.locator("html")).to_have_attribute("data-theme", "dark")
        expect(p.locator(".welcome")).to_be_visible()
        p.goto(URL + "#attendance")
        expect(p.locator(".insight")).to_be_visible()
        p.wait_for_function("navigator.serviceWorker.controller !== null")
        p.context.set_offline(True)
        p.wait_for_function("!navigator.onLine")
        p.reload()
        expect(p.locator("h1")).to_contain_text("offline")

        p.context.set_offline(False)
        p.get_by_text("Try again", exact=True).click()
        expect(p.locator(".insight")).to_be_visible()
        expect(p).to_have_url(URL + "#attendance")

    def test_08_errors(self):
        p = self.page()
        sign_in(p, "student", secrets.token_urlsafe())
        expect(p.locator(".formError")).to_contain_text("Wrong email or password")
        sign_in(p, "student")
        expect(p.locator(".shell")).to_be_visible()
        p.keyboard.press("Escape")
        expect(p.locator(".welcome")).to_be_visible()
        p.route("**/api/me/attendance", lambda r: r.fulfill(status=401, json={"error":"Please log in again"},
                headers={"Access-Control-Allow-Origin":"*"}), times=1)
        p.locator('aside a[href="#attendance"]').click()
        expect(p.locator(".auth")).to_be_visible()
        sign_in(p, "student")
        expect(p.locator(".insight")).to_be_visible()
        expect(p).to_have_url(URL+"#attendance")


if __name__ == "__main__":
    unittest.main(verbosity=2)
