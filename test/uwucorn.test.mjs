import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import {
  DEFAULT_MEDIA_QUERY,
  DEFAULT_PALETTE,
  GALLOPING_UNICORN_SVG,
  TRAIL_OVERLAY_STYLES,
  createUnicornToggle,
  mountUnicornTrail,
  renderUnicornIconMarkup,
  resetPersistedPile,
} from "../dist/index.js";

describe("build artifacts", () => {
  for (const rel of [
    "dist/index.js",
    "dist/index.d.ts",
    "dist/element.js",
    "dist/element.d.ts",
    "dist/uwucorn.global.js",
  ]) {
    it(`emits ${rel}`, () => {
      const fullPath = resolve(process.cwd(), rel);
      assert.ok(existsSync(fullPath), `${rel} should exist`);
      assert.ok(statSync(fullPath).size > 0, `${rel} should be non-empty`);
    });
  }
});

describe("SSR safety & icon markup", () => {
  it("imports dist/element.js safely in Node without DOM globals", async () => {
    const mod = await import("../dist/element.js");
    assert.equal(typeof mod.defineUwucornElements, "function");
  });

  it("mountUnicornTrail returns a working no-op controller during SSR", () => {
    const events = [];
    const trail = mountUnicornTrail({ enabled: true });
    const unsub = trail.subscribe((s) => events.push(s));

    assert.equal(trail.isEnabled(), true);
    assert.equal(trail.isAvailable(), false);
    assert.equal(trail.isRunning(), false);

    assert.equal(trail.toggle(), false);
    assert.equal(trail.isEnabled(), false);
    trail.enable();
    assert.equal(trail.isEnabled(), true);
    assert.equal(events.length, 2);

    unsub();
    trail.destroy();
  });

  it("renders unicorn icon markup for enabled and disabled states", () => {
    const onSvg = renderUnicornIconMarkup({ enabled: true, size: 32 });
    assert.match(onSvg, /width="32"/);
    assert.match(onSvg, /height="32"/);
    assert.doesNotMatch(onSvg, /#dc2626/);

    const offSvg = renderUnicornIconMarkup({ enabled: false, size: 24 });
    assert.match(offSvg, /width="24"/);
    assert.match(offSvg, /#dc2626/);
    assert.match(offSvg, /<line /);
  });

  it("exports artwork constants and defaults", () => {
    assert.ok(GALLOPING_UNICORN_SVG.includes('class="unicorn"'));
    assert.ok(TRAIL_OVERLAY_STYLES.includes("uwucorn-body-bounce"));
    assert.ok(DEFAULT_PALETTE.length >= 10);
    assert.ok(DEFAULT_MEDIA_QUERY.includes("prefers-reduced-motion"));
  });
});

function createMockEnv({ matches = true } = {}) {
  const winListeners = new Map();
  const rafQueue = [];
  let nextRafId = 1;

  class MockClassList {
    constructor() {
      this.set = new Set();
    }
    toggle(name, force) {
      if (force === undefined) {
        if (this.set.has(name)) {
          this.set.delete(name);
          return false;
        }
        this.set.add(name);
        return true;
      }
      if (force) this.set.add(name);
      else this.set.delete(name);
      return force;
    }
    contains(name) {
      return this.set.has(name);
    }
  }

  class MockStyle {
    constructor() {
      this.props = new Map();
    }
    setProperty(k, v) {
      this.props.set(k, String(v));
    }
    getPropertyValue(k) {
      return this.props.get(k) ?? "";
    }
  }

  class MockElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this.children = [];
      this.parentElement = null;
      this.attributes = new Map();
      this.style = new MockStyle();
      this.classList = new MockClassList();
      this.listeners = new Map();
      this.hidden = false;
      this.title = "";
      this.textContent = "";
      this.className = "";
      this.type = "";
      this.width = 0;
      this.height = 0;
      this.clientWidth = 1280;
      this.clientHeight = 720;
      this._innerHTML = "";
      this.shadowRoot = null;
    }
    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(val) {
      this._innerHTML = String(val);
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
    }
    getAttribute(k) {
      return this.attributes.get(k) ?? null;
    }
    hasAttribute(k) {
      return this.attributes.has(k);
    }
    appendChild(child) {
      if (child.parentElement) child.remove();
      child.parentElement = this;
      this.children.push(child);
      return child;
    }
    insertBefore(child, ref) {
      if (child.parentElement) child.remove();
      child.parentElement = this;
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx === -1) this.children.push(child);
      else this.children.splice(idx, 0, child);
      return child;
    }
    remove() {
      if (!this.parentElement) return;
      const idx = this.parentElement.children.indexOf(this);
      if (idx !== -1) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
    }
    attachShadow() {
      const root = new MockElement("#shadow-root");
      this.shadowRoot = root;
      return root;
    }
    querySelector(sel) {
      if (sel === "svg" && this._innerHTML.includes("<svg")) {
        if (!this._svgEl) this._svgEl = new MockElement("svg");
        return this._svgEl;
      }
      return null;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) {
      this.listeners.get(type)?.delete(fn);
    }
    click() {
      for (const fn of this.listeners.get("click") ?? []) fn({});
    }
    getContext() {
      const noop = () => {};
      return {
        save: noop,
        restore: noop,
        translate: noop,
        rotate: noop,
        beginPath: noop,
        moveTo: noop,
        lineTo: noop,
        closePath: noop,
        fill: noop,
        arc: noop,
        rect: noop,
        clip: noop,
        clearRect: noop,
        setTransform: noop,
        globalAlpha: 1,
        fillStyle: "",
      };
    }
  }

  const body = new MockElement("body");
  const mediaQueries = [];

  const storageMap = new Map();
  const sessionStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => {
      storageMap.set(k, String(v));
    },
  };

  const mockWindow = {
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 1,
    sessionStorage,
    matchMedia(query) {
      const mql = {
        media: query,
        matches,
        listeners: new Set(),
        addEventListener(type, fn) {
          if (type === "change") this.listeners.add(fn);
        },
        removeEventListener(type, fn) {
          if (type === "change") this.listeners.delete(fn);
        },
        setMatches(next) {
          this.matches = next;
          for (const fn of this.listeners) fn({ matches: next, media: query });
        },
      };
      mediaQueries.push(mql);
      return mql;
    },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      winListeners.get(type)?.delete(fn);
    },
    dispatchPointerMove(clientX, clientY, pointerType = "mouse") {
      for (const fn of winListeners.get("pointermove") ?? []) {
        fn({ clientX, clientY, pointerType });
      }
    },
    requestAnimationFrame(cb) {
      const id = nextRafId++;
      rafQueue.push({ id, cb });
      return id;
    },
    cancelAnimationFrame(id) {
      const idx = rafQueue.findIndex((item) => item.id === id);
      if (idx !== -1) rafQueue.splice(idx, 1);
    },
    flushFrame(now) {
      const batch = rafQueue.splice(0, rafQueue.length);
      for (const item of batch) item.cb(now);
    },
  };

  const mockDocument = {
    body,
    documentElement: body,
    createElement: (tag) => new MockElement(tag),
  };

  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  globalThis.window = mockWindow;
  globalThis.document = mockDocument;

  return {
    body,
    mockWindow,
    mediaQueries,
    storageMap,
    restore() {
      resetPersistedPile();
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
      if (prevDocument === undefined) delete globalThis.document;
      else globalThis.document = prevDocument;
    },
  };
}

