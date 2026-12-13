import { expect, afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import * as matchers from "@testing-library/jest-dom/matchers";
import { Temporal as TemporalPolyfill } from "temporal-polyfill";

expect.extend(matchers);

// Node/jsdom 未内置 Temporal；显式注入 polyfill，让测试与浏览器的时间语义一致。
if (!globalThis.Temporal) {
  Object.defineProperty(globalThis, "Temporal", {
    value: TemporalPolyfill,
    configurable: true,
  });
}

/**
 * Node 26 把 `localStorage` 变成需 `--localstorage-file` 才可用的内置全局，
 * jsdom 的同名实现因此被抑制。测试用内存实现补齐 `Storage` 接口，让依赖
 * 本地缓存的模块在测试里照常读写，且不依赖 Node 的启动参数。
 */
if (!globalThis.localStorage) {
  class MemoryStorage implements Storage {
    private readonly data = new Map<string, string>();

    get length(): number {
      return this.data.size;
    }

    clear(): void {
      this.data.clear();
    }

    getItem(key: string): string | null {
      return this.data.get(key) ?? null;
    }

    key(index: number): string | null {
      return [...this.data.keys()][index] ?? null;
    }

    removeItem(key: string): void {
      this.data.delete(key);
    }

    setItem(key: string, value: string): void {
      this.data.set(key, String(value));
    }
  }

  Object.defineProperty(globalThis, "localStorage", {
    value: new MemoryStorage(),
    configurable: true,
  });
}

/**
 * jsdom 未实现 `Element.prototype.scrollIntoView`（属于"布局/滚动"能力，
 * jsdom 明确不提供）。AIChatPanel 里"新消息滚到底部"的 effect 会调用它，
 * 不补这个空实现就会让所有渲染该组件的测试直接抛 TypeError。
 */
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

afterEach(() => {
  cleanup();
});
