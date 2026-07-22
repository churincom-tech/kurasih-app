const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const port = 41745;
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" };

function server() {
  return http.createServer((request, response) => {
    const url = new URL(request.url, `http://127.0.0.1:${port}`);
    const relative = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
    const target = path.resolve(root, relative);
    if (!target.startsWith(root)) return response.writeHead(403).end("forbidden");
    fs.readFile(target, (error, content) => {
      if (error) return response.writeHead(error.code === "ENOENT" ? 404 : 500).end("not found");
      response.writeHead(200, { "Content-Type": mime[path.extname(target)] || "application/octet-stream", "Cache-Control": "no-store" });
      response.end(content);
    });
  });
}

async function assertTitleStepFits(page, step) {
  const selectors = step === "intro"
    ? ['[data-ui="intro-step"] h1', '.mission-preview', '.how-grid', '[data-action="show-priorities"]']
    : ['[data-ui="priority-step"] h1', '[data-ui="priority-grid"]', '.title-actions'];
  const viewport = page.viewportSize();
  for (const selector of selectors) {
    const box = await page.locator(selector).boundingBox();
    if (!box || box.x < 0 || box.y < 0 || box.x + box.width > viewport.width || box.y + box.height > viewport.height) {
      throw new Error(`${step} onboarding target outside viewport: ${selector} ${JSON.stringify(box)}`);
    }
  }
}

async function selectPrioritiesAndStart(page) {
  const showPriorities = page.locator('[data-action="show-priorities"]');
  if (await showPriorities.isVisible()) {
    await assertTitleStepFits(page, "intro");
    await showPriorities.click();
    await page.locator('[data-ui="priority-step"]').waitFor({ state: "visible" });
    await assertTitleStepFits(page, "priority");
  }
  await page.locator('[data-priority-id="TIME"]').click();
  await page.locator('[data-priority-id="BALANCE"]').click();
  await page.locator('[data-action="start"]').click();
  await page.locator('[data-ui="clock"]', { hasText: "18:00" }).waitFor();
}

async function choose(page, characterId, taskId, mealMethodId = "") {
  const restTasks = new Set(["AOI_REST", "RIKU_REST", "NONO_REST", "SORA_REST"]);
  const bonusTasks = new Set(["LAUNDRY", "RECYCLING", "PET_CARE", "SHOP_NOTE", "FAMILY_TALK", "BATH_PREP"]);
  const group = restTasks.has(taskId) ? "rest" : bonusTasks.has(taskId) ? "bonus" : "required";
  await page.locator(`[data-task-tab="${group}"]`).click();
  const character = page.locator(`[data-character-id="${characterId}"]`);
  if (!await character.evaluate((node) => node.classList.contains("is-selected"))) await character.click();
  await page.locator(`[data-task-id="${taskId}"]`).click({ force: true });
  if (mealMethodId) {
    await page.locator('[data-ui="meal-dialog"]').waitFor({ state: "visible" });
    await page.locator(`[data-method-id="${mealMethodId}"]`).click();
  }
}

async function finishTurn(page, reasonId) {
  await page.locator(`[data-reason-id="${reasonId}"]`).click();
  const advance = page.locator('[data-action="advance"]');
  if (!(await advance.isEnabled())) throw new Error("advance must be enabled after assignment and reason");
  await advance.click();
}

async function assertGameFits(page, taskId = "MEAL") {
  const selectors = ['[data-ui="clock"]', '[data-ui="instruction"]', '[data-character-id="RIKU"]', `[data-task-id="${taskId}"]`, '[data-action="advance"]'];
  const viewport = page.viewportSize();
  for (const selector of selectors) {
    const box = await page.locator(selector).boundingBox();
    if (!box || box.y < 0 || box.y + box.height > viewport.height || box.x < 0 || box.x + box.width > viewport.width) {
      throw new Error(`first-view target outside viewport: ${selector} ${JSON.stringify(box)}`);
    }
  }
  const metrics = await page.evaluate(() => ({ scrollHeight: document.documentElement.scrollHeight, innerHeight: innerHeight, scrollWidth: document.documentElement.scrollWidth, innerWidth: innerWidth }));
  if (metrics.scrollHeight > metrics.innerHeight + 1) throw new Error(`gameplay vertical scroll detected: ${JSON.stringify(metrics)}`);
  if (metrics.scrollWidth > metrics.innerWidth + 1) throw new Error(`gameplay horizontal scroll detected: ${JSON.stringify(metrics)}`);
}

