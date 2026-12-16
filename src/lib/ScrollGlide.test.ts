import ScrollGlide from "./ScrollGlide";

type Scroll = { delta: number; at: number }[];

/** Fingers that push for a moment, and the glide after they let go. */
const flick = (
  start: number,
  peak: number,
  { fade = 350, every = 16, direction = 1, until = Infinity } = {}
): Scroll => {
  const scroll: Scroll = [];
  for (let time = 0; start + time < until; time += every) {
    const size =
      time < 120
        ? peak * ((time + 16) / 136)
        : peak * Math.exp((120 - time) / fade);
    if (time >= 120 && size < 0.5) break;
    // Trackpads are never perfectly even, and round to whole pixels.
    const uneven = 1 + 0.15 * Math.sin(time * 1.7);
    scroll.push({
      delta: direction * Math.max(1, Math.round(size * uneven)),
      at: start + time,
    });
  }
  return scroll;
};

/** When a new scroll is noticed, the page having changed at `landed`. */
const noticed = (scroll: Scroll, landed: number) => {
  const glide = new ScrollGlide();
  let started = false;
  for (const { delta, at } of scroll) {
    const isNew = glide.isNew(delta, at);
    if (!started && at >= landed) {
      glide.start();
      started = true;
    } else if (started && isNew) {
      return at;
    }
  }
  return undefined;
};

test.each([
  [8, 200],
  [8, 350],
  [16, 350],
  [16, 500],
  [16, 700],
  [33, 500],
])("one flick is one scroll, every %i ms, fading over %i ms", (every, fade) => {
  [15, 40, 90, 200, 450].forEach((peak) =>
    [50, 100, 160, 300, 600].forEach((landed) =>
      expect([
        peak,
        landed,
        noticed(flick(0, peak, { every, fade }), landed),
      ]).toEqual([peak, landed, undefined])
    )
  );
});

test.each([400, 600, 900, 1300])(
  "a second flick %i ms later is noticed without a pause",
  (later) => {
    [30, 60, 120].forEach((peak) => {
      const scroll = [
        ...flick(0, 100, { until: later - 30 }),
        ...flick(later, peak),
      ];
      const at = noticed(scroll, 130);
      expect(at).toBeGreaterThanOrEqual(later);
      expect(at).toBeLessThan(later + 200);
    });
  }
);

test("events that pile up while the page is busy are still one scroll", () => {
  [40, 90, 200, 450].forEach((peak) =>
    [100, 250, 400].forEach((busyAt) => {
      const scroll: Scroll = [];
      let waiting = 0;
      flick(0, peak, { every: 8 }).forEach(({ delta, at }) => {
        waiting += delta;
        if (at >= busyAt && at < busyAt + 120) return;
        scroll.push({ delta: waiting, at });
        waiting = 0;
      });
      expect(noticed(scroll, busyAt)).toBeUndefined();
    })
  );
});

test("turning back is noticed right away", () => {
  const scroll = [
    ...flick(0, 100, { until: 300 }),
    ...flick(316, 60, { direction: -1 }),
  ];
  expect(noticed(scroll, 130)).toBeLessThan(316 + 130);
});

test("a wheel that keeps turning carries on after a moment", () => {
  const scroll = Array.from({ length: 30 }, (_, index) => ({
    delta: 120,
    at: index * 90 + (index % 3) * 12,
  }));
  const at = noticed(scroll, 600);
  expect(at).toBeGreaterThan(600 + 250);
  expect(at).toBeLessThan(600 + 1000);
});

test("a pause ends a scroll", () => {
  const scroll = [...flick(0, 60, { until: 200 }), { delta: 4, at: 400 }];
  expect(noticed(scroll, 130)).toBe(400);
});
