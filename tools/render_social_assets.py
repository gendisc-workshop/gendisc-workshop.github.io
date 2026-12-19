"""Render branded social and fallback icons. Requires Pillow; no website dependency."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets'
FONTS = Path('/System/Library/Fonts/Supplemental')
SCALE = 2
PAPER = '#fcfcf8'
INK = '#193e34'
GREEN = '#286746'
MUTED = '#5d7065'


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size * SCALE)


def mark(image, box, subtle=False):
    """Reproduce the site's existing concentric-circle favicon at export resolution."""
    x, y, size = box
    d = ImageDraw.Draw(image)
    k = size / 48
    def point(a, b):
        return ((x + a*k)*SCALE, (y + b*k)*SCALE)
    cx, cy = point(21, 27)
    for radius, colour, width in [(18.5, '#c9dce0', 1.5), (12.25, '#90b5bb', 1.75), (6.5, '#0e5b63', 2.1)]:
        if subtle:
            colour = {18.5:'#d9e2d2', 12.25:'#c4d4bd', 6.5:'#98b39a'}[radius]
        r = radius*k*SCALE
        rect = [cx-r, cy-r, cx+r, cy+r]
        if radius == 18.5:
            for angle in range(0, 360, 18):
                d.arc(rect, angle, angle+9, fill=colour, width=max(1, round(width*k*SCALE)))
        else:
            d.ellipse(rect, outline=colour, width=max(1, round(width*k*SCALE)))
    r=2.35*k*SCALE
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=GREEN if subtle else '#0e5b63')
    d.polygon([point(a,b) for a,b in [(37,3),(39.8,7.2),(44,10),(39.8,12.8),(37,17),(34.2,12.8),(30,10),(34.2,7.2)]],fill='#b95612')


def draw_social():
    im=Image.new('RGB',(1200*SCALE,630*SCALE),PAPER)
    d=ImageDraw.Draw(im)
    def rect(box,fill): d.rectangle(tuple(round(v*SCALE) for v in box),fill=fill)
    def txt(pos,text,name,size,fill=INK):
        d.text(tuple(v*SCALE for v in pos),text,font=font(name,size),fill=fill)
    rect((0,0,1200,9),INK)
    rect((882,9,1200,630),'#edf1e6')
    mark(im,(920,167,250),True)
    mark(im,(54,44,46))
    txt((110,42),'GenDisc','Arial Bold.ttf',34)
    txt((57,118),'ICLR 2027 WORKSHOP  /  INAUGURAL EDITION','Arial Bold.ttf',15,GREEN)
    txt((54,177),'Principles of','Georgia.ttf',52)
    txt((51,245),'Generative Discovery','Georgia Italic.ttf',61,GREEN)
    txt((54,323),'in the Sciences','Georgia.ttf',52)
    rect((57,420,824,421),'#d7dfd2')
    txt((57,446),'San Francisco, California','Arial Bold.ttf',23)
    txt((57,483),'April 29 or 30, 2027 · Exact day TBC','Arial.ttf',21,MUTED)
    txt((57,569),'gendisc-workshop.github.io','Arial.ttf',17,MUTED)
    txt((920,555),'Explore. Adapt.','Arial.ttf',17,GREEN)
    txt((920,580),'Discover.','Arial.ttf',17,GREEN)
    im.resize((1200,630),Image.Resampling.LANCZOS).save(ASSETS/'social-preview.png',optimize=True)


def draw_icons():
    im=Image.new('RGBA',(96*SCALE,96*SCALE),(0,0,0,0))
    mark(im,(0,0,96))
    im.resize((32,32),Image.Resampling.LANCZOS).save(ASSETS/'favicon-32.png')
    apple=Image.new('RGB',(180*SCALE,180*SCALE),PAPER)
    mark(apple,(22,22,136))
    apple.resize((180,180),Image.Resampling.LANCZOS).save(ASSETS/'apple-touch-icon.png',optimize=True)

if __name__=='__main__':
    draw_social()
    draw_icons()
