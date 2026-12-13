#!/usr/bin/env python3
"""Sinkron rundown antara kanvas desain A4 (claude.ai) dan tab Rundown di Sheet "PPNC Indonesia".

Kanvas dan aplikasi tidak bisa saling memanggil, jadi sinkron dijalankan oleh Claude:
baca kedua sisi, gabungkan dengan baseline sinkron terakhir, lalu tulis balik ke keduanya.
Langkah lengkapnya ada di docs/rundown-canvas.md.

Perintah (tanpa dependensi, cukup python3):
  parse  FILE.dc.html...                 baris rundown dari kanvas (JSON) ke stdout
  sheet  VALUES.json                     hasil get_values tab Rundown -> baris (JSON)
  merge  BASE.json KANVAS.json SHEET.json  gabung 3 arah -> {"rows","gaya","conflicts","log"}
  render FILE.dc.html MERGED.json        tulis ulang tabel per tanggal di FILE (di tempat)
  values MERGED.json                     baris -> nilai untuk update_values Rundown!A2:G

Satu baris = {id, tanggal, mulai, selesai, acara, pic, note}, sama dengan kolom Sheet.
Baris kanvas membawa id lewat atribut data-rd pada <tr>. Tanggal tiap tabel dibaca dari
teks tanggal terdekat di atasnya ("Senin, 14 Desember 2026").
"gaya" menyimpan tampilan baris di kanvas: "sesi" (blok merah, tebal), "ishoma" (abu), "".
"""
import html
import json
import re
import sys
import time

BULAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus',
         'september', 'oktober', 'november', 'desember']
FIELDS = ['tanggal', 'mulai', 'selesai', 'acara', 'pic', 'note']
RED = 'background: rgba(200, 16, 46, .1)'
GREY = 'background: #F4F4F5'
DATE_RE = re.compile(r'(\d{1,2})\s+(' + '|'.join(BULAN) + r')\s+(\d{4})', re.I)
TABLE_RE = re.compile(r'(<table class="t"[^>]*>.*?<tbody>)(.*?)(</tbody>)', re.S)
TR_RE = re.compile(r'<tr([^>]*)>(.*?)</tr>', re.S)
TD_RE = re.compile(r'<td([^>]*)>(.*?)</td>', re.S)


def text(s):
    s = re.sub(r'<br\s*/?>', ' ', s)
    s = re.sub(r'<[^>]+>', '', s)
    return re.sub(r'\s+', ' ', html.unescape(s).replace('\xa0', ' ')).strip()


def hhmm(s):
    m = re.match(r'(\d{1,2})[.:](\d{2})', s.strip())
    return '%02d:%s' % (int(m.group(1)), m.group(2)) if m else ''


def mins(t):
    h, m = t.split(':')
    return int(h) * 60 + int(m)


def tables(src):
    """(match, tanggal) untuk setiap tabel rundown di FILE, urut dari atas."""
    out = []
    for m in TABLE_RE.finditer(src):
        ds = list(DATE_RE.finditer(text(src[:m.start()])))
        tgl = ''
        if ds:
            d = ds[-1]
            tgl = '%s-%02d-%02d' % (d.group(3), BULAN.index(d.group(2).lower()) + 1, int(d.group(1)))
        out.append((m, tgl))
    return out


def parse_rows(src):
    rows, gaya = [], {}
    for m, tgl in tables(src):
        for tr in TR_RE.finditer(m.group(2)):
            tds = TD_RE.findall(tr.group(2))
            if len(tds) < 4:
                continue
            rid = re.search(r'data-rd="([^"]*)"', tr.group(1))
            jam = text(tds[0][1])
            parts = re.split(r'\s*[–—-]\s*', jam)
            divs = re.findall(r'<div[^>]*>(.*?)</div>', tds[2][1], re.S)
            acara, note = (text(divs[0]), ' '.join(text(d) for d in divs[1:])) if divs else (text(tds[2][1]), '')
            r = {'id': rid.group(1) if rid else '', 'tanggal': tgl,
                 'mulai': hhmm(parts[0]) if parts and parts[0] else '',
                 'selesai': hhmm(parts[1]) if len(parts) > 1 else '',
                 'acara': acara, 'pic': text(tds[3][1]), 'note': note}
            attrs = ''.join(a for a, _ in tds)
            r['_gaya'] = 'sesi' if 'rgba(200, 16, 46' in attrs else 'ishoma' if '#F4F4F5' in attrs else ''
            rows.append(r)
    return rows


