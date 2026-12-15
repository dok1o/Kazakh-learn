#!/usr/bin/env python3
"""Resumable, review-only discovery. No admission or TOC publication side effects.
Import legally obtained HTML: --html FILE --url SOURCE; optionally --fetch URL.
Raw snapshots stay ignored. Only metadata/link candidates enter the registry.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse
from urllib.request import urlopen, Request

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.cache/textbook-discovery'
ALLOWED = {'www.gov.kz', 'old.adilet.zan.kz', 'adilet.zan.kz', 'free.atamura.kz',
           'mektep.kz', 'www.armanpv.com', 'expert.study-inn.kz', 'almatykitap.kz', 'zhazushy.kz'}


def normalize(value):
    return re.sub(r'[^\w]+', ' ', value.casefold().replace('i', 'і')).strip()


class TableParser(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.url, self.rows, self.cells, self.links = url, [], [], []
        self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == 'tr':
            self.cells, self.links = [], []
        if tag in ('td', 'th'):
            self.cell = []
        if tag == 'br' and self.cell is not None:
            self.cell.append(' ')
        if tag == 'a' and self.cell is not None:
            href = dict(attrs).get('href', '')
            target = urljoin(self.url, href)
            if urlparse(target).scheme in ('https', 'http'):
                self.links.append(target)

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if tag in ('td', 'th') and self.cell is not None:
            self.cells.append(' '.join(''.join(self.cell).split()))
            self.cell = None
        if tag == 'tr' and self.cells:
            self.rows.append({'cells': self.cells[:], 'links': list(dict.fromkeys(self.links))})


def extract(html, url):
    parser = TableParser(url)
    parser.feed(html)
    context, result = [], []
    for row in parser.rows:
        if len(row['cells']) < 4:
            context = (context + row['cells'])[-8:]
            continue
        if not any(re.search(r'қазақ|әліппе|ана тілі|әдебиет', c, re.I) for c in row['cells'][1:2]):
            continue
        row['context'] = context[:]
        row['sourceUrl'] = url
        row['identityStatus'] = 'candidate-needs-edition-review'
        row['id'] = hashlib.sha256(json.dumps([url, context, row['cells']], ensure_ascii=False).encode()).hexdigest()[:20]
        result.append(row)
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--html', type=Path)
    p.add_argument('--url')
    p.add_argument('--fetch')
    p.add_argument('--refresh', action='store_true')
    args = p.parse_args()
    url = args.fetch or args.url
    if not url or not (args.html or args.fetch):
        p.error('Use --html FILE --url SOURCE or --fetch URL')
    CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha256(url.encode()).hexdigest()
    snapshot = CACHE / (key + '.html')
    history = CACHE / 'history.jsonl'
    try:
        if args.html:
            raw = args.html.read_bytes()
        elif snapshot.exists() and not args.refresh:
            raw = snapshot.read_bytes()
        else:
            if urlparse(url).hostname not in ALLOWED:
                raise ValueError('Not an approved public discovery source')
            with urlopen(Request(url, headers={'User-Agent': 'TIL-Metadata-Discovery/1.0'}), timeout=20) as response:
                if urlparse(response.url).hostname not in ALLOWED:
                    raise ValueError('Redirect outside approved sources')
                raw = response.read(10_000_001)
            if len(raw) > 10_000_000:
                raise ValueError('HTML exceeds 10MB metadata limit')
        rows = extract(raw.decode('utf-8-sig'), url)
        if not rows:
            raise ValueError('No relevant table rows: SPA, wrong encoding or source layout requires review')
        snapshot.write_bytes(raw)
        registry = CACHE / 'candidates.json'
        existing = json.loads(registry.read_text()) if registry.exists() else []
        merged = {r['id']: r for r in existing}
        merged.update({r['id']: r for r in rows})
        registry.write_text(json.dumps(list(merged.values()), ensure_ascii=False, indent=2))
        event = {'url': url, 'status': 'candidates-only', 'count': len(rows), 'sha256': hashlib.sha256(raw).hexdigest()}
    except Exception as error:
        event = {'url': url, 'status': 'failed', 'reason': str(error)}
    with history.open('a') as out:
        out.write(json.dumps(event, ensure_ascii=False) + '\n')
    print(json.dumps(event, ensure_ascii=False))
    if event['status'] == 'failed':
        raise SystemExit(1)


if __name__ == '__main__':
    main()
