"""칼럼 공유 이미지(og:image, 1200x630) 생성.

src/index.tsx 의 COLUMNS 목록을 읽어 public/static/og/<slug>.png 를 만들고,
홈 화면용 public/static/og-image.jpg 도 만든다.
이미 있는 이미지는 건너뛴다 (--all 을 주면 전부 다시 생성).

사용: python scripts/make_og_images.py [--all]
필요: Pillow, Windows 기본 글꼴(맑은 고딕)
"""
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src', 'index.tsx')
OUT_DIR = os.path.join(ROOT, 'public', 'static', 'og')
HOME_OUT = os.path.join(ROOT, 'public', 'static', 'og-image.jpg')
FONT_DIR = os.path.join(os.environ.get('WINDIR', r'C:\Windows'), 'Fonts')
BOLD = os.path.join(FONT_DIR, 'malgunbd.ttf')
REGULAR = os.path.join(FONT_DIR, 'malgun.ttf')

W, H = 1200, 630
BLUE = (37, 99, 235)
NAVY = (17, 24, 39)
GRAY = (75, 85, 99)


def read_columns():
    src = open(SRC, encoding='utf-8').read()
    block = src[src.index('const COLUMNS: ColumnInfo[] = ['):]
    block = block[:block.index('\n]')]
    cols = []
    for line in block.splitlines():
        slug = re.search(r"slug: '([^']+)'", line)
        if not slug:
            continue
        cat = re.search(r"category: '([^']+)'", line).group(1)
        title = re.search(r"title: (['\"])(.*)\1 \}", line).group(2)
        cols.append((slug.group(1), cat, title))
    return cols


def wrap(draw, text, font, max_width):
    """공백 단위로 줄바꿈. 한 단어가 너무 길면 글자 단위로 자름."""
    lines, cur = [], ''
    for word in text.split(' '):
        trial = (cur + ' ' + word).strip()
        if draw.textlength(trial, font=font) <= max_width:
            cur = trial
            continue
        if cur:
            lines.append(cur)
        cur = ''
        for ch in word:
            if draw.textlength(cur + ch, font=font) > max_width:
                lines.append(cur)
                cur = ch
            else:
                cur += ch
    if cur:
        lines.append(cur)
    return lines


def background():
    img = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(img)
    for y in range(H):  # 위 흰색 → 아래 연한 파랑
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(255 - 16 * t), int(255 - 9 * t), 255))
    d.rectangle([0, 0, 18, H], fill=BLUE)  # 왼쪽 브랜드 띠
    return img, d


def footer(d):
    f = ImageFont.truetype(BOLD, 30)
    d.text((80, H - 92), '케어넥 마케팅', font=f, fill=BLUE)
    f2 = ImageFont.truetype(REGULAR, 26)
    d.text((80 + d.textlength('케어넥 마케팅', font=f) + 20, H - 88),
           '방문요양 · 주간보호 전문 마케팅 | carenect.kr', font=f2, fill=GRAY)


def make_column(slug, category, title, path):
    img, d = background()
    chip_font = ImageFont.truetype(BOLD, 28)
    label = f'칼럼 · {category}'
    cw = d.textlength(label, font=chip_font)
    d.rounded_rectangle([80, 70, 80 + cw + 44, 70 + 54], radius=27, fill=BLUE)
    d.text((102, 79), label, font=chip_font, fill=(255, 255, 255))

    size = 64
    while True:  # 제목이 3줄 안에 들어갈 때까지 글자 크기 줄이기
        font = ImageFont.truetype(BOLD, size)
        lines = wrap(d, title, font, W - 160)
        if len(lines) <= 3 or size <= 44:
            break
        size -= 4
    lines = lines[:4]
    y = 175
    for line in lines:
        d.text((80, y), line, font=font, fill=NAVY)
        y += int(size * 1.38)
    footer(d)
    img.save(path, optimize=True)


def make_home(path):
    img, d = background()
    d.text((80, 150), '방문요양 · 주간보호 · 요양원', font=ImageFont.truetype(BOLD, 34), fill=BLUE)
    big = ImageFont.truetype(BOLD, 76)
    d.text((80, 215), '보호자가 먼저 찾는 센터,', font=big, fill=NAVY)
    d.text((80, 320), '케어넥 마케팅이 만듭니다', font=big, fill=NAVY)
    footer(d)
    img.save(path, quality=90, optimize=True)


def main():
    force = '--all' in sys.argv
    os.makedirs(OUT_DIR, exist_ok=True)
    made = 0
    for slug, category, title in read_columns():
        path = os.path.join(OUT_DIR, slug + '.png')
        if force or not os.path.exists(path):
            make_column(slug, category, title, path)
            made += 1
    if force or not os.path.exists(HOME_OUT):
        make_home(HOME_OUT)
        made += 1
    print(f'{made}개 이미지 생성')


if __name__ == '__main__':
    main()