def cmd_parse(files):
    rows = []
    for f in files:
        rows += parse_rows(open(f, encoding='utf-8').read())
    json.dump(rows, sys.stdout, ensure_ascii=False, indent=1)


def cmd_sheet(path):
    vals = json.load(open(path, encoding='utf-8'))
    vals = vals.get('values', vals) if isinstance(vals, dict) else vals
    rows = []
    for v in vals[1:]:
        v = [str(x) for x in v] + [''] * 7
        if not any(v[:7]):
            continue
        rows.append({'id': v[0], 'mulai': v[1], 'selesai': v[2], 'acara': v[3], 'pic': v[4], 'note': v[5], 'tanggal': v[6]})
    json.dump(rows, sys.stdout, ensure_ascii=False, indent=1)


def same(a, b):
    return all((a.get(k) or '') == (b.get(k) or '') for k in FIELDS)


def cmd_merge(base_p, canvas_p, sheet_p):
    base = json.load(open(base_p, encoding='utf-8')) if base_p != '-' else {'rows': [], 'gaya': {}}
    canvas = json.load(open(canvas_p, encoding='utf-8'))
    sheet = json.load(open(sheet_p, encoding='utf-8'))
    B = {r['id']: r for r in base['rows']}
    gaya = dict(base.get('gaya', {}))
    seen, C, newc = set(), {}, []
    stamp = 'r' + format(int(time.time() * 1000), 'x')
    for i, r in enumerate(canvas):
        if not r['id'] or r['id'] in seen:  # baris baru di kanvas (atau hasil salin baris)
            r = dict(r, id='%sc%d' % (stamp, i))
            newc.append(r['id'])
        seen.add(r['id'])
        C[r['id']] = r
    S = {r['id']: r for r in sheet}
    out, log, conflicts = [], [], []
    for rid in list(dict.fromkeys(list(S) + list(C) + list(B))):
        b, c, s = B.get(rid), C.get(rid), S.get(rid)
        if c and s:
            if same(c, s):
                pick = s
            elif b and same(c, b):
                pick = s; log.append(['aplikasi -> kanvas', 'ubah', s])
            elif b and same(s, b):
                pick = c; log.append(['kanvas -> aplikasi', 'ubah', c])
            else:
                pick = s; conflicts.append({'id': rid, 'kanvas': c, 'aplikasi': s}); log.append(['KONFLIK, dipakai versi aplikasi', 'ubah', s])
        elif c and not s:
            if b and same(c, b):
                log.append(['aplikasi -> kanvas', 'hapus', c]); continue
            if b:
                conflicts.append({'id': rid, 'kanvas': c, 'aplikasi': None})
            pick = c; log.append(['kanvas -> aplikasi', 'tambah' if not b else 'ubah (sudah dihapus di aplikasi)', c])
        elif s and not c:
            if b and same(s, b):
                log.append(['kanvas -> aplikasi', 'hapus', s]); continue
            if b:
                conflicts.append({'id': rid, 'kanvas': None, 'aplikasi': s})
            pick = s; log.append(['aplikasi -> kanvas', 'tambah' if not b else 'ubah (sudah dihapus di kanvas)', s])
        else:
            continue
        row = {k: pick.get(k, '') for k in ['id'] + FIELDS}
        if c:  # tampilan baris mengikuti kanvas; baris baru dari aplikasi ditebak dari namanya
            gaya[rid] = c.get('_gaya', '')
        elif rid not in gaya:
            gaya[rid] = 'sesi' if re.match(r'sesi\b', row['acara'], re.I) else 'ishoma' if re.search('ishoma', row['acara'], re.I) else ''
        out.append(row)
    out.sort(key=lambda r: (r['tanggal'], mins(r['mulai']) if r['mulai'] else -1))
    gaya = {k: v for k, v in gaya.items() if any(r['id'] == k for r in out)}
    json.dump({'rows': out, 'gaya': gaya, 'conflicts': conflicts, 'log': log}, sys.stdout, ensure_ascii=False, indent=1)


