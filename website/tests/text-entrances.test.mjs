import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const component = new URL('../src/components/TextEntrances.astro', import.meta.url);
const source = readFileSync(component, 'utf8');
const script = ts.transpileModule(source.match(/<script>([\s\S]*?)<\/script>/)[1], {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
}).outputText;

function browser({ tops = [900, 1100], desktop = true, reduced = false, focus = -1, fragment = -1, missing } = {}) {
  const events = () => ({
    listeners: new Map(),
    addEventListener(name, callback) { this.listeners.set(name, callback); },
    dispatch(name, event = {}) { this.listeners.get(name)?.(event); },
  });
  class Element {
    constructor(top) { Object.assign(this, events(), { top, dataset: {}, animations: [] }); }
    getBoundingClientRect() { return { top: this.top, bottom: this.top + 60 }; }
    contains(node) { return node === this || node?.parent === this; }
    animate(keyframes, options) {
      const animation = { keyframes, options, cancelled: false, cancel() { this.cancelled = true; this.oncancel?.(); } };
      this.animations.push(animation);
      return animation;
    }
  }
  const targets = tops.map((top) => new Element(top));
  const preference = Object.assign(events(), { matches: reduced });
  const width = { matches: desktop };
  let observer;
  class IntersectionObserver {
    constructor(callback) { this.callback = callback; this.observed = new Set(); observer = this; }
    observe(target) { this.observed.add(target); }
    unobserve(target) { this.observed.delete(target); }
    disconnect() { this.observed.clear(); }
  }
  const document = Object.assign(events(), {
    hidden: false,
    activeElement: targets[focus] ?? null,
    querySelectorAll: () => targets,
    querySelector: () => targets[fragment] ?? null,
  });
  const window = {
    innerHeight: 800,
    matchMedia: (query) => query.includes('reduced-motion') ? preference : width,
    IntersectionObserver,
  };
  if (missing === 'animate') delete Element.prototype.animate;
  if (missing === 'IntersectionObserver') delete window.IntersectionObserver;
  if (missing === 'matchMedia') delete window.matchMedia;
  return {
    targets, document, preference, width,
    start() { runInNewContext(script, { window, document, Element, IntersectionObserver }); },
    get observed() { return observer?.observed ?? new Set(); },
    enter(...indices) { observer?.callback(indices.map((index) => ({ target: targets[index], isIntersecting: true }))); },
  };
}

test('offscreen text blocks enter independently and only once, even with queued duplicate entries', () => {
  const page = browser();
  page.start();
  assert.equal(page.observed.size, 2);
  page.enter(0, 0);
  assert.equal(page.targets[0].animations.length, 1);
  assert.equal(page.targets[1].animations.length, 0);
  page.enter(0, 1);
  assert.equal(page.targets[0].animations.length, 1);
  assert.equal(page.targets[1].animations.length, 1);
});

test('desktop supporting copy can follow its heading, while mobile text enters without a delay', () => {
  for (const [desktop, expectedDelay] of [[true, 50], [false, 0]]) {
    const page = browser({ desktop });
    page.targets[1].dataset.entranceDelay = '50';
    page.start();
    page.enter(1);
    const animation = page.targets[1].animations[0];
    assert.ok(animation);
    assert.equal(animation.options.delay, expectedDelay);
    assert.equal(animation.options.fill, 'backwards');
    assert.equal(page.targets[0].animations.length, 0);
  }
});

test('initially visible, focused, and fragment-targeted text stays immediate', () => {
  const page = browser({ tops: [100, 900, 1100, 1300], focus: 1, fragment: 2 });
  page.start();
  assert.deepEqual([...page.observed], [page.targets[3]]);
  page.enter(0, 1, 2);
  assert.ok(page.targets.slice(0, 3).every((target) => target.animations.length === 0));
});

test('focusing a pending or animating block makes it immediately visible and prevents replay', () => {
  const page = browser();
  page.start();
  page.enter(0);
  assert.ok(page.targets[0].animations[0]);
  page.targets[0].dispatch('focusin');
  page.targets[1].dispatch('focusin');
  assert.equal(page.targets[0].animations[0].cancelled, true);
  page.enter(0, 1);
  assert.equal(page.targets[0].animations.length, 1);
  assert.equal(page.targets[1].animations.length, 0);
});

test('reduced motion at load leaves all text visible without observers', () => {
  const page = browser({ reduced: true });
  page.start();
  assert.equal(page.observed.size, 0);
  page.enter(0, 1);
  assert.ok(page.targets.every((target) => target.animations.length === 0));
});

test('enabling reduced motion cancels animations and permanently stops pending entrances', () => {
  const page = browser();
  page.start();
  page.enter(0);
  assert.ok(page.targets[0].animations[0]);
  page.preference.matches = true;
  page.preference.dispatch('change');
  assert.equal(page.targets[0].animations[0].cancelled, true);
  assert.equal(page.observed.size, 0);
  page.preference.matches = false;
  page.enter(1);
  assert.equal(page.targets[1].animations.length, 0);
});

test('hiding the document cancels active entrances', () => {
  const page = browser();
  page.start();
  page.enter(0);
  assert.ok(page.targets[0].animations[0]);
  page.document.hidden = true;
  page.document.dispatch('visibilitychange');
  assert.equal(page.targets[0].animations[0].cancelled, true);
});

test('missing animation, observer, or media-query support leaves the enhancement inactive', () => {
  for (const missing of ['animate', 'IntersectionObserver', 'matchMedia']) {
    const page = browser({ missing });
    assert.doesNotThrow(() => page.start());
    assert.equal(page.observed.size, 0);
  }
});
