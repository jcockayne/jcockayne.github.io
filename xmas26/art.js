const palette = {
  sky: 0x172440,
  snow: 0xd7e9e7,
  snowShade: 0xa8cbd3,
  ink: 0x222139,
  gold: 0xffd589,
};

function rect(g, color, x, y, width, height) {
  g.fillStyle(color).fillRect(Math.round(x), Math.round(y), width, height);
}

function triangle(g, color, x1, y1, x2, y2, x3, y3) {
  g.fillStyle(color).fillTriangle(x1, y1, x2, y2, x3, y3);
}

function tree(g, x, y, size, distant = false) {
  rect(g, distant ? 0x354159 : 0x514451, x - 4, y - 20, 8, 20);
  for (let layer = 0; layer < 3; layer++) {
    const top = y - size + layer * size / 5;
    const span = size * (.16 + layer * .06);
    triangle(g, distant ? 0x36556c : 0x28575d, x, top, x - span, top + size * .46, x + span, top + size * .46);
    if (!distant) {
      triangle(g, 0xa9cfd3, x, top, x - span * .65, top + size * .3, x + span * .52, top + size * .23);
    }
  }
}

export function workshop(g, windows) {
  rect(g, palette.sky, 0, 0, 760, 500);
  rect(g, 0x1d2e4a, 0, 150, 760, 350);
  rect(g, 0x243e58, 0, 249, 760, 251);
  const stars = [[268, 58], [306, 110], [355, 50], [393, 141], [456, 89], [529, 40], [589, 106], [721, 130], [605, 170], [483, 143], [761, 45], [42, 40], [193, 45]];
  for (const [x, y] of stars) {
    rect(g, 0x83adbc, x, y, 3, 3);
  }
  g.fillStyle(0xf5deb2).fillCircle(663, 85, 28);
  g.fillStyle(palette.sky).fillCircle(675, 77, 24);
  rect(g, 0xe2c69c, 657, 100, 7, 3);

  const peaks = [[260, 241, 156], [410, 181, 180], [557, 232, 166], [723, 185, 190]];
  for (const [x, y, span] of peaks) {
    triangle(g, 0x385776, x, y, x - span, 411, x + span, 411);
    triangle(g, 0x54758c, x, y, x - span * .34, y + 63, x + span * .27, y + 51);
  }
  for (let i = 0; i < 15; i++) {
    tree(g, 239 + i * 38, 414, 45 + (i * 23) % 54, true);
  }
  tree(g, 296, 433, 99);
  tree(g, 734, 434, 79);
  rect(g, palette.snow, 0, 418, 760, 82);
  rect(g, 0xbddce0, 0, 458, 760, 42);
  rect(g, palette.snowShade, 0, 481, 760, 19);
  for (let i = 0; i < 22; i++) {
    rect(g, 0x9ec7ce, (i * 139) % 760, 466 + (i * 31) % 33, 7 + i % 13, 2);
  }

  // Timber shop, a sawtooth snow cap and three lit dispatch windows.
  rect(g, 0x5d3b4b, 19, 138, 219, 300);
  rect(g, 0x8c4e55, 28, 141, 194, 272);
  for (let y = 153; y < 410; y += 17) {
    rect(g, 0x723f49, 28, y, 194, 2);
    for (let x = 47 + y % 34; x < 210; x += 63) rect(g, 0x723f49, x, y - 12, 2, 12);
  }
  rect(g, 0x4e3348, 46, 58, 25, 77);
  rect(g, 0x917184, 46, 58, 25, 5);
  rect(g, palette.snow, 41, 54, 34, 7);
  triangle(g, 0x673d55, 123, 70, 0, 152, 256, 152);
  triangle(g, 0x8f5262, 123, 87, 0, 152, 251, 152);
  triangle(g, palette.snowShade, 123, 64, 0, 143, 254, 142);
  triangle(g, palette.snow, 123, 62, 0, 136, 253, 136);
  triangle(g, 0x77485d, 123, 82, 44, 132, 209, 132);
  rect(g, 0x4c3349, 5, 146, 245, 10);
  for (let i = 0; i < 15; i++) {
    rect(g, [0xffce7f, 0x98e0bc, 0xf98c8c][i % 3], 13 + i * 16, 155 + (i % 2) * 4, 5, 5);
  }
  rect(g, 0x482d42, 38, 176, 172, 32);
  rect(g, 0xe1ad73, 40, 178, 168, 28);
  rect(g, 0x583749, 43, 181, 162, 22);

  for (const window of windows) {
    const { x, y } = window;
    rect(g, 0x4d3448, x - 25, y - 31, 50, 57);
    rect(g, 0xf2a964, x - 19, y - 25, 38, 43);
    rect(g, palette.gold, x - 16, y - 22, 32, 21);
    rect(g, 0xc3795c, x - 2, y - 25, 4, 43);
    rect(g, 0xc3795c, x - 19, y - 4, 38, 4);
    rect(g, palette.snow, x - 26, y + 20, 52, 5);
  }

  rect(g, 0x543748, 92, 305, 71, 127);
  rect(g, 0x31575b, 100, 312, 55, 119);
  rect(g, 0x467273, 105, 318, 45, 106);
  rect(g, 0x2b4c51, 126, 320, 3, 103);
  rect(g, palette.gold, 139, 370, 6, 6);
  rect(g, 0xd6e8e3, 85, 426, 83, 9);
  rect(g, 0xb4d5d5, 77, 435, 99, 9);
  tree(g, 46, 448, 70);
  tree(g, 203, 447, 61);
}

