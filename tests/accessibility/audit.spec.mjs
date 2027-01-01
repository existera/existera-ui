import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
async function scan(page, testInfo, suffix, context, runOnly = {type:"tag", values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}) {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const results = await page.evaluate(async ([selector, runOnly]) => window.axe.run(selector ?? document, { runOnly }), [context, runOnly]);
  await writeFile(testInfo.outputPath(`${suffix}-axe.json`), JSON.stringify(results,null,2));
  await testInfo.attach("axe-results", {body:JSON.stringify(results,null,2), contentType:"application/json"});
  expect(results.violations.map(v => ({id:v.id, impact:v.impact, nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))).toEqual([]);
}
for (const theme of ["light", "dark"]) {
  test(`${theme} high contrast: WCAG 2.2 AA automated scan`, async ({ page }, testInfo) => {
    await page.goto("/tests/accessibility/");
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.dataset.contrast = "more"; }, theme);
    await expect(page.getByRole("heading", {level:1})).toBeVisible();
    await scan(page, testInfo, theme);
    await page.screenshot({path:testInfo.outputPath(`${theme}.png`),fullPage:true});
  });
  for (const label of ["modal", "flyout", "image", "video", "PDF"]) {
    test(`${theme}: ${label} dialog scan, focus containment and restoration`, async ({page}, testInfo) => {
      await page.goto("/tests/accessibility/");
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.dataset.contrast = "more"; }, theme);
      const trigger=page.getByRole("button", {name:`Open ${label}`, exact:true});
      await trigger.click();
      const dialog=page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect.poll(()=>dialog.evaluate(node=>node.contains(document.activeElement))).toBe(true);
      for(let i=0;i<12;i++){
        await page.keyboard.press("Tab");
        expect(await dialog.evaluate(node=>node.contains(document.activeElement))).toBe(true);
      }
      for(let i=0;i<12;i++){
        await page.keyboard.press("Shift+Tab");
        expect(await dialog.evaluate(node=>node.contains(document.activeElement))).toBe(true);
      }
      await scan(page,testInfo,`${theme}-${label}`);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
    });
  }
}