describe("browser trail & toggle lifecycle", () => {
  it("mounts overlay, animates on pointermove, persists toggle state, and cleans up", () => {
    const env = createMockEnv({ matches: true });
    try {
      const trail = mountUnicornTrail({
        scale: 1.5,
        storageKey: "uwucorn-test",
      });

      assert.equal(trail.isAvailable(), true);
      assert.equal(trail.isEnabled(), true);
      assert.equal(env.body.children.length, 1);

      const host = env.body.children[0];
      assert.equal(host.getAttribute("data-uwucorn-trail"), "");
      assert.ok(host.shadowRoot, "should mount inside Shadow DOM");

      // Move pointer far enough to trigger galloping
      env.mockWindow.dispatchPointerMove(100, 100);
      env.mockWindow.flushFrame(16);
      env.mockWindow.dispatchPointerMove(400, 220);
      env.mockWindow.flushFrame(32);
      env.mockWindow.flushFrame(48);

      assert.equal(trail.isRunning(), true);

      // Disable should unmount overlay & persist to storage
      trail.disable();
      assert.equal(trail.isEnabled(), false);
      assert.equal(trail.isRunning(), false);
      assert.equal(env.body.children.length, 0);
      assert.equal(env.storageMap.get("uwucorn-test"), "off");

      // Re-enable should remount cleanly
      trail.enable();
      assert.equal(trail.isEnabled(), true);
      assert.equal(env.body.children.length, 1);
      assert.equal(env.storageMap.get("uwucorn-test"), "on");

      // Media query becoming false should unmount overlay
      env.mediaQueries[0].setMatches(false);
      assert.equal(trail.isAvailable(), false);
      assert.equal(env.body.children.length, 0);

      trail.clearPile();
      trail.destroy();
    } finally {
      env.restore();
    }
  });

  it("createUnicornToggle syncs button attributes, icon, and availability", () => {
    const env = createMockEnv({ matches: true });
    try {
      const target = globalThis.document.createElement("div");
      const toggle = createUnicornToggle({ target, iconSize: 28 });

      assert.equal(target.children.length, 1);
      assert.equal(toggle.element.getAttribute("aria-pressed"), "true");
      assert.equal(toggle.element.hidden, false);
      assert.doesNotMatch(toggle.element.innerHTML, /#dc2626/);

      toggle.element.click();
      assert.equal(toggle.trail.isEnabled(), false);
      assert.equal(toggle.element.getAttribute("aria-pressed"), "false");
      assert.match(toggle.element.innerHTML, /#dc2626/);
      assert.equal(env.storageMap.get("uwucorn"), "off");

      // Media query turns off availability -> button hides automatically
      env.mediaQueries[0].setMatches(false);
      assert.equal(toggle.element.hidden, true);

      toggle.destroy();
      assert.equal(target.children.length, 0);
    } finally {
      env.restore();
    }
  });
});
