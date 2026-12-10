"""
Détoure une forme claire du décor (ex. la pierre du vieux mur) et en fait un champ de distance, pour les flammes
du shader (components/AuraLayer.tsx) : elles naissent pile sur le vrai contour de l'image.

  python3 scripts/masque-aura.py <image> <sortie.png> <x%> <y%> [seuil] [flou] [bleu]

<x%> <y%> : un point dans la forme. Le seuil (luminosité 0-255, 45 par défaut) sépare la forme de ses joints
sombres ; les joints bleutés (la lueur qui suinte) l'arrêtent aussi.
La sortie : v = 0,5 + distance / (2 × PORTEE) (distance en pixels de la grille, positive dehors), sur 16 bits
(rouge = poids fort, vert = poids faible) : en 8 bits, les flammes faisaient des marches.
"""
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

W, H = 0, 0  # la grille : l'image en pleine définition (calée au pixel)
PORTEE = 0  # pixels codés de part et d'autre du bord : toujours 10 % de la largeur


def chamfer(inside):
    """Distance (en pixels) de chaque case à la plus proche case de l'autre côté (chanfrein 3-4, deux passes)."""
    inf = 10**6
    d = np.where(inside, 0, inf).astype(np.int64)
    h, w = d.shape
    for y in range(h):
        for x in range(w):
            v = d[y, x]
            if v == 0:
                continue
            if x > 0: v = min(v, d[y, x - 1] + 3)
            if y > 0:
                v = min(v, d[y - 1, x] + 3)
                if x > 0: v = min(v, d[y - 1, x - 1] + 4)
                if x < w - 1: v = min(v, d[y - 1, x + 1] + 4)
            d[y, x] = v
    for y in range(h - 1, -1, -1):
        for x in range(w - 1, -1, -1):
            v = d[y, x]
            if v == 0:
                continue
            if x < w - 1: v = min(v, d[y, x + 1] + 3)
            if y < h - 1:
                v = min(v, d[y + 1, x] + 3)
                if x < w - 1: v = min(v, d[y + 1, x + 1] + 4)
                if x > 0: v = min(v, d[y + 1, x - 1] + 4)
            d[y, x] = v
    return d / 3.0


def main():
    src, out, sx, sy = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    seuil = int(sys.argv[5]) if len(sys.argv) > 5 else 45
    global W, H, PORTEE
    pic = Image.open(src).convert('RGB')
    W, H = pic.size
    PORTEE = W // 10
    rgb = np.asarray(pic.filter(ImageFilter.GaussianBlur(1.5))).astype(int)
    lum = rgb.mean(axis=2)
    # Les joints : sombres, ou bleutés quand la lueur magique y suinte (bleu au-dessus du rouge). Ils arrêtent la forme.
    bleu = int(sys.argv[7]) if len(sys.argv) > 7 else -17
    joint = rgb[..., 2] - rgb[..., 0] > bleu
    # La forme : tout ce qui est clair et relié au point donné.
    seed = (int(sy / 100 * H), int(sx / 100 * W))
    mask = np.zeros((H, W), bool)
    q = deque([seed])
    mask[seed] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < H and 0 <= nx < W and not mask[ny, nx] and lum[ny, nx] >= seuil and not joint[ny, nx]:
                mask[ny, nx] = True
                q.append((ny, nx))
    # Les trous (fissures, ombres) bouchés, le bord lissé.
    outside = np.zeros((H, W), bool)
    q = deque((y, x) for y in range(H) for x in (0, W - 1) if not mask[y, x])
    for y, x in q:
        outside[y, x] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < H and 0 <= nx < W and not outside[ny, nx] and not mask[ny, nx]:
                outside[ny, nx] = True
                q.append((ny, nx))
    mask = ~outside
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(float(sys.argv[6]) if len(sys.argv) > 6 else 3))
    mask = np.asarray(m) >= 128
    # Distance signée : positive dehors, négative dedans.
    dist = chamfer(mask) - chamfer(~mask)
    # Adoucie (le chanfrein fait de petites facettes) : deux passes de flou 5×5.
    for _ in range(2):
        pad = np.pad(dist, 2, mode='edge')
        dist = sum(pad[dy:dy + H, dx:dx + W] for dy in range(5) for dx in range(5)) / 25
    v = (np.clip(0.5 + dist / (2 * PORTEE), 0, 1) * 65535).round().astype(np.uint32)
    rgb = np.stack([v >> 8, v & 255, np.zeros_like(v)], axis=2).astype(np.uint8)
    Image.fromarray(rgb, 'RGB').save(out)
    print(f'{out} : {mask.mean() * 100:.1f} % de l’image dans la forme')


main()