test.beforeEach(async ({page})=>{ await page.goto("/tests/accessibility/"); });
test("File picker opens using keyboard and remove has a name",async({page})=>{
  const picker=page.getByRole("button",{name:"Choose file",exact:true});
  await picker.focus();
  const chooser=page.waitForEvent("filechooser",{timeout:10000});
  await expect(picker).toBeFocused();
  await picker.press("Enter");
  await (await chooser).setFiles({name:"report.txt",mimeType:"text/plain",buffer:Buffer.from("Report")});
  await expect(page.getByRole("button",{name:"Replace file: report.txt",exact:true})).toBeFocused();
  await expect(page.getByRole("button",{name:"Remove file: report.txt",exact:true})).toBeVisible();
});
test("Combobox exposes active option, selection and Escape preserve focus",async({page})=>{
  const input=page.getByRole("combobox",{name:"Team",exact:true});
  await input.focus();
  await page.keyboard.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant",/.+-option-\d+$/);
  const active=await input.getAttribute("aria-activedescendant");
  await expect(page.locator(`[id="${active}"]`)).toHaveAttribute("role","option");
  await page.keyboard.press("Enter");
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded","false");
  await page.keyboard.press("Tab");
  await input.focus();
  await page.keyboard.press("Escape");
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded","false");
});
test("Date and time pickers enter with arrows and dismiss with Escape",async({page})=>{
  for(const id of ["date","range-start","time"]){
    const input=page.locator(`[id="${id}"]`);
    await input.focus();
    await input.press("ArrowDown");
    const popup=page.getByRole("dialog");
    await expect(popup).toBeVisible();
    const controlledId = await input.getAttribute("aria-controls");
    expect(controlledId).toBeTruthy();
    await expect(page.locator(`[id="${controlledId}"]`)).toHaveAttribute("role", "dialog");
    await expect.poll(()=>popup.evaluate(node=>node.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("aria-expanded","false");
  }
});
test("Tabs, accordion, tree, slider and switch work with keyboard",async({page})=>{
  await page.getByRole("tab",{name:"Overview",exact:true}).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab",{name:"Settings",exact:true})).toHaveAttribute("aria-selected","true");
  await expect(page.getByRole("tabpanel")).toHaveText("Settings content");
  const disclosure=page.getByRole("button",{name:"Account details",exact:true});
  await disclosure.focus();await page.keyboard.press("Enter");
  await expect(disclosure).toHaveAttribute("aria-expanded","true");
  const tree=page.getByRole("treeitem",{name:"Project",exact:true});
  await tree.focus();await page.keyboard.press("ArrowRight");
  await expect(tree).toHaveAttribute("aria-expanded","true");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("treeitem",{name:"Report",exact:true})).toBeFocused();
  const slider=page.getByRole("slider",{name:"Volume",exact:true});
  await slider.focus();await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuenow","51");
  const toggle=page.getByRole("switch",{name:"Enable notifications",exact:true});
  await toggle.focus();await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-checked","true");
});
test("Opening a dropdown far down the page does not scroll it",async({page})=>{
  await page.evaluate(()=>{ document.body.style.paddingTop="2000px"; });
  const trigger=page.getByRole("button",{name:"Actions",exact:true});
  await trigger.scrollIntoViewIfNeeded();
  const before=await page.evaluate(()=>window.scrollY);
  expect(before).toBeGreaterThan(0);
  await trigger.click();
  await expect(page.getByRole("menuitem",{name:"Edit record",exact:true})).toBeFocused();
  expect(await page.evaluate(()=>window.scrollY)).toBe(before);
});
test("Dropdown arrows skip disabled items and Escape restores trigger",async({page})=>{
  const trigger=page.getByRole("button",{name:"Actions",exact:true});
  await trigger.focus();await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem",{name:"Edit record",exact:true})).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem",{name:"Delete record",exact:true})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

for(const theme of ["light","dark"]){
  for(const control of ["team","date","range-start","time","mention","toast","music"]){
    test(`${theme}: open ${control} accessibility`,async({page},testInfo)=>{
      await page.evaluate(value=>{ document.documentElement.dataset.theme=value; document.documentElement.dataset.contrast="more"; },theme);
      if(control === "toast") {
        await page.getByRole("button",{name:"Show notification",exact:true}).click();
        // The banner fades in; scan the colors people read, not a frame of the fade.
        await expect(page.getByRole("status").filter({hasText:"Your changes were saved"}).locator("..")).toHaveCSS("opacity","1");
      }
      else if(control === "music") {
        await page.getByRole("button",{name:"Open music",exact:true}).click();
        await page.getByRole("button",{name:"Volume",exact:true}).click();
        await expect(page.getByRole("slider",{name:"Music volume"})).toBeFocused();
      } else if(control === "mention") {
        await page.locator("#mention").fill("@a");
        await expect(page.getByRole("listbox",{name:"Mention suggestions"})).toBeVisible();
      } else {
        await page.locator(`[id="${control}"]`).focus();
        await page.keyboard.press("ArrowDown");
      }
      await scan(page,testInfo,`${theme}-${control}`);
    });
  }
  test(`${theme}: field boundaries and indicator contrast`,async({page})=>{
    await page.evaluate(value=>{ document.documentElement.dataset.theme=value; document.documentElement.dataset.contrast="more"; },theme);
    const checks=await page.evaluate(()=>{
      const styles=getComputedStyle(document.documentElement);
      const color=name=>styles.getPropertyValue(`--color-${name}`).trim();
      const luminance=hex=>{
        const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
        return rgb.reduce((sum,v,i)=>sum+v*[0.2126,0.7152,0.0722][i],0);
      };
      const ratio=(a,b)=>{const [min,max]=[luminance(color(a)),luminance(color(b))].sort((a,b)=>a-b);return(max+0.05)/(min+0.05)};
      return ["field","background","surface","surface-2","surface-3"].map(bg=>({pair:`field-border/${bg}`,ratio:ratio("field-border",bg)}))
        .concat(["primary","secondary","success","warning","danger"].map(c=>({pair:`${c}/surface-3`,ratio:ratio(c,"surface-3")})))
        .concat(["foreground","muted"].flatMap(text=>["field","surface-2"].map(bg=>({pair:`${text}/${bg}`,ratio:ratio(text,bg),minimum:4.5}))));
    });
    for(const check of checks)expect(check.ratio,`${theme} ${check.pair}`).toBeGreaterThanOrEqual(check.minimum ?? 3);
  });
}
test("Screen reader names, error descriptions, current page and selected options",async({page})=>{
  const email=page.getByRole("textbox",{name:"Email",exact:true});
  await expect(email).toHaveAttribute("aria-invalid","true");
  await expect(page.getByRole("textbox",{name:"Unavailable amount",exact:true})).toBeDisabled();
  await expect(page.getByRole("textbox",{name:"Invalid amount",exact:true})).toHaveAttribute("aria-invalid","true");
  await expect(email).toHaveAccessibleDescription("Enter a valid email address.");
  await expect(page.getByRole("checkbox",{name:"Accept terms",exact:true})).toHaveAccessibleDescription("Required to continue");
  await expect(page.getByRole("button",{name:"Page 2",exact:true})).toHaveAttribute("aria-current","page");
  await expect(page.getByRole("progressbar",{name:"Progress",exact:true})).toHaveAttribute("aria-valuenow","50");
  await page.locator("#mention").fill("@a");
  const input=page.getByRole("combobox",{name:"Comment",exact:true});
  await expect(input).toHaveAttribute("aria-activedescendant",/.+-option-0$/);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("#mention")).toHaveValue(/@(?:alex|sam) /);
  await expect(page.locator("#mention")).toBeFocused();
  await expect(page.locator("#mention")).not.toHaveAttribute("aria-activedescendant");
});

test("Explorer context menu supports Shift+F10, arrows and Escape",async({page})=>{
  const trigger=page.getByRole("button",{name:"Documents",exact:true});
  await trigger.focus();await page.keyboard.press("Shift+F10");
  await expect(page.getByRole("menu",{name:"Actions for Documents"})).toBeVisible();
  await expect(page.getByRole("menuitem",{name:"Open",exact:true})).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("menuitem",{name:"Delete",exact:true})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
test("Rows select, and one context menu follows the right click",async({page},testInfo)=>{
  const row=name=>page.getByRole("row",{name,exact:true});
  const menu=page.getByRole("menu",{name:"Row actions"});
  await row("Budget").click();
  await expect(row("Budget")).toHaveAttribute("aria-selected","true");
  await row("Budget").dblclick();
  await expect(row("Budget")).toHaveAttribute("aria-selected","false");
  await row("Budget").click({button:"right"});
  await expect(page.getByRole("menuitem",{name:"Download",exact:true})).toBeFocused();
  await scan(page,testInfo,"row-menu",'[role="menu"]');
  await row("Plan").click({button:"right"});
  await expect(menu).toHaveCount(1);
  await expect(row("Plan")).toHaveAttribute("aria-selected","true");
  await page.keyboard.press("c");await page.keyboard.press("Enter");
  await expect(menu).toHaveCount(0);
  await expect(row("Plan")).toHaveAttribute("aria-selected","false");
  await row("Plan").click({button:"right"});
  await page.getByRole("heading",{level:1}).click();
  await expect(menu).toHaveCount(0);
});
test("Context menu works inside a modal and Escape closes only the menu",async({page})=>{
  await page.getByRole("button",{name:"Open modal",exact:true}).click();
  const item=page.getByRole("button",{name:"Attachment",exact:true});
  await item.click({button:"right"});
  await expect(page.getByRole("menuitem",{name:"Open",exact:true})).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem",{name:"Rename",exact:true})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(item).toBeFocused();
});
test("Items move by dragging them onto folders, rows, breadcrumbs and links",async({page})=>{
  const moved=page.getByTestId("moved");
  const button=name=>page.locator("button",{has:page.locator(`[title="${name}"]`)});
  const row=name=>page.getByRole("row",{name,exact:true});
  await button("Drag one").dragTo(button("Box"));await expect(moved).toHaveText("d1 to box");
  await button("Drag many").dragTo(button("Shelf"));await expect(moved).toHaveText("d2+box to shelf");
  await button("Drag one").dragTo(page.getByRole("link",{name:"Parent folder",exact:true}));await expect(moved).toHaveText("d1 to crumb");
  await button("Drag one").dragTo(page.getByRole("link",{name:"Drop link",exact:true}));await expect(moved).toHaveText("d1 to link");
  await row("Row file").dragTo(row("Row folder"));await expect(moved).toHaveText("r1 to row");
  // Refused: what is dragged itself, and what canDrop rejects.
  await button("Drag many").dragTo(button("Box"));
  await button("Drag one").dragTo(button("Shelf"));
  await expect(moved).toHaveText("r1 to row");
});
test("Dragging shows what moves and where it lands, and ends cleanly",async({page})=>{
  const button=name=>page.locator("button",{has:page.locator(`[title="${name}"]`)});
  await button("Drag many").hover();await page.mouse.down();
  await button("Shelf").hover();await button("Shelf").hover();
  await expect(button("Drag many")).toHaveClass(/opacity-50/);
  await expect(button("Box")).toHaveClass(/opacity-50/);
  await expect(button("Shelf")).toHaveClass(/outline-primary/);
  await expect(page.getByText("2 items",{exact:true})).toHaveCount(0);
  await page.getByRole("heading",{name:"Dialogs and viewers"}).hover();await page.mouse.up();
  await expect(button("Shelf")).not.toHaveClass(/outline-primary/);
  await expect(button("Drag many")).not.toHaveClass(/opacity-50/);
  await expect(page.getByTestId("moved")).toHaveText("");
});
test("Kanban and Widget provide keyboard and click alternatives to dragging",async({page})=>{
  await page.getByRole("button",{name:"Move Review design",exact:true}).click();
  await page.getByRole("menuitem",{name:"Move to Done",exact:true}).click();
  await expect(page.locator('[data-kanban-column="done"] [data-kanban-card="task"]')).toBeVisible();
  const card=page.locator('[data-kanban-card="task"]');
  await card.focus();await page.keyboard.press("Space");await page.keyboard.press("ArrowLeft");await page.keyboard.press("Enter");
  await expect(page.locator('[data-kanban-column="todo"] [data-kanban-card="task"]')).toBeVisible();
  await page.getByRole("button",{name:"Adjust Summary widget",exact:true}).click();
  await page.getByRole("menuitem",{name:"Make wider",exact:true}).click();
  await expect(page.locator('[data-widget-id="summary"]')).toHaveAttribute("data-col-span","3");
  await page.getByRole("button",{name:"Move Summary widget",exact:true}).focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-widget-id="summary"]')).toHaveAttribute("data-row","1");
});
for(const theme of ["light","dark"]){
  test(`${theme}: hover and focus maintain text contrast`,async({page},testInfo)=>{
    await page.evaluate(value=>{ document.documentElement.dataset.theme=value; document.documentElement.dataset.contrast="more"; },theme);
    for(const color of ["primary","secondary","success","warning","danger"]){
      for(const variant of ["solid","soft","outline","text"]){
        const button=page.getByRole("button",{name:`${color} ${variant}`,exact:true});
        await button.hover();
        await button.focus();
        await scan(page,testInfo,`${theme}-${color}-${variant}`,`[data-color="${color}"]`);
      }
    }
  });
}
test("Mobile reflow and high-contrast focus remain operable",async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.emulateMedia({forcedColors:"active"});
  const input=page.getByRole("textbox",{name:"Name",exact:true});
  await input.focus();
  const outline=await input.evaluate(node=>getComputedStyle(node.parentElement.parentElement).outlineStyle);
  expect(outline).toBe("solid");
});

test("Image zoom can be panned with keyboard and click controls",async({page})=>{
  await page.getByRole("button",{name:"Open image",exact:true}).click();
  await page.getByRole("button",{name:"Zoom in",exact:true}).click();
  const canvas=page.getByRole("region",{name:"Image canvas",exact:true});
  const image=page.getByRole("dialog").getByRole("img",{name:"Sample image",exact:true});
  await canvas.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(()=>image.evaluate(node=>new DOMMatrix(getComputedStyle(node).transform).m41)).not.toBe(0);
  const afterKeyboard=await image.getAttribute("style");
  await page.getByRole("button",{name:"Pan down",exact:true}).click();
  await expect.poll(()=>image.getAttribute("style")).not.toBe(afterKeyboard);
});

test("Unique relationships, dismissible badge, upload and chat preview keyboard access",async({page})=>{
  const duplicateIds=await page.evaluate(()=>{
    const ids=[...document.querySelectorAll("[id]")].map(node=>node.id);
    return ids.filter((id,index)=>ids.indexOf(id)!==index);
  });
  expect(duplicateIds).toEqual([]);
  const dismiss=page.getByRole("button",{name:"Dismiss badge",exact:true});
  await expect(dismiss).toHaveAccessibleDescription("Active filter");
  await dismiss.focus();await page.keyboard.press("Enter");
  await expect(dismiss).toHaveCount(0);
  const upload=page.getByRole("button",{name:"Upload files",exact:true});
  await upload.focus();
  const chooser=page.waitForEvent("filechooser",{timeout:10000});
  await upload.press("Enter");
  await (await chooser).setFiles([]);
  const preview=page.getByRole("button",{name:"Preview attached image",exact:true});
  await preview.focus();await page.keyboard.press("Enter");
  const dialog=page.getByRole("dialog",{name:"Attached image preview",exact:true});
  await expect(dialog.getByRole("img",{name:"Existera logo",exact:true})).toBeVisible();
  await page.keyboard.press("Tab");
  expect(await dialog.evaluate(node=>node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(preview).toBeFocused();
});

for(const theme of ["light","dark"]){
  test(`${theme}: glass is opt-in and yields to the contrast palette`,async({page})=>{
    await page.evaluate(value=>{ document.documentElement.dataset.theme=value; },theme);
    const trigger=page.getByRole("button",{name:"Open modal",exact:true});
    const dialog=page.getByRole("dialog",{name:"Account dialog"});
    const blur=value=>expect(dialog).toHaveCSS("backdrop-filter",value);
    await trigger.click();
    await blur("none");
    await page.evaluate(()=>{ document.documentElement.dataset.material="glass"; });
    await blur(/blur\(30px\)/);
    await page.evaluate(()=>{ document.documentElement.dataset.contrast="more"; });
    await blur("none");
  });
}

for(const theme of ["light","dark"]){
  test(`${theme}: standard palette keeps text readable, also on hover and focus`,async({page},testInfo)=>{
    const contrast={type:"rule",values:["color-contrast"]};
    await page.evaluate(value=>{ document.documentElement.dataset.theme=value; },theme);
    // Colors fade in; measure where they end.
    const settle=()=>expect.poll(()=>page.evaluate(()=>new Promise(requestAnimationFrame).then(()=>document.getAnimations().filter(a=>a.effect?.getTiming().iterations !== Infinity).length))).toBe(0);
    await settle();
    await scan(page,testInfo,`${theme}-standard`,undefined,contrast);
    for(const color of ["primary","secondary","success","warning","danger"]){
      for(const variant of ["solid","soft","outline","text"]){
        const button=page.getByRole("button",{name:`${color} ${variant}`,exact:true});
        await button.hover();
        await button.focus();
        await settle();
        await scan(page,testInfo,`${theme}-standard-${color}-${variant}`,`[data-color="${color}"]`,contrast);
      }
    }
  });
}

test("Standard visual palette and subtle unfocused borders are retained",async({page})=>{
  for(const theme of ["light","dark"]){
    await page.evaluate(value=>{
      delete document.documentElement.dataset.contrast;
      document.documentElement.dataset.theme=value;
    },theme);
    const tokens=await page.evaluate(()=>{
      const s=getComputedStyle(document.documentElement);
      return ["primary","success","field-border"].map(name=>s.getPropertyValue(`--color-${name}`).trim());
    });
    expect(tokens).toEqual(theme === "light" ? ["#185cd8","#03734d","#cbd5e1"] : ["#5f99ff","#3fad80","#2e2e35"]);
  }
  await expect(page.getByRole("link",{name:"Jump to forms",exact:true})).toHaveCSS("text-decoration-line","none");
});

test("Radio and checkbox take rich labels, an icon and centering",async({page})=>{
  const radio=page.getByRole("radio",{name:"Inbox 3",exact:true});
  await page.getByTestId("radio-icon").click({force:true});
  await expect(radio).toBeChecked();
  const middle=async locator=>{const box=await locator.boundingBox();return box.y+box.height/2;};
  expect(Math.abs(await middle(radio)-await middle(page.getByTestId("radio-icon")))).toBeLessThan(1);
  await expect(page.getByRole("checkbox",{name:"Rich label",exact:true})).toHaveAccessibleDescription("Rich details");
});
test("Dropdown marks the chosen item and follows a changed alignment",async({page},testInfo)=>{
  const trigger=page.getByRole("button",{name:"Sort files",exact:true});
  const item=name=>page.getByRole("menuitemradio",{name,exact:true});
  await trigger.click();
  await expect(item("By name")).toBeFocused();
  await expect(item("By name")).toHaveAttribute("aria-checked","true");
  await expect(page.getByRole("menuitem",{name:"Report file",exact:true})).toHaveClass(/text-warning/);
  await scan(page,testInfo,"sort-menu",'[role="menu"]');
  await page.keyboard.press("ArrowDown");await page.keyboard.press("Enter");
  await page.getByRole("button",{name:"Align right",exact:true}).click();
  await trigger.click();
  await expect(item("By size")).toHaveAttribute("aria-checked","true");
  const edge=async locator=>{const box=await locator.boundingBox();return box.x+box.width;};
  await expect.poll(async()=>Math.abs(await edge(page.getByRole("menu"))-await edge(trigger))).toBeLessThan(2);
});
test("A date picker inside a dropdown keeps the menu open",async({page})=>{
  await page.getByRole("button",{name:"Send later",exact:true}).click();
  await expect(page.getByRole("menuitem",{name:"Tomorrow",exact:true})).toBeFocused();
  await page.keyboard.press("Tab");
  const date=page.locator("#menu-date");
  await expect(date).toBeFocused();
  const day=page.getByRole("dialog").locator("[data-calendar-day]:not(:disabled)").nth(10);
  await day.click();
  await expect(date).not.toHaveValue("");
  await expect(page.getByRole("menu")).toBeVisible();
  await date.click();await date.press("ArrowDown");
  await expect.poll(()=>page.getByRole("dialog").evaluate(node=>node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect.poll(()=>page.getByRole("dialog").evaluate(node=>node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("heading",{level:1}).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
});
test("A tooltip at the corner stays in the window on one line",async({page})=>{
  await page.getByRole("button",{name:"Edge",exact:true}).hover();
  const tooltip=page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  const box=await tooltip.boundingBox();
  const {width}=page.viewportSize();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x+box.width).toBeLessThanOrEqual(width);
  expect(box.height).toBeLessThan(36);
});
test("A toast action runs once and closes the toast",async({page})=>{
  await page.getByRole("button",{name:"Delete note",exact:true}).click();
  await page.getByRole("button",{name:"Undo",exact:true}).click();
  await expect(page.getByText("Note deleted",{exact:true})).toHaveCount(0);
  await expect(page.getByTestId("undone")).toHaveText("1");
});
test("Date and time share one field and one value",async({page},testInfo)=>{
  const date=page.locator("#when");
  const value=page.getByTestId("when");
  await date.fill("10-01-2027");
  await expect(value).toHaveText("");
  await expect(date).toHaveValue("10-01-2027");
  const hour=page.getByRole("combobox",{name:"Publish hour",exact:true});
  await hour.click();
  await page.getByRole("button",{name:"hour 08",exact:true}).click();
  await expect(value).toHaveText("2027-01-10T08:00");
  await expect(date).toHaveAttribute("aria-invalid","true");
  await hour.click();
  await page.getByRole("button",{name:"hour 14",exact:true}).click();
  await expect(value).toHaveText("2027-01-10T14:00");
  await expect(date).not.toHaveAttribute("aria-invalid");
  await expect(page.locator('input[name="when"]')).toHaveValue("2027-01-10T14:00");
  await page.keyboard.press("Escape");
  await scan(page,testInfo,"date-time",'[role="group"][aria-label="Publish"]');
  await date.fill("");
  await expect(value).toHaveText("");
  await expect(hour).toHaveValue("");
});
test("A stable ref is given the field once",async({page})=>{
  const input=page.getByRole("textbox",{name:"Counted",exact:true});
  await input.fill("abc");
  await expect(page.getByTestId("ref-calls")).toHaveText("1");
});
test("Cells may be components, also the first one of an expandable row",async({page})=>{
  const row=page.getByRole("row",{name:/Composed cell/});
  await expect(row.getByRole("cell")).toHaveCount(2);
  await expect(row.getByRole("button",{name:"Show details"})).toHaveCount(1);
  await row.getByRole("button",{name:"Show details"}).click();
  await expect(page.getByText("Composed details",{exact:true})).toBeVisible();
});
test("A tree without branches keeps no room for arrows",async({page})=>{
  const arrow=name=>page.getByRole("treeitem",{name,exact:true}).locator("[data-tree-arrow]").first();
  await expect(arrow("Flat")).toBeHidden();
  await expect(arrow("Project")).toBeVisible();
});
test("Mention suggestions stand right above the text cursor and follow it",async({page})=>{
  await page.evaluate(()=>{ document.body.style.paddingBottom="1000px"; document.querySelector("#mention").style.paddingLeft="0"; });
  const popup=page.getByRole("listbox",{name:"Mention suggestions"}).locator("..");
  const gapAbove=async top=>{const box=await popup.boundingBox();return top-(box.y+box.height);};
  const toBottom=id=>page.locator(id).evaluate(node=>window.scrollBy(0,node.getBoundingClientRect().top-500));
  const textWidth=(id,text)=>page.locator(id).evaluate((node,text)=>{
    const context=document.createElement("canvas").getContext("2d");context.font=getComputedStyle(node).font;return context.measureText(text).width;
  },text);

  await toBottom("#mention");
  const input=page.locator("#mention");
  await input.fill("Thanks for the review @a");
  await expect(page.getByRole("option",{name:/Alex Smith/})).toBeVisible();
  const field=await input.boundingBox();
  await expect.poll(async()=>Math.abs(await gapAbove(field.y)-8)).toBeLessThan(1.5);
  const expected=field.x+await textWidth("#mention","Thanks for the review @a");
  expect(Math.abs((await popup.boundingBox()).x-expected)).toBeLessThan(3);
  await input.fill("@a");
  await expect.poll(async()=>(await popup.boundingBox()).x).toBeLessThan(expected-50);
  await page.keyboard.press("Escape");

  await toBottom("#notes");
  const notes=page.locator("#notes");
  const lineTop=line=>notes.evaluate((node,line)=>{
    const style=getComputedStyle(node);
    return node.getBoundingClientRect().top+node.clientTop+parseFloat(style.paddingTop)+parseFloat(style.lineHeight)*line-node.scrollTop;
  },line);
  await notes.fill("One\n@a");
  await expect(popup).toBeVisible();
  // The cursor is a little shorter than its line.
  await expect.poll(async()=>{const gap=await gapAbove(await lineTop(1));return gap>2&&gap<9;}).toBe(true);

  await page.evaluate(()=>{ document.body.style.paddingBottom="0"; });
  await input.evaluate(node=>window.scrollBy(0,node.getBoundingClientRect().top-60));
  await input.fill("Hi @a");
  await expect.poll(async()=>{const box=await popup.boundingBox(),at=await input.boundingBox();return box.y-(at.y+at.height);}).toBeGreaterThan(6);
});
test("An empty choice of a select shows instead of the placeholder",async({page})=>{
  const field=page.getByLabel("Visibility",{exact:true}), clear=field.locator("..").getByRole("button",{name:"Clear selection"});
  const shown=()=>field.evaluate(node=>node.selectedOptions[0].label);
  await expect(field.locator("option")).toHaveText(["All","Public"]);
  expect(await shown()).toBe("All");
  await expect(clear).toHaveCount(0);
  await field.selectOption("public");
  await clear.click();
  expect(await shown()).toBe("All");
  await field.selectOption("public");
  await field.selectOption("");
  expect(await shown()).toBe("All");
  await expect(page.getByLabel("Country",{exact:true}).locator("option").first()).toHaveText("Choose country");
  await expect(page.getByLabel("Username",{exact:true})).toHaveAttribute("autocomplete","username");
});
for(const theme of ["light","dark"]){
  test(`${theme}: an open menu does not look like the panel behind it`,async({page},testInfo)=>{
    await page.evaluate(value=>{ document.documentElement.dataset.theme=value; },theme);
    await page.getByRole("button",{name:"Sort files",exact:true}).click();
    const menu=page.getByRole("menu");
    const look=()=>menu.evaluate(node=>{
      const panel=document.createElement("div");
      panel.style.cssText="background:var(--color-surface);border:1px solid var(--color-border)";
      document.body.append(panel);
      const [a,b]=[getComputedStyle(node),getComputedStyle(panel)];
      const result={background:a.backgroundColor!==b.backgroundColor,border:a.borderTopColor!==b.borderTopColor,shadow:a.boxShadow!=="none"};
      panel.remove();
      return result;
    });
    await expect.poll(look).toEqual({background:true,border:true,shadow:true});
    await page.getByRole("menuitemradio",{name:"By size"}).hover();
    await expect.poll(()=>page.getByRole("menuitemradio",{name:"By size"}).evaluate(node=>getComputedStyle(node).backgroundColor!==getComputedStyle(node.closest("[role=menu]")).backgroundColor)).toBe(true);
    await scan(page,testInfo,`${theme}-popup`,'[role="menu"]');
  });
}
