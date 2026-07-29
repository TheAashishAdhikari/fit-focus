import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import React from "react";
import { afterEach, vi } from "vitest";
import { mockRouter } from "@/test/router";

const localStorageStore = new Map<string, string>();

function stripMotionProps(props: Record<string, unknown>) {
  const {
    animate,
    drag,
    dragConstraints,
    dragElastic,
    dragMomentum,
    dragSnapToOrigin,
    exit,
    initial,
    layout,
    layoutId,
    transition,
    variants,
    whileDrag,
    whileHover,
    whileTap,
    ...rest
  } = props;

  void animate;
  void drag;
  void dragConstraints;
  void dragElastic;
  void dragMomentum;
  void dragSnapToOrigin;
  void exit;
  void initial;
  void layout;
  void layoutId;
  void transition;
  void variants;
  void whileDrag;
  void whileHover;
  void whileTap;

  return rest;
}

vi.mock("framer-motion", () => {
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string | symbol) => {
        const elementTag = typeof tag === "string" ? tag : "div";
        const MotionComponent = React.forwardRef<
          HTMLElement,
          React.PropsWithChildren<Record<string, unknown>>
        >(({ children, ...props }, ref) => {
          const safeChildren = (children ?? null) as React.ReactNode;
          return React.createElement(elementTag, { ref, ...stripMotionProps(props) }, safeChildren);
        });
        MotionComponent.displayName = `MockMotion(${String(elementTag)})`;
        return MotionComponent;
      },
    }
  );

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    LayoutGroup: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    motion,
  };
});

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    React.createElement("a", { href, ...props }, children)
  ),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  useRouter: () => mockRouter,
}));

const localStorageMock = {
  clear: () => localStorageStore.clear(),
  getItem: (key: string) => localStorageStore.get(key) ?? null,
  key: (index: number) => Array.from(localStorageStore.keys())[index] ?? null,
  removeItem: (key: string) => localStorageStore.delete(key),
  setItem: (key: string, value: string) => {
    localStorageStore.set(key, String(value));
  },
  get length() {
    return localStorageStore.size;
  },
};

Object.defineProperty(window, "localStorage", {
  configurable: true,
  writable: true,
  value: localStorageMock,
});

Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  writable: true,
  value: localStorageMock,
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "requestAnimationFrame", {
  writable: true,
  value: (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 0),
});

Object.defineProperty(window, "cancelAnimationFrame", {
  writable: true,
  value: (id: number) => window.clearTimeout(id),
});

Object.defineProperty(document, "startViewTransition", {
  writable: true,
  value: (callback: () => void) => {
    callback();
    return {
      finished: Promise.resolve(),
      ready: Promise.resolve(),
      skipTransition: () => {},
      updateCallbackDone: Promise.resolve(),
    };
  },
});

class MockResizeObserver {
  disconnect() {}
  observe() {}
  unobserve() {}
}

class MockIntersectionObserver {
  root = null;
  rootMargin = "";
  thresholds = [];

  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
}

class MockPointerEvent extends MouseEvent {}

class MockFileReader {
  onload: ((this: FileReader, event: ProgressEvent<FileReader>) => void) | null = null;
  result: string | ArrayBuffer | null = null;

  readAsDataURL() {
    this.result = "data:image/png;base64,mock-avatar";
    this.onload?.call(
      this as unknown as FileReader,
      new ProgressEvent("load") as ProgressEvent<FileReader>
    );
  }
}

Object.defineProperty(globalThis, "ResizeObserver", {
  writable: true,
  value: MockResizeObserver,
});

Object.defineProperty(globalThis, "IntersectionObserver", {
  writable: true,
  value: MockIntersectionObserver,
});

Object.defineProperty(window, "PointerEvent", {
  writable: true,
  value: MockPointerEvent,
});

Object.defineProperty(window, "FileReader", {
  writable: true,
  value: MockFileReader,
});

Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
  writable: true,
  value: () => {},
});

Object.defineProperty(HTMLElement.prototype, "releasePointerCapture", {
  writable: true,
  value: () => {},
});

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
  writable: true,
  value: () => {},
});

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
  document.body.innerHTML = "";
  localStorageMock.clear();
  vi.clearAllMocks();
  vi.useRealTimers();
});
