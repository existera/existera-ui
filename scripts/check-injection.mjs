import assert from "node:assert/strict";
import { act, createElement as h } from "react";
import { JSDOM } from "jsdom";

const { window } = new JSDOM("<div id=root></div>", { pretendToBeVisual: true, url: "https://app.example/page" });
Object.assign(globalThis, { window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const name of ["Node", "Element", "HTMLElement", "SVGElement", "MutationObserver", "getComputedStyle"]) globalThis[name] = window[name];
globalThis.ResizeObserver = class {
  observe() {}
  disconnect() {}
};
window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
const opened = [];
window.open = (url, _, features) => void opened.push({ url, features });

const { createRoot } = await import("react-dom/client");
const load = async (path) => (await import(`../dist/components/${path}.js`)).default;
const ExLink = await load("Link/ExLink");
const ExBreadcrumbsItem = await load("Breadcrumbs/ExBreadcrumbsItem");
const ExImageViewer = await load("ImageViewer/ExImageViewer");
const ExChatBubble = await load("ChatBubble/ExChatBubble");

const root = createRoot(document.querySelector("#root"));
const click = async (element, selector) => {
  await act(async () => root.render(element));
  await act(async () => {
    document.querySelector(selector).click();
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  return opened.splice(0);
};

// React replaces script URLs in an href and logs it; window.open and callbacks are the library's own job.
const { error } = console;
console.error = () => {};
for (const url of ["javascript:alert(1)", " java\nscript:alert(1)", "JaVaScRiPt:alert(1)"]) {
  for (const Component of [ExLink, ExBreadcrumbsItem]) {
    for (const openMode of ["tab", "window"]) assert.deepEqual(await click(h(Component, { href: url, openMode }, "Open"), "a"), []);
    const visited = [];
    await click(h(Component, { to: url, openMode: "tab", navigate: (to) => visited.push(to) }, "Open"), "a");
    assert.deepEqual(visited, []);
  }
  assert.deepEqual(await click(h(ExImageViewer, { name: "x", url, onClose() {} }), '[aria-label*="ownload"]'), []);
}
console.error = error;

for (const Component of [ExLink, ExBreadcrumbsItem]) {
  const [own] = await click(h(Component, { href: "/help", openMode: "window" }, "Help"), "a");
  assert.equal(own.url, "/help");
  assert.doesNotMatch(own.features, /noopener/);
  const [other] = await click(h(Component, { href: "https://other.example/", openMode: "window" }, "Other"), "a");
  assert.match(other.features, /noopener/);
}

const html = '<img src=x onerror="alert(1)"><script>alert(1)</script>';
await act(async () => root.render(h(ExChatBubble, { message: html, name: html, time: html })));
assert.equal(document.querySelectorAll("#root script, #root [onerror]").length, 0);
assert.ok(document.querySelector("#root").textContent.includes(html));

await act(async () => root.unmount());
console.log("Injection checks passed");