def esc(s):
    return html.escape(s or '', quote=False) or '<br>'


def tr_html(r, g):
    jam = r['mulai'].replace(':', '.') + ('–' + r['selesai'].replace(':', '.') if r['selesai'] else '')
    dur = '%d mnt' % (mins(r['selesai']) - mins(r['mulai'])) if r['mulai'] and r['selesai'] else '<br>'
    bg = '; ' + RED if g == 'sesi' else '; ' + GREY if g == 'ishoma' else ''
    tj = 'font-weight: %d; font-variant-numeric: tabular-nums%s' % (700 if g == 'sesi' else 600, bg)
    td = 'text-align: right; color: #52525B' + bg
    if r['note']:
        a = ('<div style="font-weight: 700">%s</div>' if g == 'sesi' else '<div>%s</div>') % esc(r['acara'])
        a += '<div style="color: #3F3F46">%s</div>' % esc(r['note'])
        ta = ' style="%s"' % bg[2:] if bg else ''
    else:
        a = esc(r['acara'])
        ta = ' style="font-weight: 700%s"' % bg if g == 'sesi' else ' style="%s; color: #52525B"' % GREY if g == 'ishoma' else ''
    tp = ' style="font-weight: 700%s"' % bg if g == 'sesi' else ' style="%s"' % GREY if g == 'ishoma' else ''
    return ('<tr data-rd="%s"><td style="%s">%s</td><td style="%s">%s</td><td%s>%s</td><td%s>%s</td></tr>'
            % (html.escape(r['id']), tj, esc(jam), td, dur, ta, a, tp, esc(r['pic'])))


def cmd_render(path, merged_p):
    merged = json.load(open(merged_p, encoding='utf-8'))
    src = open(path, encoding='utf-8').read()
    old = {r['id']: r for r in parse_rows(src) if r['id']}
    olds = {}
    for m, _ in tables(src):  # html lama per id, supaya baris yang tidak berubah tetap persis
        for tr in TR_RE.finditer(m.group(2)):
            k = re.search(r'data-rd="([^"]*)"', tr.group(1))
            if k:
                olds[k.group(1)] = tr.group(0)
    out, pos = [], 0
    for m, tgl in tables(src):
        rows = [r for r in merged['rows'] if r['tanggal'] == tgl]
        lines = []
        for r in rows:
            g = merged['gaya'].get(r['id'], '')
            o = old.get(r['id'])
            keep = o and same(o, r) and o['_gaya'] == g and r['id'] in olds
            lines.append(olds[r['id']] if keep else tr_html(r, g))
        out.append(src[pos:m.start(2)] + '\n' + '\n'.join(lines) + '\n')
        pos = m.end(2)
    out.append(src[pos:])
    open(path, 'w', encoding='utf-8').write(''.join(out))


def cmd_values(merged_p):
    merged = json.load(open(merged_p, encoding='utf-8'))
    vals = [[r['id'], r['mulai'], r['selesai'], r['acara'], r['pic'], r['note'], r['tanggal']] for r in merged['rows']]
    json.dump(vals, sys.stdout, ensure_ascii=False)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    {'parse': lambda: cmd_parse(a[1:]), 'sheet': lambda: cmd_sheet(a[1]), 'merge': lambda: cmd_merge(a[1], a[2], a[3]),
     'render': lambda: cmd_render(a[1], a[2]), 'values': lambda: cmd_values(a[1])}[a[0]]()