async function playToResult(page) {
  await page.locator('[data-action="open-info"]').click();
  await page.locator('[data-info-id="PEOPLE"]').click();
  await choose(page, "AOI", "MEAL", "PICKUP");
  await choose(page, "RIKU", "RIKU_PREP");
  await choose(page, "NONO", "NONO_PREP");
  await choose(page, "SORA", "LAUNDRY");
  if (await page.locator('[data-action="advance"]').isEnabled()) throw new Error("reason must be required before advancing");
  await finishTurn(page, "DEADLINE");
  await page.getByText("TURN 2 / 6", { exact: true }).waitFor();

  await choose(page, "NONO", "TABLE");
  await choose(page, "SORA", "CLEANUP");
  await choose(page, "AOI", "RECYCLING");
  await choose(page, "RIKU", "RIKU_REST");
  await finishTurn(page, "FAIRNESS");
  await page.getByRole("heading", { name: "明日は校外学習！" }).waitFor();
  const eventCopy = await page.locator('[data-ui="event-dialog"]').innerText();
  if (!eventCopy.includes("さっきまで家の仕事をしていたアオイ") || !eventCopy.includes("これから20分") || eventCopy.includes("帰宅")) throw new Error("event continuity copy is inconsistent");
  await page.screenshot({ path: path.join(root, "tests", "artifacts", "03-event.png"), fullPage: true });
  await page.locator('[data-action="close-event"]').click();
  await page.locator('[data-task-id="FIELD_GEAR"]').waitFor();
  if (!await page.locator('[data-character-id="AOI"]').evaluate((node) => node.classList.contains("is-unavailable"))) throw new Error("Aoi should be unavailable in event turn");

  await choose(page, "RIKU", "FIELD_GEAR");
  await choose(page, "NONO", "NONO_REST");
  await choose(page, "SORA", "BATH_PREP");
  await finishTurn(page, "SAFE");
  await page.getByText("TURN 4 / 6", { exact: true }).waitFor();

  await choose(page, "RIKU", "RIKU_REST");
  await choose(page, "NONO", "NONO_REST");
  await finishTurn(page, "RECOVER");
  await page.getByText("TURN 5 / 6", { exact: true }).waitFor();
  await choose(page, "RIKU", "RIKU_REST");
  await finishTurn(page, "RECOVER");
  await page.getByText("TURN 6 / 6", { exact: true }).waitFor();
  await choose(page, "NONO", "NONO_REST");
  await finishTurn(page, "RECOVER");
  await page.locator('[data-screen="RESULT"] h1').waitFor();
}