export function elf(g, x, y) {
  triangle(g, 0x296c5e, x - 4, y - 19, x - 15, y - 4, x + 13, y - 3);
  rect(g, 0xffd27e, x - 6, y - 21, 4, 4);
  rect(g, 0x387e64, x - 14, y + 10, 29, 9);
  rect(g, 0xf2ab82, x - 10, y - 3, 20, 15);
  rect(g, 0xf2ab82, x - 15, y, 5, 4);
  rect(g, 0xf2ab82, x + 10, y, 5, 4);
  rect(g, palette.ink, x - 5, y + 1, 3, 4);
  rect(g, palette.ink, x + 5, y + 1, 3, 4);
  rect(g, 0x893e56, x + 1, y + 7, 6, 2);
}

export function sleigh(g) {
  rect(g, 0x8eaab6, 622, 446, 124, 5);
  rect(g, 0x9c674f, 636, 429, 7, 17);
  rect(g, 0x9c674f, 708, 428, 7, 17);
  rect(g, 0xd09558, 622, 444, 118, 6);
  rect(g, 0xffcf81, 735, 436, 9, 9);
  rect(g, 0x732e49, 627, 390, 89, 42);
  rect(g, 0x9e3650, 631, 399, 96, 26);
  rect(g, 0xcb5463, 626, 394, 89, 9);
  rect(g, 0xbd4d60, 700, 382, 21, 34);
  rect(g, 0xffcc7b, 618, 386, 89, 7);
  rect(g, 0xffcc7b, 702, 378, 22, 7);
  rect(g, 0xb84f60, 618, 390, 10, 17);
  rect(g, 0xf2b96c, 645, 412, 55, 3);
}

export function trampoline(g, x, y) {
  rect(g, 0x98b5c0, x - 89, y + 36, 178, 5);
  drawSanta(g, x - 67, y);
  drawMrsClaus(g, x + 67, y);
  rect(g, 0x24354c, x - 52, y, 104, 14);
  rect(g, 0x65b78e, x - 52, y, 104, 7);
  rect(g, 0xb7ecd2, x - 45, y, 90, 3);
  rect(g, 0xffd68a, x - 5, y + 5, 10, 6);
  rect(g, 0xf6e9d5, x - 55, y + 1, 9, 8);
  rect(g, 0xf6e9d5, x + 46, y + 1, 9, 8);
}

function drawSanta(g, x, y) {
  rect(g, 0x2b2438, x - 13, y + 25, 11, 11);
  rect(g, 0x2b2438, x + 4, y + 25, 12, 11);
  rect(g, 0x792c46, x - 17, y - 6, 34, 34);
  rect(g, 0xbb3f54, x - 14, y - 8, 27, 30);
  rect(g, 0x9c324b, x - 23, y, 10, 17);
  rect(g, 0xd14f5e, x + 10, y + 1, 13, 10);
  rect(g, 0x34283b, x - 17, y + 15, 33, 6);
  rect(g, palette.gold, x - 3, y + 14, 9, 8);
  rect(g, 0x5b3b48, x, y + 16, 4, 4);
  rect(g, 0xe4d7cf, x - 17, y + 23, 34, 5);

  rect(g, 0xc2c9d0, x - 14, y - 26, 28, 22);
  rect(g, 0xe7a985, x - 10, y - 27, 22, 14);
  rect(g, 0x684654, x + 4, y - 23, 3, 4);
  rect(g, 0xf7b597, x + 9, y - 20, 6, 4);
  rect(g, 0xf8eddd, x - 12, y - 16, 25, 7);
  rect(g, 0xf8eddd, x - 8, y - 9, 17, 6);
  rect(g, 0xf8eddd, x - 4, y - 3, 9, 4);
  triangle(g, 0xd64a59, x - 10, y - 47, x - 16, y - 29, x + 14, y - 29);
  rect(g, 0xf8eddd, x - 16, y - 32, 31, 6);
  rect(g, 0xf8eddd, x - 15, y - 47, 8, 8);
}

