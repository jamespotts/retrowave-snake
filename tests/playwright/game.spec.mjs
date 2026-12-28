import { expect, noScroll, picture, sound, test } from './page.mjs';

const press = (p, hasTouch, id) => hasTouch ? p.locator(id).tap() : p.locator(id).click();
const saved = p => p.evaluate(() => window.save().game ?? null); // null unless a game is on
const head = async p => { const { G, path } = await saved(p), c = path.at(-1); return [c % G.W, Math.floor(c / G.W)]; };

// A small board with the snake heading right along row 5 from a given column, and its next sun two squares ahead
const W = 16, H = 12, sun = (i, j) => ({ i, j, x: i + 0.5 - W / 2, z: j + 0.5 - H / 2, age: 0 });
const board = (length, more = {}, from = 1) => ({
  G: { W, H, score: 0, best: 0, shown: 0, level: 1, eaten: 0, combo: 0, comboTop: 0, comboLeft: 0, comboSpan: 1, newBest: false, food: sun(from + length + 1, 5), gem: null, ...more },
  path: Array.from({ length }, (_, i) => 5 * W + from + i), goal: length, palTo: 0,
});

test('it opens on its title, drawn and silent', async ({ game, hasTouch }, info) => {
  await expect(game.locator('#sorry')).toBeHidden();
  await expect(game.locator('#play')).toHaveText(hasTouch ? 'Tap to play' : 'Press space to play');
  await game.waitForTimeout(1500);
  await picture(game, info, 'title');
  expect((await sound(game)).running).toBe(false);
});

test('a press starts the sound and counts the snake in, and it can be paused', async ({ game, hasTouch }, info) => {
  if (hasTouch) await game.locator('#play').tap(); else await game.keyboard.press('Space');
  await expect(game.locator('#title')).toBeHidden();
  await expect.poll(async () => (await sound(game)).made).toBe(1);
  await expect(game.locator('#hold')).toBeVisible();
  await press(game, hasTouch, '#hold');
  await expect(game.locator('#paused')).toBeVisible();
  expect((await saved(game)).G).toMatchObject({ score: 0, level: 1 });
  await picture(game, info, 'playing');
});

test.describe('on a set board', () => {
  test.use({ from: board(5) });

  test('keys turn the snake, and pause holds it still', async ({ game }) => {
    await game.setViewportSize({ width: 480, height: 360 });
    await game.keyboard.press('Space');
    await game.keyboard.press('ArrowDown');
    await expect.poll(async () => (await head(game))[1]).toBeGreaterThan(5);
    await game.keyboard.press('KeyP');
    await expect(game.locator('#paused')).toBeVisible();
    const still = await head(game);
    await game.waitForTimeout(600);
    expect(await head(game)).toEqual(still);
  });

  test('a real swipe turns the snake', async ({ game, browserName, hasTouch }) => {
    test.skip(browserName !== 'chromium' || !hasTouch, 'only Chromium can be sent real touches');
    const cdp = await game.context().newCDPSession(game), { width, height } = game.viewportSize();
    const touch = (type, ...at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y]) => ({ x, y })) });
    await game.locator('#resume').tap();
    const x = width / 2, y = height / 2;
    await touch('touchStart', [x, y]);
    for (const d of [10, 20, 30, 40]) await touch('touchMove', [x, y - d]);
    await touch('touchEnd');
    await expect.poll(async () => (await head(game))[1]).toBeLessThan(5);
  });

  test('the sound button switches, and is remembered', async ({ game, hasTouch }) => {
    await press(game, hasTouch, '#mute');
    await expect(game.locator('#mute')).toHaveAttribute('aria-pressed', 'true');
    expect(await game.evaluate(() => localStorage.getItem('retrowave-snake.muted'))).toBe('true');
  });

  test('it fills any screen without scrolling, with every button on it', async ({ game }) => {
    // Everything is measured in one look; what's wrong is listed by name.
    const wrong = (w, h) => game.evaluate(([w, h]) => {
      const list = [], near = (a, b) => Math.abs(a - b) <= 1, g = document.getElementById('gl').getBoundingClientRect();
      if (!near(g.width, w) || !near(g.height, h)) list.push(`picture ${g.width}x${g.height}`);
      for (const b of document.querySelectorAll('#hud button')) {
        const q = b.getBoundingClientRect();
        if (q.width && (q.left < -1 || q.top < -1 || q.right > w + 1 || q.bottom > h + 1)) list.push(`${b.id} is off the screen`);
      }
      return list;
    }, [w, h]);
    for (const [width, height] of [[390, 844], [844, 390], [834, 1194], [1280, 720]]) {
      await game.setViewportSize({ width, height });
      await expect.poll(() => wrong(width, height), { message: `${width}x${height}` }).toEqual([]);
      expect(await noScroll(game)).toBe(true);
    }
  });
});

test.describe('one sun before the wall', () => {
  test.use({ from: board(5, {}, 8) });

  test('eating a sun scores ten and grows the snake, the wall ends the game, and another can begin', async ({ game, hasTouch }, info) => {
    await game.setViewportSize({ width: 480, height: 360 });
    await press(game, hasTouch, '#resume');
    await expect(game.locator('#over')).toBeVisible({ timeout: 60_000 });
    await expect(game.locator('#tally')).toHaveText(/Best\s*10\s*Length\s*7\s*Top combo\s*×1\s*Level\s*1/);
    await picture(game, info, 'game over');
    await press(game, hasTouch, '#again');
    await expect(game.locator('#over')).toBeHidden();
  });
});

test.describe('one sun before level 2', () => {
  test.use({ from: board(5, { eaten: 4, combo: 4, comboLeft: 40, comboSpan: 40 }) });

  test('the fifth sun is a new level, worth five times as much', async ({ game, hasTouch }) => {
    await game.setViewportSize({ width: 480, height: 360 });
    await press(game, hasTouch, '#resume');
    await expect.poll(async () => (await saved(game))?.G.eaten ?? 'over').toBe(5);
    expect((await saved(game)).G).toMatchObject({ score: 50, level: 2, combo: 5 });
  });
});

for (const [i, name] of ['Sunset', 'Lagoon', 'Midnight', 'Infrared', 'Vapor'].entries()) {
  test.describe(name, () => {
    test.use({ from: { ...board(9), palTo: i } });
    test(`the ${name} colors draw`, async ({ game }, info) => {
      test.skip(['touch', 'iphone'].includes(info.project.name), 'once in each browser engine is enough');
      await game.setViewportSize({ width: 640, height: 480 });
      await game.waitForTimeout(500);
      await picture(game, info, name);
    });
  });
}
