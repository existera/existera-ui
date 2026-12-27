import assert from "node:assert/strict";
import { act, createElement } from "react";
import { renderToString } from "react-dom/server";
import { JSDOM } from "jsdom";

const { window } = new JSDOM("<div id=root></div>", { pretendToBeVisual: true });
/** The originals being loaded, newest last. */
const loading = [];
class FakeImage {
  constructor() {
    loading.push(this);
  }
  removeAttribute() {
    this.src = undefined;
  }
}
class FakeObserver {
  constructor(callback) {
    this.callback = callback;
  }
  observe() {
    this.callback([{ isIntersecting: true }]);
  }
  disconnect() {}
}
Object.assign(globalThis, {
  window,
  document: window.document,
  Image: FakeImage,
  IntersectionObserver: FakeObserver,
  IS_REACT_ACT_ENVIRONMENT: true,
});
window.HTMLCanvasElement.prototype.getContext = () => ({ drawImage() {} });
const boxSize = { get: () => 40 };
Object.defineProperties(window.HTMLElement.prototype, { clientWidth: boxSize, clientHeight: boxSize });

const { hydrateRoot } = await import("react-dom/client");
const load = async (path) => (await import(`../dist/components/${path}.js`)).default;
const ExAvatar = await load("Avatar/ExAvatar");
const ExProfilePicture = await load("ProfilePicture/ExProfilePicture");
const ExExplorerItem = await load("ExplorerItem/ExExplorerItem");

const container = document.querySelector("#root");
const canvas = () => container.querySelector("canvas");
const finish = (size) =>
  act(async () => {
    const image = loading.at(-1);
    if (size) image.onload(Object.assign(image, { naturalWidth: size[0], naturalHeight: size[1] }));
    else image.onerror();
  });

const cases = {
  avatar: { element: (url) => createElement(ExAvatar, { name: "Demo User", imgURL: url }), drawn: [80, 40] },
  "profile picture": { element: (url) => createElement(ExProfilePicture, { name: "Demo User", imgURL: url }), drawn: [80, 40] },
  "explorer item": { element: (url) => createElement(ExExplorerItem, { id: "1", name: "photo.png", type: "", url }), drawn: [40, 20] },
};
for (const [name, { element, drawn }] of Object.entries(cases)) {
  container.innerHTML = renderToString(element("/a.png"));
  assert.ok(!container.querySelector("img"), `${name}: the server HTML does not load the original`);
  let root;
  await act(async () => {
    root = hydrateRoot(container, element("/a.png"));
  });
  const original = loading.at(-1);
  await finish([4000, 2000]);
  assert.deepEqual([canvas().width, canvas().height], drawn, `${name}: drawn at its size on screen`);
  assert.equal(original.src, undefined, `${name}: the original is released`);
  assert.ok(!container.querySelector(".animate-spin"), `${name}: no spinner once drawn`);

  await act(async () => root.render(element("/b.png")));
  assert.equal(loading.at(-1).src, "/b.png", `${name}: a new source is loaded`);
  await finish(null);
  assert.ok(!canvas() && !container.querySelector(".animate-spin"), `${name}: a failed image gives way to the fallback`);
  await act(async () => root.unmount());
}

console.log("Thumbnail checks passed.");