function drawMrsClaus(g, x, y) {
  const hair = 0xf5e5ce;
  const skin = 0xf4b793;
  rect(g, 0x2b2438, x - 14, y + 27, 11, 9);
  rect(g, 0x2b2438, x + 4, y + 27, 11, 9);
  rect(g, 0x87364c, x - 17, y + 2, 34, 25);
  rect(g, 0xb9495c, x - 14, y - 4, 28, 29);
  rect(g, 0xa43e56, x - 20, y + 16, 40, 12);
  rect(g, 0xc55566, x - 23, y + 1, 14, 10);
  rect(g, 0x9d3d55, x + 13, y + 1, 7, 15);
  rect(g, 0xffe3b8, x - 20, y + 25, 40, 4);
  rect(g, 0xffe3b8, x + 1, y + 8, 3, 3);
  rect(g, 0xffe3b8, x + 1, y + 17, 3, 3);
  rect(g, 0x35766b, x - 12, y - 7, 24, 7);
  rect(g, 0x4a9b82, x - 11, y - 7, 21, 3);
  rect(g, 0x35766b, x + 6, y - 2, 7, 14);
  rect(g, 0xa2d7a2, x + 6, y + 8, 7, 2);

  rect(g, 0xd7bba9, x + 9, y - 37, 12, 14);
  rect(g, hair, x + 11, y - 39, 8, 9);
  rect(g, 0xd7bba9, x - 14, y - 28, 30, 19);
  rect(g, hair, x - 11, y - 34, 23, 9);
  rect(g, hair, x - 14, y - 30, 29, 9);
  rect(g, skin, x - 11, y - 24, 22, 14);
  rect(g, skin, x - 8, y - 10, 16, 3);
  rect(g, hair, x - 12, y - 26, 7, 4);
  rect(g, hair, x + 7, y - 26, 5, 4);
  rect(g, 0x634157, x - 6, y - 21, 3, 3);
  rect(g, 0x634157, x + 4, y - 21, 3, 3);
  rect(g, 0xe27e83, x - 10, y - 17, 5, 3);
  rect(g, 0xe27e83, x + 6, y - 17, 5, 3);
  rect(g, 0x953f56, x - 3, y - 15, 2, 2);
  rect(g, 0x953f56, x + 3, y - 15, 2, 2);
  rect(g, 0x953f56, x - 1, y - 13, 4, 2);
}

export function item(g, type, x, y, time) {
  if (type === 'post') {
    rect(g, palette.ink, x - 17, y - 10, 34, 23);
    rect(g, 0xffebc7, x - 15, y - 8, 30, 19);
    triangle(g, 0xd4a481, x - 15, y - 7, x + 15, y - 7, x, y + 5);
    triangle(g, 0xfff3da, x - 15, y - 8, x + 15, y - 8, x, y + 1);
    rect(g, 0xcc5264, x + 7, y - 6, 6, 5);
    return;
  }

  const odd = type === 'suspicious';
  rect(g, palette.ink, x - 16, y - 12, 32, 26);
  rect(g, odd ? 0x8f53c8 : 0xcf5264, x - 14, y - 10, 28, 22);
  rect(g, odd ? 0xc089f1 : 0xf58082, x - 17, y - 13, 34, 6);
  rect(g, odd ? 0x654190 : 0xffdc83, x - 4, y - 17, 8, 29);
  rect(g, odd ? 0xc089f1 : 0xffdc83, x - 10, y - 17, 20, 4);
  if (!odd) return;
  rect(g, palette.gold, x - 5, y - 8, 10, 3);
  rect(g, palette.gold, x + 2, y - 5, 3, 4);
  rect(g, palette.gold, x - 2, y - 2, 5, 4);
  rect(g, palette.gold, x - 2, y + 5, 3, 3);
  if (Math.floor(time / 170) % 2) rect(g, 0xe9c8ff, x + 21, y - 14, 3, 3);
}