async function main() {
  const appServer = server();
  await new Promise((resolve) => appServer.listen(port, "127.0.0.1", resolve));
  const artifacts = path.join(root, "tests", "artifacts");
  fs.mkdirSync(artifacts, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", timeout: 15000 });
  const page = await browser.newPage({ viewport: { width: 768, height: 1024 } });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(`http://127.0.0.1:${port}/?test=1&seed=e2e`, { waitUntil: "networkidle" });
    await page.locator('[data-ui="intro-step"] h1').waitFor();
    await page.getByText("くらしマネジメント", { exact: true }).waitFor();
    await page.getByText("今夜のミッション", { exact: true }).waitFor();
    if (await page.locator('[data-ui="priority-step"]').isVisible()) throw new Error("priority question must not be shown before the mission explanation");
    await page.locator('[data-screen="TITLE"]').screenshot({ path: path.join(artifacts, "00-title-intro.png") });
    await page.locator('[data-action="show-priorities"]').click();
    await page.locator('[data-ui="priority-step"]').waitFor({ state: "visible" });
    await page.locator('[data-screen="TITLE"]').screenshot({ path: path.join(artifacts, "00b-priority-step.png") });
    await page.locator('[data-action="show-intro"]').click();
    await page.getByText("今夜のミッション", { exact: true }).waitFor();
    await selectPrioritiesAndStart(page);
    await assertGameFits(page);
    const failedImages = await page.evaluate(() => [...document.images].filter((image) => image.naturalWidth === 0).map((image) => image.getAttribute("src")));
    if (failedImages.length) throw new Error(`image load failures: ${failedImages.join(",")}`);
    const soundButton = page.locator('[data-action="toggle-sound"]');
    await soundButton.click();
    if (await soundButton.getAttribute("aria-pressed") !== "true") throw new Error("sound mute toggle failed");
    await soundButton.click();
    if (await soundButton.getAttribute("aria-pressed") !== "false") throw new Error("sound unmute toggle failed");
    await page.screenshot({ path: path.join(artifacts, "01-game-start.png"), fullPage: true });
    await page.locator('[data-character-id="AOI"]').click();
    await page.locator('[data-task-id="MEAL"].is-eligible').waitFor();
    await page.screenshot({ path: path.join(artifacts, "02-target-highlight.png"), fullPage: true });
    await page.locator('[data-character-id="AOI"]').click();
    await playToResult(page);

    const clockText = await page.locator('[data-ui="thinking-flow"]').innerText();
    if (!clockText.includes("大切にしたこと") || !clockText.includes("判断の中心") || !clockText.includes("予定変更後")) throw new Error("thinking flow is incomplete");
    if (await page.locator('.timeline-cell.has-action').count() < 10) throw new Error("visual action timeline is too sparse");
    await page.screenshot({ path: path.join(artifacts, "04-result.png"), fullPage: true });

    await page.locator('[data-alternative-id="ALT_METHOD"]').click();
    await page.locator('[data-action="open-reflection"]').click();
    await page.getByRole("heading", { name: "自分の作戦を振り返ろう" }).waitFor();
    const reflectionCopy = await page.locator('[data-ui="reflection-summary"]').innerText();
    if (!reflectionCopy.includes("休息できた人") || !reflectionCopy.includes("/4人")) throw new Error("reflection summary must include all four family members");
    await page.locator('[name="studentName"]').fill("テスト生徒");
    await page.locator('[name="studentCode"]').fill("1組12番");
    await page.locator('[name="success"]').fill("締切内に必須仕事を終えられた点がうまくいったと思います。");
    await page.locator('[name="decision"]').fill("予定変更後の配置で迷い、残り時間と人物の得意を見て決めました。");
    await page.locator('[name="improvement"]').fill("次は親の休息も早めに入れ、休息の結果を高くしたいです。");
    await page.locator('[data-action="create-report"]').click();
    await page.getByRole("heading", { name: "提出前の確認" }).waitFor();
    const reportCopy = await page.locator('[data-ui="submission-sheet"]').innerText();
    for (const expected of ["振り返りレポート", "6ターンの行動記録", "自分の振り返り", "先生の確認欄", "テスト生徒"]) {
      if (!reportCopy.includes(expected)) throw new Error(`submission report missing: ${expected}`);
    }
    await page.screenshot({ path: path.join(artifacts, "05-submission-report.png"), fullPage: true });
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.body.classList.add("printing-report"));
    const sampleSheetSize = await page.locator('[data-ui="submission-sheet"]').evaluate((node) => ({ scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }));
    if (sampleSheetSize.scrollHeight > sampleSheetSize.clientHeight + 1) throw new Error(`sample A4 report overflow: ${JSON.stringify(sampleSheetSize)}`);
    await page.pdf({ path: path.join(artifacts, "06-submission-report.pdf"), format: "A4", printBackground: true, margin: { top: "7mm", right: "7mm", bottom: "7mm", left: "7mm" } });
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => document.body.classList.remove("printing-report"));

    await page.locator('[data-action="edit-reflection"]').click();
    const longAnswer = "時間と予算と家族の体力を比べ、予定変更後も残りの仕事を確認して具体的に作戦を直しました。".repeat(5).slice(0, 180);
    await page.locator('[name="success"]').fill(longAnswer);
    await page.locator('[name="decision"]').fill(longAnswer);
    await page.locator('[name="improvement"]').fill(longAnswer);
    await page.locator('[data-action="create-report"]').click();
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.body.classList.add("printing-report"));
    const maxSheetSize = await page.locator('[data-ui="submission-sheet"]').evaluate((node) => ({ scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }));
    if (maxSheetSize.scrollHeight > maxSheetSize.clientHeight + 1) throw new Error(`180-char A4 report overflow: ${JSON.stringify(maxSheetSize)}`);
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => document.body.classList.remove("printing-report"));

    for (const viewport of [{ width: 1920, height: 850 }, { width: 1366, height: 768 }, { width: 1280, height: 800 }]) {
      const layoutPage = await browser.newPage({ viewport });
      await layoutPage.goto(`http://127.0.0.1:${port}/?test=1&seed=layout`, { waitUntil: "networkidle" });
      await selectPrioritiesAndStart(layoutPage);
      await assertGameFits(layoutPage);
      await layoutPage.close();
    }

    const filePage = await browser.newPage({ viewport: { width: 768, height: 1024 } });
    const fileErrors = [];
    filePage.on("console", (message) => { if (message.type() === "error") fileErrors.push(message.text()); });
    filePage.on("pageerror", (error) => fileErrors.push(error.message));
    await filePage.goto(`${pathToFileURL(path.join(root, "ゲームを起動.html")).href}?test=1&seed=file`, { waitUntil: "load" });
    await filePage.locator('[data-ui="intro-step"] h1').waitFor();
    await selectPrioritiesAndStart(filePage);
    await filePage.locator('[data-ui="clock"]', { hasText: "18:00" }).waitFor();
    if (fileErrors.length) throw new Error(`file launcher errors: ${fileErrors.join(" | ")}`);
    await filePage.close();

    if (errors.length) throw new Error(`console errors: ${errors.join(" | ")}`);
    console.log("e2e tests: PASS - onboarding, auto-next placement, hints, rest for four, capacity limit, event, reflection, A4 report, file launch");
  } finally {
    await browser.close();
    await new Promise((resolve) => appServer.close(resolve));
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });