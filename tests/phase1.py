"""Run from any directory with Python Playwright and Chromium installed."""
import os
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
origin = "http://localhost/"
parser = ArgumentParser(description=__doc__)
parser.add_argument("--focused", action="store_true", help="skip the family smoke cases")
args = parser.parse_args()

def serve(route):
    url = route.request.url
    path = (root / url.removeprefix(origin)).resolve()
    if url.startswith(origin) and path.is_relative_to(root) and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get("CHROMIUM") or which("chromium"),
        args=["--enable-unsafe-swiftshader"],
    )
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", serve)
    page.goto(origin + "index.html")
    page.wait_for_function("typeof V3 === 'object' && typeof HIST === 'object'")
    results = page.evaluate((root / "tests/phase1.js").read_text(encoding="utf-8"), args.focused)
    for result in results:
        print(result)
    for error in errors:
        print("PAGE ERROR", error)
    browser.close()
    raise SystemExit(int(bool(errors or any(r.startswith("FAIL") for r in results))))
