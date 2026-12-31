import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path('/home/antigravity/wedding-gas')
HTML_PATH = ROOT / 'docs' / 'manual-source.html'
OUT_PDF = ROOT / '張琮岱廖美雅_婚禮系統操作說明書.pdf'
ARTIFACT_PDF = Path(
    '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/'
    '2b3c91e5-175c-4030-84d2-613797345a1b/張琮岱廖美雅_婚禮系統操作說明書.pdf'
)

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1240, 'height': 1754})
        page.goto(HTML_PATH.as_uri(), wait_until='networkidle')
        page.evaluate("() => document.fonts.ready")
        loaded_fonts = page.evaluate("""() => {
            return Array.from(document.fonts)
              .filter(f => f.status === 'loaded')
              .map(f => `${f.family} (${f.weight})`);
        }""")
        print("Loaded fonts:", loaded_fonts)

        page.pdf(
            path=str(OUT_PDF),
            format='A4',
            print_background=True,
            prefer_css_page_size=True,
        )
        browser.close()

    ARTIFACT_PDF.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(OUT_PDF, ARTIFACT_PDF)
    print(f"Generated PDF: {OUT_PDF} ({OUT_PDF.stat().st_size:,} bytes)")
    print(f"Copied to artifact: {ARTIFACT_PDF}")

if __name__ == '__main__':
    main()
