(() => {
"use strict";
const GAME_VERSION = 5;
const TOTAL_TURNS = 6;
const EVENT_TURN = 2;
const EVENT_CONSTRAINT = Object.freeze({ characterId: "AOI", label: "急な仕事対応", reason: "アオイに急な仕事の連絡が入り、この20分は家の仕事を担当できません。" });

const CHARACTERS = [
  { id: "AOI", name: "アオイ", role: "家事全般が得意", color: "#d96c52", portrait: "assets/generated/portrait-aoi.webp", energy: 5 },
  { id: "RIKU", name: "リク", role: "中学生・自分の準備が得意", color: "#315f9d", portrait: "assets/generated/portrait-riku.webp", energy: 5 },
  { id: "NONO", name: "ノノ", role: "配膳と整理が得意", color: "#d09a27", portrait: "assets/generated/portrait-nono.webp", energy: 5 },
  { id: "SORA", name: "ソラ", role: "片付けと洗濯が得意", color: "#38786f", portrait: "assets/generated/portrait-sora.webp", energy: 5 }
];

const PRIORITIES = [
  { id: "TIME", label: "締切を守る", short: "締切", color: "#d85f4b", description: "食事や明日の準備を時間までに終える" },
  { id: "BUDGET", label: "予算を守る", short: "予算", color: "#4b7a69", description: "便利さだけでなく使うお金も考える" },
  { id: "REST", label: "休息を確保", short: "休息", color: "#6d6ab7", description: "仕事だけで埋めず、回復する時間をつくる" },
  { id: "BALANCE", label: "負担を分ける", short: "分担", color: "#c48927", description: "一人に仕事が集中しないようにする" }
];

const REASONS = [
  { id: "DEADLINE", label: "締切が近い", color: "#d85f4b", axis: "TIME" },
  { id: "SKILL", label: "この人が得意", color: "#315f9d", axis: "BALANCE" },
  { id: "FAIRNESS", label: "負担を分けたい", color: "#c48927", axis: "BALANCE" },
  { id: "SAVE", label: "予算を守りたい", color: "#4b7a69", axis: "BUDGET" },
  { id: "RECOVER", label: "休息を確保したい", color: "#6d6ab7", axis: "REST" },
  { id: "SAFE", label: "安全・条件に合う", color: "#38786f", axis: "TIME" }
];

const INFO_CARDS = [
  { id: "PEOPLE", title: "誰が、いつ、何をできる？", body: "人物ごとの得意な仕事、体力、今の利用可否を比べます。", supports: "担当と開始時刻" },
  { id: "MEAL", title: "食事方法を比べる", body: "手作り・時短調理・受け取りは、必要時間と予算が異なります。", supports: "方法・時間・予算" },
  { id: "SAFE", title: "安全と設備の条件", body: "担当できる人物や、先に終える必要がある仕事を確認します。", supports: "安全と前提条件" },
  { id: "SPLIT", title: "仕事を分ける方法", body: "同じ仕事に協力する方法と、別の仕事を同時に進める方法があります。", supports: "分担と効率" },
  { id: "REST", title: "休息も生活資源", body: "空いた時間ではなく、予定として休息を確保すると体力が戻ります。", supports: "体力とゆとり" },
  { id: "CHANGE", title: "予定が変わったとき", body: "変化した条件、影響する仕事、残す部分、直す部分の順に見ます。", supports: "事件後の改善" }
];

const MEAL_METHODS = [
  { id: "COOK", label: "材料からつくる", tag: "節約型", required: 4, cost: 2, description: "時間はかかるが予算を抑えやすい", color: "#4b7a69" },
  { id: "QUICK", label: "時短調理を組み合わせる", tag: "調整型", required: 3, cost: 4, description: "時間と予算の中間。分担しやすい", color: "#c48927" },
  { id: "PICKUP", label: "準備済みを受け取る", tag: "時間型", required: 1, cost: 7, description: "短時間だが予算を多く使う", color: "#d85f4b" }
];

const TASKS = [
  { id: "MEAL", label: "夕食", short: "夕食", required: 3, deadline: 3, allowed: ["AOI", "RIKU", "SORA"], color: "#d96c52", kind: "shared", group: "required", room: "キッチン" },
  { id: "TABLE", label: "配膳", short: "配膳", required: 1, deadline: 3, allowed: ["AOI", "RIKU", "NONO", "SORA"], color: "#d09a27", kind: "shared", group: "required", unlock: "MEAL_2", room: "ダイニング" },
  { id: "RIKU_PREP", label: "リクの明日の準備", short: "リク準備", required: 2, deadline: 6, allowed: ["AOI", "RIKU", "SORA"], color: "#315f9d", kind: "personal", group: "required", room: "準備コーナー" },
  { id: "NONO_PREP", label: "ノノの明日の準備", short: "ノノ準備", required: 2, deadline: 6, allowed: ["AOI", "NONO", "SORA"], color: "#8f6cb5", kind: "personal", group: "required", room: "準備コーナー" },
  { id: "CLEANUP", label: "食後の片付け", short: "片付け", required: 2, deadline: 6, allowed: ["AOI", "RIKU", "NONO", "SORA"], color: "#38786f", kind: "shared", group: "required", unlock: "MEAL_DONE", room: "キッチン" },
  { id: "FIELD_GEAR", label: "校外学習の水筒・雨具", short: "校外学習", required: 2, deadline: 5, allowed: ["AOI", "RIKU", "SORA"], color: "#b4494d", kind: "event", group: "required", eventOnly: true, room: "玄関" },
  { id: "AOI_REST", label: "アオイの休息", short: "アオイ休息", required: 1, deadline: 6, allowed: ["AOI"], color: "#d96c52", kind: "rest", group: "rest", repeatable: true, room: "リビング" },
  { id: "RIKU_REST", label: "リクの休息", short: "リク休息", required: 1, deadline: 6, allowed: ["RIKU"], color: "#547ea8", kind: "rest", group: "rest", repeatable: true, room: "リビング" },
  { id: "NONO_REST", label: "ノノの休息", short: "ノノ休息", required: 1, deadline: 6, allowed: ["NONO"], color: "#9b77bc", kind: "rest", group: "rest", repeatable: true, room: "リビング" },
  { id: "SORA_REST", label: "ソラの休息", short: "ソラ休息", required: 1, deadline: 6, allowed: ["SORA"], color: "#38786f", kind: "rest", group: "rest", repeatable: true, room: "リビング" },
  { id: "LAUNDRY", label: "洗濯物を取り込む", short: "洗濯", required: 1, deadline: 4, allowed: ["AOI", "RIKU", "NONO", "SORA"], color: "#4d8496", kind: "optional", group: "bonus", room: "物干し" },
  { id: "RECYCLING", label: "資源ごみをまとめる", short: "資源ごみ", required: 1, deadline: 4, allowed: ["AOI", "RIKU", "NONO", "SORA"], color: "#65905e", kind: "optional", group: "bonus", room: "玄関" },
  { id: "PET_CARE", label: "ペットの水と食事", short: "ペット", required: 1, deadline: 3, allowed: ["RIKU", "NONO", "SORA"], color: "#b07147", kind: "optional", group: "bonus", room: "リビング" },
  { id: "SHOP_NOTE", label: "明日の買物メモ", short: "買物メモ", required: 1, deadline: 6, allowed: ["AOI", "RIKU", "SORA"], color: "#587f63", kind: "optional", group: "bonus", room: "ダイニング" },
  { id: "FAMILY_TALK", label: "家族の連絡タイム", short: "家族連絡", required: 1, deadline: 6, allowed: ["AOI", "RIKU", "NONO", "SORA"], color: "#a05f76", kind: "optional", group: "bonus", room: "ダイニング" },
  { id: "BATH_PREP", label: "お風呂の準備", short: "風呂準備", required: 1, deadline: 5, allowed: ["AOI", "RIKU", "NONO", "SORA"], color: "#4c7a91", kind: "optional", group: "bonus", room: "洗面" }
];

const maps = {
  characters: new Map(CHARACTERS.map((item) => [item.id, item])),
  priorities: new Map(PRIORITIES.map((item) => [item.id, item])),
  reasons: new Map(REASONS.map((item) => [item.id, item])),
  info: new Map(INFO_CARDS.map((item) => [item.id, item])),
  methods: new Map(MEAL_METHODS.map((item) => [item.id, item])),
  tasks: new Map(TASKS.map((item) => [item.id, item]))
};
const characterById = (id) => maps.characters.get(id) || null;
const priorityById = (id) => maps.priorities.get(id) || null;
const reasonById = (id) => maps.reasons.get(id) || null;
const infoById = (id) => maps.info.get(id) || null;
const mealMethodById = (id) => maps.methods.get(id) || null;
const taskById = (id) => maps.tasks.get(id) || null;

function formatTurnTime(turn) {
  const safe = Math.max(0, Math.min(TOTAL_TURNS, Number(turn) || 0));
  const total = 18 * 60 + safe * 20;
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

function hashSeed(value) {
  const text = String(value || "KURASHI");
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function drawBonusTasks(seed, count = 3) {
  let current = hashSeed(seed);
  const pool = TASKS.filter((task) => task.group === "bonus").map((task) => task.id);
  const random = () => {
    current = (Math.imul(current, 1664525) + 1013904223) >>> 0;
    return current / 4294967296;
  };
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [pool[index], pool[target]] = [pool[target], pool[index]];
  }
  return pool.slice(0, Math.max(1, Math.min(count, pool.length)));
}

function createGame({ seed = Date.now(), priorities = [], bonusTaskIds = null } = {}) {
  const validPriorities = priorities.filter((id, index, array) => priorityById(id) && array.indexOf(id) === index).slice(0, 2);
  return {
    version: GAME_VERSION, seed: String(seed), turn: 0, priorities: validPriorities,
    bonusTaskIds: bonusTaskIds || drawBonusTasks(seed), mealMethodId: null, eventSeen: false, budget: 10,
    energy: Object.fromEntries(CHARACTERS.map((character) => [character.id, character.energy])),
    progress: Object.fromEntries(TASKS.map((task) => [task.id, 0])), assignments: {}, reasonId: "",
    infoUses: [], actionLog: [], turnReasons: [], turnSummaries: [],
    workload: Object.fromEntries(CHARACTERS.map((character) => [character.id, 0])),
    completionTurns: {}, alternativeId: "", finished: false
  };
}

function taskRequired(game, taskId) {
  if (taskId === "MEAL") return mealMethodById(game.mealMethodId)?.required || 3;
  return taskById(taskId)?.required || 0;
}
function isCharacterAvailable(game, characterId) {
  return !(game.turn === EVENT_TURN && characterId === EVENT_CONSTRAINT.characterId);
}
function isTaskInCase(game, taskId) {
  const task = taskById(taskId);
  if (!task) return false;
  return task.group === "bonus" ? game.bonusTaskIds.includes(taskId) : true;
}
function isTaskVisible(game, taskId) {
  const task = taskById(taskId);
  if (!task || !isTaskInCase(game, taskId)) return false;
  if (task.eventOnly && game.turn < EVENT_TURN) return false;
  if (task.unlock === "MEAL_2" && game.progress.MEAL < Math.min(2, taskRequired(game, "MEAL"))) return false;
  if (task.unlock === "MEAL_DONE" && game.progress.MEAL < taskRequired(game, "MEAL")) return false;
  if (task.repeatable) return !game.finished;
  return game.progress[taskId] < taskRequired(game, taskId);
}
function visibleTasks(game, group = "required") {
  return TASKS.filter((task) => task.group === group && isTaskVisible(game, task.id));
}

function canAssign(game, characterId, taskId) {
  const character = characterById(characterId);
  const task = taskById(taskId);
  if (!character || !task) return { ok: false, reason: "人物または仕事が見つかりません。" };
  if (!isCharacterAvailable(game, characterId)) return { ok: false, reason: EVENT_CONSTRAINT.reason };
  if (!isTaskVisible(game, taskId)) return { ok: false, reason: "この仕事は、まだ始められないか、すでに完了しています。" };
  if (!task.allowed.includes(characterId)) return { ok: false, reason: character.name + "は「" + task.label + "」を担当できません。" };
  if (game.energy[characterId] <= 0 && task.kind !== "rest") return { ok: false, reason: character.name + "は体力がありません。休息が必要です。" };
  const assignedIds = Object.entries(game.assignments || {})
    .filter(([assignedCharacterId, assignedTaskId]) => assignedCharacterId !== characterId && assignedTaskId === taskId)
    .map(([assignedCharacterId]) => assignedCharacterId);
  if (assignedIds.length && !task.repeatable) {
    const remaining = Math.max(0, taskRequired(game, taskId) - (game.progress[taskId] || 0));
    const reservedPower = assignedIds.reduce((sum, assignedCharacterId) => sum + workPower(assignedCharacterId, taskId), 0)
      + (assignedIds.length >= 2 && task.kind === "shared" ? 1 : 0);
    if (reservedPower >= remaining) return { ok: false, reason: "この仕事は、今いる人物で必要な分まで進められます。別の仕事に分けましょう。" };
  }
  return { ok: true, reason: "" };
}
function assignCharacter(game, characterId, taskId) {
  const check = canAssign(game, characterId, taskId);
  if (!check.ok) throw new Error(check.reason);
  return { ...game, assignments: { ...game.assignments, [characterId]: taskId } };
}
function unassignCharacter(game, characterId) {
  const assignments = { ...game.assignments };
  delete assignments[characterId];
  return { ...game, assignments };
}
function setMealMethod(game, methodId) {
  if (!mealMethodById(methodId)) throw new Error("食事方法を選び直してください。");
  if (game.progress.MEAL > 0) throw new Error("調理を始めた後は食事方法を変更できません。");
  return { ...game, mealMethodId: methodId };
}
function setTurnReason(game, reasonId) {
  if (!reasonById(reasonId)) throw new Error("このターンの作戦理由を選んでください。");
  return { ...game, reasonId };
}
function recordInfoUse(game, infoId) {
  if (!infoById(infoId)) throw new Error("情報カードが見つかりません。");
  const exists = game.infoUses.some((entry) => entry.turn === game.turn + 1 && entry.infoId === infoId);
  if (exists) return game;
  return { ...game, infoUses: [...game.infoUses, { turn: game.turn + 1, time: formatTurnTime(game.turn), infoId }] };
}
function setAlternative(game, alternativeId) {
  return { ...game, alternativeId: String(alternativeId || "") };
}

function workPower(characterId, taskId) {
  if (characterId === "RIKU" && ["RIKU_PREP", "FIELD_GEAR"].includes(taskId)) return 2;
  if (characterId === "NONO" && ["TABLE", "NONO_PREP"].includes(taskId)) return 2;
  if (characterId === "SORA" && ["CLEANUP", "LAUNDRY"].includes(taskId)) return 2;
  if (characterId === "AOI" && taskId === "MEAL") return 2;
  return 1;
}
function requiredTaskIds() {
  return ["MEAL", "TABLE", "RIKU_PREP", "NONO_PREP", "CLEANUP", "FIELD_GEAR"];
}

function resolveTurn(game) {
  const entries = Object.entries(game.assignments || {});
  if (!entries.length) throw new Error("人物を1人以上、仕事へ動かしてください。");
  if (!reasonById(game.reasonId)) throw new Error("このターンの作戦理由を1つ選んでください。");
  if (entries.some((entry) => entry[1] === "MEAL") && !mealMethodById(game.mealMethodId)) throw new Error("先に食事方法を選んでください。");
  const next = structuredClone(game);
  const grouped = new Map();
  const lines = [];
  const currentInfo = game.infoUses.filter((entry) => entry.turn === game.turn + 1).map((entry) => entry.infoId);
  for (const [characterId, taskId] of entries) {
    const check = canAssign(game, characterId, taskId);
    if (!check.ok) throw new Error(check.reason);
    if (!grouped.has(taskId)) grouped.set(taskId, []);
    grouped.get(taskId).push(characterId);
  }
  for (const [taskId, characterIds] of grouped) {
    const task = taskById(taskId);
    let gain = 0;
    for (const characterId of characterIds) {
      const character = characterById(characterId);
      next.workload[characterId] += 1;
      if (task.kind === "rest") {
        next.energy[characterId] = Math.min(5, next.energy[characterId] + 2);
        gain += 1;
        lines.push(character.name + "が休息して体力を回復");
      } else {
        next.energy[characterId] = Math.max(0, next.energy[characterId] - 1);
        gain += workPower(characterId, taskId);
      }
      next.actionLog.push({ turn: game.turn + 1, time: formatTurnTime(game.turn), characterId, taskId, reasonId: game.reasonId, infoIds: currentInfo, energyAfter: next.energy[characterId] });
    }
    if (characterIds.length >= 2 && task.kind === "shared") {
      gain += 1;
      lines.push(characterIds.map((id) => characterById(id).name).join("と") + "の協力コンボ！「" + task.label + "」が一気に進んだ");
    }
    const required = taskRequired(game, taskId);
    const before = next.progress[taskId];
    next.progress[taskId] = task.repeatable ? before + gain : Math.min(required, before + gain);
    if (taskId === "MEAL" && before === 0) {
      const method = mealMethodById(game.mealMethodId);
      next.budget = Math.max(0, next.budget - method.cost);
      lines.push("食事方法「" + method.label + "」で予算を" + method.cost + "pt使用");
    }
    if (!task.repeatable && next.progress[taskId] >= required && before < required) {
      next.completionTurns[taskId] = game.turn + 1;
      lines.push("「" + task.label + "」が完了");
    } else if (task.kind !== "rest" && !lines.some((line) => line.includes(task.label))) {
      lines.push("「" + task.label + "」が" + Math.min(next.progress[taskId], required) + "/" + required + "まで進んだ");
    }
  }
  next.turnReasons.push({ turn: game.turn + 1, time: formatTurnTime(game.turn), reasonId: game.reasonId });
  next.turn += 1;
  next.assignments = {};
  next.reasonId = "";
  next.finished = next.turn >= TOTAL_TURNS;
  const lateTasks = requiredTaskIds().map(taskById).filter((task) => next.turn >= task.deadline && next.progress[task.id] < taskRequired(next, task.id)).map((task) => task.label);
  if (lateTasks.length) lines.push("締切を過ぎた仕事：" + lateTasks.join("、"));
  const headline = lines.find((line) => /協力コンボ|完了|休息/.test(line)) || lines[0] || "20分が進みました。";
  const summary = { turn: next.turn, time: formatTurnTime(next.turn), lines, headline, lateTasks };
  next.turnSummaries.push(summary);
  return { game: next, summary };
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
function evaluateGame(game) {
  const requiredIds = requiredTaskIds();
  const completed = requiredIds.filter((id) => game.progress[id] >= taskRequired(game, id));
  const onTime = requiredIds.filter((id) => Number(game.completionTurns[id]) <= taskById(id).deadline);
  const loads = Object.values(game.workload);
  const loadRange = Math.max(...loads) - Math.min(...loads);
  const restedPeople = ["AOI_REST", "RIKU_REST", "NONO_REST", "SORA_REST"].filter((id) => game.progress[id] >= 1).length;
  const optionalCompleted = game.bonusTaskIds.filter((id) => game.progress[id] >= taskRequired(game, id));
  const axes = {
    TIME: clamp((onTime.length / requiredIds.length) * 100),
    BUDGET: clamp((game.budget / 10) * 100),
    REST: clamp((restedPeople / 4) * 100),
    BALANCE: clamp(100 - loadRange * 25)
  };
  const topAxis = Object.entries(axes).sort((a, b) => (b[1] + (game.priorities.includes(b[0]) ? 25 : 0)) - (a[1] + (game.priorities.includes(a[0]) ? 25 : 0)))[0][0];
  const highAxes = Object.values(axes).filter((value) => value >= 75).length;
  const names = { TIME: "締切キープ型", BUDGET: "節約工夫型", REST: "ゆとり確保型", BALANCE: "チーム分担型" };
  return {
    completed: completed.length, required: requiredIds.length, allRequired: completed.length === requiredIds.length,
    onTime: onTime.length, budgetLeft: game.budget, restedPeople, loadRange, optionalCompleted, axes,
    strategyType: highAxes >= 3 ? "バランス調整型" : names[topAxis],
    priorityResults: game.priorities.map((id) => ({ id, label: priorityById(id)?.label || id, value: axes[id] ?? 0 }))
  };
}
function getReasonCounts(game) {
  return Object.fromEntries(REASONS.map((reason) => [reason.id, game.turnReasons.filter((entry) => entry.reasonId === reason.id).length]));
}
function getAlternativeOptions(game) {
  const result = evaluateGame(game);
  const busiest = Object.entries(game.workload).sort((a, b) => b[1] - a[1])[0]?.[0];
  const current = mealMethodById(game.mealMethodId);
  const alternate = MEAL_METHODS.find((method) => method.id !== current?.id && (result.budgetLeft <= 3 ? method.id === "COOK" : method.id === "PICKUP")) || MEAL_METHODS.find((method) => method.id !== current?.id);
  const weakest = Object.entries(result.axes).sort((a, b) => a[1] - b[1])[0][0];
  return [
    { id: "ALT_METHOD", title: "食事を「" + alternate.label + "」で試す", detail: "今の方法と、時間・予算の結果を比べる" },
    { id: "ALT_LOAD", title: (characterById(busiest)?.name || "担当者") + "の仕事を1つ分ける", detail: "同じ必須仕事を守りながら負担差を比べる" },
    { id: "ALT_AXIS", title: "次は「" + (priorityById(weakest)?.label || "別の条件") + "」を優先する", detail: "今回低かった軸から別の成立案をつくる" }
  ];
}
function buildLearningEvidence(game) {
  const result = evaluateGame(game);
  const resourceKinds = new Set(game.turnReasons.map((entry) => reasonById(entry.reasonId)?.axis).filter(Boolean));
  const afterEvent = game.actionLog.filter((entry) => entry.turn >= EVENT_TURN + 1);
  return [
    { id: "A", title: "条件と優先", status: game.priorities.length === 2 && game.turnReasons.length === TOTAL_TURNS ? "記録あり" : "要確認", evidence: game.priorities.map((id) => priorityById(id)?.label).join("・") + "／理由" + game.turnReasons.length + "ターン" },
    { id: "B", title: "情報の活用", status: game.infoUses.length ? "記録あり" : "要確認", evidence: game.infoUses.length ? new Set(game.infoUses.map((entry) => entry.infoId)).size + "種類を作戦に使用" : "使用記録なし" },
    { id: "C", title: "資源の調整", status: resourceKinds.size >= 2 ? "記録あり" : "要確認", evidence: resourceKinds.size + "種類の観点／予算残り" + result.budgetLeft + "pt" },
    { id: "D", title: "変化への対応", status: afterEvent.length && game.progress.FIELD_GEAR >= 2 ? "記録あり" : "要確認", evidence: "事件後" + afterEvent.length + "行動／校外学習準備" + (game.progress.FIELD_GEAR >= 2 ? "完了" : "未完了") },
    { id: "E", title: "比較と改善", status: game.alternativeId ? "記録あり" : "要確認", evidence: game.alternativeId ? "別案を選択" : "別案は未選択" }
  ];
}

const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];
const ui = (name) => qs('[data-ui="' + name + '"]');
const params = new URLSearchParams(location.search);
const fastMode = params.get("test") === "1";
const initialSeed = params.get("seed") || String(Date.now());

let selectedPriorities = [];
let game = createGame({ seed: initialSeed });
let selectedCharacterId = "";
let activeTaskGroup = "required";
let pendingMealCharacterId = "";
let feedbackTimer = 0;
let toastTimer = 0;

const roomPositions = {
  MEAL: [18, 23], TABLE: [47, 34], RIKU_PREP: [76, 21], NONO_PREP: [84, 45],
  CLEANUP: [24, 45], FIELD_GEAR: [75, 68], LAUNDRY: [9, 67], RECYCLING: [69, 74],
  PET_CARE: [45, 72], SHOP_NOTE: [55, 20], FAMILY_TALK: [50, 58], BATH_PREP: [90, 66],
  AOI_REST: [28, 72], RIKU_REST: [34, 70], NONO_REST: [40, 76], SORA_REST: [46, 72]
};
const axisMeta = {
  TIME: { label: "締切", color: "#d85f4b" },
  BUDGET: { label: "予算", color: "#4b7a69" },
  REST: { label: "休息", color: "#6d6ab7" },
  BALANCE: { label: "分担", color: "#c48927" }
};

class SoundEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.loop = 0;
    this.step = 0;
  }
  start() {
    if (this.context) {
      this.context.resume?.();
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : 0.52;
    this.master.connect(this.context.destination);
    this.play("start");
    const notes = [261.63, 329.63, 392, 329.63, 293.66, 392, 440, 392];
    const pulse = () => {
      if (!this.context || this.context.state === "suspended") return;
      this.tone(notes[this.step % notes.length], 0.18, "sine", 0.018);
      if (this.step % 4 === 0) this.tone(notes[this.step % notes.length] / 2, 0.32, "triangle", 0.012);
      this.step += 1;
    };
    pulse();
    this.loop = window.setInterval(pulse, 720);
  }
  tone(frequency, duration, type = "sine", volume = 0.08, delay = 0) {
    if (!this.context || !this.master || this.muted) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
  }
  play(type) {
    if (!this.context || this.muted) return;
    const patterns = {
      select: [[523, .08, "sine", .06]],
      place: [[392, .09, "triangle", .06], [659, .1, "sine", .05, .07]],
      reason: [[440, .07, "triangle", .05], [554, .1, "triangle", .05, .05]],
      advance: [[330, .08, "triangle", .06], [440, .09, "triangle", .06, .08], [660, .14, "sine", .055, .16]],
      combo: [[523, .08, "square", .035], [659, .09, "square", .035, .07], [784, .18, "triangle", .055, .14]],
      event: [[220, .15, "sawtooth", .03], [196, .22, "sawtooth", .03, .14]],
      result: [[392, .1, "triangle", .05], [523, .12, "triangle", .05, .1], [659, .25, "sine", .055, .22]],
      start: [[330, .1, "triangle", .05], [494, .14, "triangle", .045, .1]]
    };
    (patterns[type] || patterns.select).forEach((item) => this.tone(...item));
  }
  toggle() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.52, this.context.currentTime, 0.03);
    return this.muted;
  }
}
const sound = new SoundEngine();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function showScreen(name) {
  qsa("[data-screen]").forEach((screen) => { screen.hidden = screen.dataset.screen !== name; });
  document.body.dataset.activeScreen = name;
  window.scrollTo({ top: 0, behavior: fastMode ? "auto" : "smooth" });
}
function showDialog(name) {
  const dialog = ui(name);
  if (!dialog || dialog.open) return;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}
function closeDialog(name) {
  const dialog = ui(name);
  if (!dialog || !dialog.open) return;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}
function toast(message) {
  const node = ui("toast");
  node.textContent = message;
  node.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => node.classList.remove("is-visible"), fastMode ? 80 : 2200);
}

function showOnboardingStep(step, { focus = true } = {}) {
  const priorityMode = step === "priority";
  ui("intro-step").hidden = priorityMode;
  ui("priority-step").hidden = !priorityMode;
  document.body.dataset.onboardingStep = priorityMode ? "priority" : "intro";
  if (focus) {
    const heading = qs("h1", priorityMode ? ui("priority-step") : ui("intro-step"));
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }
}

function renderPriorities() {
  const grid = ui("priority-grid");
  grid.replaceChildren();
  PRIORITIES.forEach((priority) => {
    const button = element("button", "priority-card");
    button.type = "button";
    button.dataset.priorityId = priority.id;
    button.setAttribute("aria-pressed", String(selectedPriorities.includes(priority.id)));
    button.style.setProperty("--priority-color", priority.color);
    button.append(element("strong", "", priority.label), element("small", "", priority.description));
    grid.append(button);
  });
  const remaining = 2 - selectedPriorities.length;
  ui("priority-status").textContent = remaining > 0
    ? "あと" + remaining + "つ選んでください"
    : selectedPriorities.map((id) => priorityById(id).short).join(" × ") + "を大切にする作戦";
  qs('[data-action="start"]').disabled = selectedPriorities.length !== 2;
  renderHeaderPriorities();
}
function renderHeaderPriorities() {
  const host = ui("header-priorities");
  host.replaceChildren();
  selectedPriorities.forEach((id) => {
    const priority = priorityById(id);
    const chip = element("span", "header-chip", priority.short);
    chip.style.setProperty("--chip-color", priority.color);
    host.append(chip);
  });
}
function renderTime() {
  ui("clock").textContent = formatTurnTime(game.turn);
  ui("turn-label").textContent = "TURN " + Math.min(game.turn + 1, TOTAL_TURNS) + " / " + TOTAL_TURNS;
  ui("advance-time").textContent = formatTurnTime(game.turn) + " → " + formatTurnTime(Math.min(game.turn + 1, TOTAL_TURNS));
  const rail = ui("time-rail");
  rail.replaceChildren();
  for (let turn = 0; turn <= TOTAL_TURNS; turn += 1) {
    const point = element("span", "time-point");
    if (turn < game.turn) point.classList.add("is-past");
    if (turn === game.turn) point.classList.add("is-current");
    point.append(element("i"), element("small", "", formatTurnTime(turn)));
    rail.append(point);
  }
}
function renderResources() {
  ui("budget").textContent = game.budget;
  ui("meal-method").textContent = mealMethodById(game.mealMethodId)?.label || "未決定";
  const bonusDone = game.bonusTaskIds.filter((id) => game.progress[id] >= taskRequired(game, id)).length;
  ui("bonus-count").textContent = bonusDone + " / " + game.bonusTaskIds.length;
  ui("info-used-count").textContent = new Set(game.infoUses.map((entry) => entry.infoId)).size;
}
function progressDots(task) {
  const wrap = element("span", "progress-dots");
  const required = taskRequired(game, task.id);
  const progress = Math.min(game.progress[task.id] || 0, required);
  for (let index = 0; index < required; index += 1) {
    const dot = element("i");
    if (index < progress) dot.classList.add("is-filled");
    wrap.append(dot);
  }
  return wrap;
}
function expectedPower(characterId, taskId) {
  if (characterId === "RIKU" && ["RIKU_PREP", "FIELD_GEAR"].includes(taskId)) return 2;
  if (characterId === "NONO" && ["TABLE", "NONO_PREP"].includes(taskId)) return 2;
  if (characterId === "SORA" && ["CLEANUP", "LAUNDRY"].includes(taskId)) return 2;
  if (characterId === "AOI" && taskId === "MEAL") return 2;
  return 1;
}
function renderTasks() {
  qsa("[data-task-tab]").forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.taskTab === activeTaskGroup)));
  const list = ui("task-list");
  list.replaceChildren();
  const tasks = visibleTasks(game, activeTaskGroup);
  if (!tasks.length) {
    list.append(element("p", "empty-state", activeTaskGroup === "required" ? "今できる必須仕事はありません" : "この種類の仕事は完了しました"));
    return;
  }
  tasks.forEach((task) => {
    const button = element("button", "task-card");
    button.type = "button";
    button.dataset.taskId = task.id;
    button.style.setProperty("--task-color", task.color);
    const assigned = Object.entries(game.assignments).filter((entry) => entry[1] === task.id).map((entry) => characterById(entry[0]).name);
    if (assigned.length) button.classList.add("is-assigned");
    if (selectedCharacterId) {
      const check = canAssign(game, selectedCharacterId, task.id);
      button.classList.add(check.ok ? "is-eligible" : "is-ineligible");
      button.title = check.reason || "";
    }
    const copy = element("span");
    copy.append(element("strong", "", task.label));
    const details = ["締切 " + formatTurnTime(task.deadline), task.room];
    if (selectedCharacterId && canAssign(game, selectedCharacterId, task.id).ok && expectedPower(selectedCharacterId, task.id) >= 2) details.push("得意で2マス");
    if (assigned.length) details.push(assigned.join("・") + "を配置");
    copy.append(element("small", "", details.join("｜")));
    const progress = element("span", "task-card__progress");
    progress.append(progressDots(task), element("b", "", Math.min(game.progress[task.id] || 0, taskRequired(game, task.id)) + "/" + taskRequired(game, task.id)));
    button.append(copy, progress);
    list.append(button);
  });
}
function renderCrew() {
  const grid = ui("crew-grid");
  grid.replaceChildren();
  CHARACTERS.forEach((character) => {
    const button = element("button", "crew-card");
    button.type = "button";
    button.dataset.characterId = character.id;
    button.style.setProperty("--crew-color", character.color);
    const assignmentId = game.assignments[character.id];
    if (selectedCharacterId === character.id) button.classList.add("is-selected");
    if (assignmentId) button.classList.add("is-assigned");
    const available = isCharacterAvailable(game, character.id);
    if (!available) button.classList.add("is-unavailable");
    const image = document.createElement("img");
    image.src = character.portrait;
    image.alt = "";
    const copy = element("span", "crew-card__copy");
    copy.append(element("strong", "", character.name));
    copy.append(element("small", "", assignmentId ? "→ " + taskById(assignmentId).short : available ? character.role : "急な仕事対応中"));
    const energy = element("span", "energy");
    for (let value = 0; value < 5; value += 1) {
      const pip = element("i");
      if (value < game.energy[character.id]) pip.classList.add("is-on");
      energy.append(pip);
    }
    copy.append(energy);
    button.append(image, copy);
    grid.append(button);
  });
}
function renderAssignments() {
  const stage = ui("assignment-stage");
  stage.replaceChildren();
  const offsets = new Map();
  Object.entries(game.assignments).forEach(([characterId, taskId]) => {
    const character = characterById(characterId);
    const position = roomPositions[taskId] || [50, 50];
    const sameIndex = offsets.get(taskId) || 0;
    offsets.set(taskId, sameIndex + 1);
    const token = element("span", "assignment-token");
    token.style.left = "calc(" + position[0] + "% + " + sameIndex * 36 + "px)";
    token.style.top = "calc(" + position[1] + "% + " + (sameIndex % 2) * 13 + "px)";
    token.style.setProperty("--token-color", character.color);
    const image = document.createElement("img");
    image.src = character.portrait;
    image.alt = "";
    token.append(image, element("b", "", character.name + " → " + taskById(taskId).short));
    stage.append(token);
  });
}
function renderReasons() {
  const host = ui("reason-chips");
  host.replaceChildren();
  REASONS.forEach((reason) => {
    const button = element("button", "reason-chip", reason.label);
    button.type = "button";
    button.dataset.reasonId = reason.id;
    button.style.setProperty("--reason-color", reason.color);
    button.setAttribute("aria-pressed", String(game.reasonId === reason.id));
    button.disabled = !Object.keys(game.assignments).length;
    host.append(button);
  });
}
function renderInstruction() {
  const assignments = Object.keys(game.assignments).length;
  let step = "1";
  let title = "人物を選び、仕事を選ぼう";
  let detail = "迷ったら作戦ヒントで比べられます";
  if (selectedCharacterId) {
    step = "2";
    title = characterById(selectedCharacterId).name + "の仕事を選ぼう";
    detail = "黄色く光る仕事へ配置できます";
  } else if (assignments && !game.reasonId) {
    step = "3";
    title = "今回の作戦理由を残そう";
    detail = "判断した瞬間の考えが結果に残ります";
  } else if (assignments && game.reasonId) {
    step = "✓";
    title = "作戦セット完了！";
    detail = "20分すすめると、配置の結果が動きます";
  }
  ui("mission-step").textContent = step;
  ui("instruction").textContent = title;
  ui("instruction-detail").textContent = detail;
  const advance = qs('[data-action="advance"]');
  const ready = assignments > 0 && Boolean(game.reasonId);
  advance.disabled = !ready;
  advance.classList.toggle("is-ready", ready);
  ui("advance-help").textContent = ready ? reasonById(game.reasonId).label + "を理由に進める" : "人物・仕事・理由を選ぶと進めます";
}
function renderGame() {
  renderHeaderPriorities();
  renderTime();
  renderResources();
  renderTasks();
  renderCrew();
  renderAssignments();
  renderReasons();
  renderInstruction();
}
function renderMealMethods() {
  const host = ui("method-grid");
  host.replaceChildren();
  MEAL_METHODS.forEach((method) => {
    const button = element("button", "method-card");
    button.type = "button";
    button.dataset.methodId = method.id;
    button.style.setProperty("--method-color", method.color);
    button.append(
      element("span", "", method.tag),
      element("strong", "", method.label),
      element("small", "", method.description),
      element("b", "", "仕事 " + method.required + "マス　／　予算 " + method.cost + "pt")
    );
    host.append(button);
  });
}
function infoDetails(infoId) {
  if (infoId === "PEOPLE") return CHARACTERS.map((character) => {
    const status = isCharacterAvailable(game, character.id) ? "今動ける" : "今は動けない";
    const assigned = game.assignments[character.id] ? "・担当中「" + taskById(game.assignments[character.id]).short + "」" : "";
    return character.name + "：体力" + game.energy[character.id] + "/5・" + status + assigned;
  });
  if (infoId === "MEAL") return MEAL_METHODS.map((method) => method.label + "：仕事" + method.required + "マス・予算" + method.cost + "pt");
  if (infoId === "SAFE") return visibleTasks(game, "required").slice(0, 5).map((task) => {
    const names = task.allowed.map((id) => characterById(id).name).join("・");
    const rest = Math.max(0, taskRequired(game, task.id) - (game.progress[task.id] || 0));
    return task.short + "：残り" + rest + "マス・担当可 " + names;
  });
  if (infoId === "SPLIT") return CHARACTERS.map((character) => character.name + "：これまで" + game.workload[character.id] + "回" + (game.assignments[character.id] ? "・今「" + taskById(game.assignments[character.id]).short + "」" : "・今は未配置"));
  if (infoId === "REST") return CHARACTERS.map((character) => character.name + "：体力" + game.energy[character.id] + "/5" + (game.progress[character.id + "_REST"] ? "・休息済み" : "・休息はまだ"));
  if (infoId === "CHANGE") {
    if (!game.eventSeen) return ["18:40ごろ、予定外の条件が加わります。", "変わった条件と、影響する仕事を確認して作戦を直します。"]; 
    return ["アオイ：この20分は急な仕事対応で動けない", "追加：校外学習の水筒・雨具 残り" + Math.max(0, taskRequired(game, "FIELD_GEAR") - game.progress.FIELD_GEAR) + "マス", "締切：19:40"];
  }
  return [];
}
function renderInfoCards() {
  const host = ui("info-grid");
  host.replaceChildren();
  INFO_CARDS.forEach((info) => {
    const card = element("article", "info-card");
    card.append(element("strong", "", info.title), element("span", "", info.body));
    const list = element("ul", "info-details");
    infoDetails(info.id).forEach((detail) => list.append(element("li", "", detail)));
    card.append(element("small", "", "比べるもの：" + info.supports), list);
    const button = element("button", "", "このヒントを判断に使う");
    button.type = "button";
    button.dataset.infoId = info.id;
    const used = game.infoUses.some((entry) => entry.turn === game.turn + 1 && entry.infoId === info.id);
    if (used) {
      button.classList.add("is-used");
      button.textContent = "✓ 今回の判断に使用中";
    }
    card.append(button);
    host.append(card);
  });
}
function animatePlacement(characterId, taskId) {
  if (fastMode) return;
  const source = qs('[data-character-id="' + characterId + '"] img');
  const target = qs('[data-task-id="' + taskId + '"]');
  if (!source || !target || !source.animate) return;
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const image = source.cloneNode();
  image.className = "flight-token";
  Object.assign(image.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
  document.body.append(image);
  const animation = image.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: "translate(" + (to.left + to.width / 2 - from.left - from.width / 2) + "px," + (to.top + to.height / 2 - from.top - from.height / 2) + "px) scale(.55)", opacity: .9 }
  ], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
  animation.onfinish = () => image.remove();
}
function nextUnassignedCharacter(afterCharacterId) {
  const startIndex = Math.max(0, CHARACTERS.findIndex((character) => character.id === afterCharacterId));
  for (let offset = 1; offset <= CHARACTERS.length; offset += 1) {
    const character = CHARACTERS[(startIndex + offset) % CHARACTERS.length];
    if (!game.assignments[character.id] && isCharacterAvailable(game, character.id)) return character.id;
  }
  return "";
}
function assignSelectedToTask(taskId) {
  if (!selectedCharacterId) {
    toast("先に動かす人物を選びます");
    return;
  }
  const check = canAssign(game, selectedCharacterId, taskId);
  if (!check.ok) {
    sound.play("event");
    toast(check.reason);
    return;
  }
  if (taskId === "MEAL" && !game.mealMethodId) {
    pendingMealCharacterId = selectedCharacterId;
    renderMealMethods();
    showDialog("meal-dialog");
    return;
  }
  const characterId = selectedCharacterId;
  game = assignCharacter(game, characterId, taskId);
  selectedCharacterId = nextUnassignedCharacter(characterId);
  sound.play("place");
  renderGame();
  animatePlacement(characterId, taskId);
  if (selectedCharacterId) toast("次は" + characterById(selectedCharacterId).name + "の仕事を選びます");
}
function selectCharacter(characterId) {
  const character = characterById(characterId);
  if (!isCharacterAvailable(game, characterId)) {
    sound.play("event");
    toast(EVENT_CONSTRAINT.reason);
    return;
  }
  if (game.assignments[characterId]) {
    game = unassignCharacter(game, characterId);
    selectedCharacterId = "";
    sound.play("select");
    toast(character.name + "の配置を外しました");
  } else {
    selectedCharacterId = selectedCharacterId === characterId ? "" : characterId;
    sound.play("select");
  }
  renderGame();
}
function showTurnFeedback(summary) {
  const panel = ui("turn-feedback");
  ui("feedback-headline").textContent = summary.headline;
  ui("feedback-detail").textContent = summary.lines.slice(1, 3).join(" ／ ") || "作戦が進みました";
  panel.hidden = false;
  panel.classList.remove("is-showing");
  requestAnimationFrame(() => panel.classList.add("is-showing"));
  window.clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(() => {
    panel.classList.remove("is-showing");
    panel.hidden = true;
  }, fastMode ? 50 : 1700);
}
function advanceTurn() {
  try {
    const result = resolveTurn(game);
    game = result.game;
    selectedCharacterId = "";
    sound.play(result.summary.lines.some((line) => line.includes("協力コンボ")) ? "combo" : "advance");
    renderGame();
    showTurnFeedback(result.summary);
    if (game.turn === EVENT_TURN && !game.eventSeen) {
      game = { ...game, eventSeen: true };
      window.setTimeout(() => {
        sound.play("event");
        showDialog("event-dialog");
      }, fastMode ? 0 : 650);
    }
    if (game.finished) {
      window.setTimeout(() => {
        renderResult();
        showScreen("RESULT");
        sound.play("result");
      }, fastMode ? 0 : 1000);
    }
  } catch (error) {
    toast(error.message || "作戦を確認してください");
  }
}

function renderRadar(axes, host = ui("radar-chart")) {
  host.replaceChildren();
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 320 250");
  const center = { x: 160, y: 125 };
  const directions = { TIME: [0, -1], BUDGET: [1, 0], REST: [0, 1], BALANCE: [-1, 0] };
  [30, 55, 80, 105].forEach((radius) => {
    const polygon = document.createElementNS(svg.namespaceURI, "polygon");
    polygon.setAttribute("class", "radar-grid");
    polygon.setAttribute("points", Object.values(directions).map((direction) => (center.x + direction[0] * radius) + "," + (center.y + direction[1] * radius)).join(" "));
    svg.append(polygon);
  });
  Object.values(directions).forEach((direction) => {
    const line = document.createElementNS(svg.namespaceURI, "line");
    line.setAttribute("x1", center.x);
    line.setAttribute("y1", center.y);
    line.setAttribute("x2", center.x + direction[0] * 105);
    line.setAttribute("y2", center.y + direction[1] * 105);
    line.setAttribute("stroke", "#c9d5cd");
    svg.append(line);
  });
  const shape = document.createElementNS(svg.namespaceURI, "polygon");
  shape.setAttribute("class", "radar-shape");
  shape.setAttribute("points", Object.entries(directions).map(([id, direction]) => {
    const radius = 105 * axes[id] / 100;
    return (center.x + direction[0] * radius) + "," + (center.y + direction[1] * radius);
  }).join(" "));
  svg.append(shape);
  const labels = { TIME: [160, 10], BUDGET: [292, 128], REST: [160, 246], BALANCE: [28, 128] };
  Object.entries(labels).forEach(([id, position]) => {
    const textNode = document.createElementNS(svg.namespaceURI, "text");
    textNode.setAttribute("class", "radar-label");
    textNode.setAttribute("x", position[0]);
    textNode.setAttribute("y", position[1]);
    textNode.setAttribute("text-anchor", "middle");
    textNode.textContent = axisMeta[id].label + " " + axes[id];
    svg.append(textNode);
  });
  host.append(svg);
}
function renderAxisLegend(axes) {
  const host = ui("axis-legend");
  host.replaceChildren();
  Object.entries(axisMeta).forEach(([id, meta]) => {
    const row = element("div", "axis-row");
    row.style.setProperty("--axis-color", meta.color);
    row.style.setProperty("--axis-value", axes[id] + "%");
    row.append(element("i"), element("em", "", meta.label));
    const bar = element("span");
    bar.append(element("b"));
    row.append(bar, element("strong", "", String(axes[id])));
    host.append(row);
  });
}
function topReasons(counts) {
  return Object.entries(counts).filter((entry) => entry[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2);
}
function renderThinkingFlow(result, counts) {
  const host = ui("thinking-flow");
  host.replaceChildren();
  const infoNames = [...new Set(game.infoUses.map((entry) => infoById(entry.infoId)?.title).filter(Boolean))];
  const reasonNames = topReasons(counts).map((entry) => reasonById(entry[0]).label + " " + entry[1] + "回");
  const afterEvent = game.actionLog.filter((entry) => entry.turn >= EVENT_TURN + 1);
  const eventTasks = [...new Set(afterEvent.map((entry) => taskById(entry.taskId)?.short).filter(Boolean))];
  const steps = [
    ["1 PRIORITY", "大切にしたこと", game.priorities.map((id) => priorityById(id).label).join("・")],
    ["2 INFORMATION", "確かめた情報", infoNames.length ? infoNames.slice(0, 3).join("／") : "作戦ヒントの使用記録なし"],
    ["3 REASON", "判断の中心", reasonNames.length ? reasonNames.join("／") : "理由の記録なし"],
    ["4 CHANGE", "予定変更後", eventTasks.length ? eventTasks.slice(0, 4).join("・") + "に対応" : "対応行動を要確認"],
    ["5 RESULT", result.strategyType, "締切" + result.axes.TIME + "・予算" + result.axes.BUDGET + "・休息" + result.axes.REST + "・分担" + result.axes.BALANCE]
  ];
  steps.forEach((data) => {
    const card = element("article", "flow-step");
    card.append(element("span", "", data[0]), element("strong", "", data[1]), element("small", "", data[2]));
    host.append(card);
  });
}
function renderTimeline() {
  const host = ui("action-timeline");
  host.replaceChildren();
  host.append(element("div", "timeline-head", "人物"));
  for (let turn = 0; turn < TOTAL_TURNS; turn += 1) host.append(element("div", "timeline-head", formatTurnTime(turn)));
  CHARACTERS.forEach((character) => {
    const person = element("div", "timeline-person");
    const image = document.createElement("img");
    image.src = character.portrait;
    image.alt = "";
    person.append(image, element("span", "", character.name));
    host.append(person);
    for (let turn = 1; turn <= TOTAL_TURNS; turn += 1) {
      const action = game.actionLog.find((entry) => entry.characterId === character.id && entry.turn === turn);
      const cell = element("div", "timeline-cell");
      if (action) {
        cell.classList.add("has-action");
        cell.style.setProperty("--cell-color", taskById(action.taskId).color);
        cell.append(element("strong", "", taskById(action.taskId).short), element("small", "", "理由：" + reasonById(action.reasonId).label));
      } else {
        cell.textContent = "―";
      }
      host.append(cell);
    }
  });
}
function renderReasonChart(counts) {
  const donut = ui("reason-donut");
  const total = Math.max(1, Object.values(counts).reduce((sum, value) => sum + value, 0));
  let cursor = 0;
  const slices = [];
  REASONS.forEach((reason) => {
    const start = cursor;
    cursor += (counts[reason.id] || 0) / total * 360;
    slices.push(reason.color + " " + start + "deg " + cursor + "deg");
  });
  donut.style.background = "conic-gradient(" + slices.join(",") + ")";
  const legend = ui("reason-legend");
  legend.replaceChildren();
  REASONS.forEach((reason) => {
    const row = element("div", "reason-legend-item");
    const label = element("span", "", reason.label);
    label.style.setProperty("--legend-color", reason.color);
    row.append(label, element("b", "", (counts[reason.id] || 0) + "回"));
    legend.append(row);
  });
}
function renderAlternatives() {
  const host = ui("alternative-list");
  host.replaceChildren();
  const options = getAlternativeOptions(game);
  options.forEach((option) => {
    const button = element("button", "alternative-option");
    button.type = "button";
    button.dataset.alternativeId = option.id;
    button.setAttribute("aria-pressed", String(game.alternativeId === option.id));
    button.append(element("strong", "", option.title), element("small", "", option.detail));
    host.append(button);
  });
  const selected = options.find((item) => item.id === game.alternativeId);
  ui("alternative-status").textContent = selected ? "✓ 次に比べる案：" + selected.title : "別案を1つ選ぶと振り返りに進めます";
  qs('[data-action="open-reflection"]').disabled = !game.alternativeId;
}
function renderResult() {
  const result = evaluateGame(game);
  const counts = getReasonCounts(game);
  ui("strategy-type").textContent = result.strategyType;
  ui("completed-count").textContent = result.completed + "/" + result.required;
  renderRadar(result.axes);
  renderAxisLegend(result.axes);
  const priorities = ui("priority-result");
  priorities.replaceChildren();
  result.priorityResults.forEach((item) => {
    const chip = element("span", "result-priority-chip", item.label + " " + item.value);
    chip.style.setProperty("--chip-color", priorityById(item.id).color);
    priorities.append(chip);
  });
  const method = mealMethodById(game.mealMethodId);
  ui("result-meal-method").textContent = method ? method.label + "（仕事" + method.required + "マス・使用" + method.cost + "pt）" : "未選択";
  ui("optional-result").textContent = result.optionalCompleted.length
    ? result.optionalCompleted.map((id) => taskById(id).label).join("、")
    : "追加仕事より、必須仕事や休息を優先した作戦";
  renderThinkingFlow(result, counts);
  renderTimeline();
  renderReasonChart(counts);
  renderAlternatives();
}
function renderReflectionSummary() {
  const result = evaluateGame(game);
  const host = ui("reflection-summary");
  host.replaceChildren();
  [
    ["作戦タイプ", result.strategyType],
    ["必須仕事", result.completed + "/" + result.required],
    ["締切内", result.onTime + "/" + result.required],
    ["予算残", result.budgetLeft + "pt"],
    ["休息できた人", result.restedPeople + "/4人"]
  ].forEach(([label, value]) => {
    const card = element("span", "", label);
    card.append(element("b", "", value));
    host.append(card);
  });
}
function reflectionValues() {
  const data = new FormData(ui("reflection-form"));
  return {
    studentName: String(data.get("studentName") || "").trim(),
    studentCode: String(data.get("studentCode") || "").trim(),
    success: String(data.get("success") || "").trim(),
    decision: String(data.get("decision") || "").trim(),
    improvement: String(data.get("improvement") || "").trim()
  };
}
function validateReflection(values) {
  const prompts = [
    ["success", "1の『うまくいったこと』"],
    ["decision", "2の『迷った判断』"],
    ["improvement", "3の『次に変えること』"]
  ];
  const missing = prompts.find(([key]) => values[key].length < 12);
  if (!missing) {
    ui("reflection-error").textContent = "";
    return true;
  }
  ui("reflection-error").textContent = missing[1] + "を12字以上で書いてください。";
  qs('[name="' + missing[0] + '"]', ui("reflection-form"))?.focus();
  return false;
}
function reportMetric(label, value) {
  const card = element("span", "report-metric", label);
  card.append(element("b", "", value));
  return card;
}
function renderSubmissionSheet(values) {
  const result = evaluateGame(game);
  const counts = getReasonCounts(game);
  const method = mealMethodById(game.mealMethodId);
  const alternative = getAlternativeOptions(game).find((item) => item.id === game.alternativeId);
  const infoNames = [...new Set(game.infoUses.map((entry) => infoById(entry.infoId)?.title).filter(Boolean))];
  const reasonNames = topReasons(counts).map(([id, count]) => reasonById(id).label + "（" + count + "回）");
  const sheet = ui("submission-sheet");
  sheet.replaceChildren();

  const header = element("header", "report-sheet-header");
  const logo = document.createElement("img");
  logo.src = "favicon.svg";
  logo.alt = "";
  const heading = element("div");
  heading.append(element("small", "", "くらしマネジメント"), element("h1", "", "振り返りレポート"));
  header.append(logo, heading, element("p", "", "作成日 " + new Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "numeric", day: "numeric" }).format(new Date())));
  sheet.append(header);

  const identity = element("div", "report-identity");
  identity.append(element("span", "", "名前：" + (values.studentName || "　　　　　　　　　")), element("span", "", "組・番号：" + (values.studentCode || "　　　　　　")));
  sheet.append(identity);

  const overview = element("section", "report-overview");
  const strategy = element("div", "report-strategy");
  strategy.append(element("span", "", "作戦タイプ"), element("h2", "", result.strategyType), element("p", "", "大切にしたこと：" + game.priorities.map((id) => priorityById(id).label).join("・")));
  const metrics = element("div", "report-metrics");
  metrics.append(
    reportMetric("必須", result.completed + "/" + result.required),
    reportMetric("締切内", result.onTime + "/" + result.required),
    reportMetric("予算残", result.budgetLeft + "pt"),
    reportMetric("休息", result.restedPeople + "/4人")
  );
  overview.append(strategy, metrics);
  sheet.append(overview);

  const axes = element("section", "report-axes");
  axes.append(element("h3", "", "作戦結果の4つの特徴"));
  const axisRows = element("div", "report-axis-grid");
  Object.entries(axisMeta).forEach(([id, meta]) => {
    const row = element("div", "report-axis-row");
    row.style.setProperty("--axis-color", meta.color);
    row.style.setProperty("--axis-value", result.axes[id] + "%");
    const bar = element("span");
    bar.append(element("b"));
    row.append(element("em", "", meta.label), bar, element("strong", "", String(result.axes[id])));
    axisRows.append(row);
  });
  axes.append(axisRows);
  sheet.append(axes);

  const decision = element("section", "report-decision");
  decision.append(element("h3", "", "判断に使ったもの"));
  const decisionGrid = element("div", "report-decision-grid");
  [
    ["食事方法", method ? method.label : "未選択"],
    ["多かった理由", reasonNames.join("・") || "記録なし"],
    ["使った作戦ヒント", infoNames.join("・") || "使用なし"],
    ["次に試す案", alternative?.title || "未選択"]
  ].forEach(([label, value]) => {
    const item = element("p");
    item.append(element("b", "", label), document.createTextNode(value));
    decisionGrid.append(item);
  });
  decision.append(decisionGrid);
  sheet.append(decision);

  const turns = element("section", "report-turns");
  turns.append(element("h3", "", "6ターンの行動記録"));
  const turnGrid = element("div", "report-turn-grid");
  for (let turn = 1; turn <= TOTAL_TURNS; turn += 1) {
    const actions = game.actionLog.filter((entry) => entry.turn === turn);
    const card = element("div", "report-turn-card");
    card.append(element("b", "", formatTurnTime(turn - 1)));
    card.append(element("span", "", actions.length ? actions.map((entry) => characterById(entry.characterId).name + "：" + taskById(entry.taskId).short).join(" ／ ") : "行動なし"));
    turnGrid.append(card);
  }
  turns.append(turnGrid);
  sheet.append(turns);

  const reflection = element("section", "report-reflections");
  reflection.append(element("h3", "", "自分の振り返り"));
  [
    ["1 うまくいったこと", values.success],
    ["2 迷った判断と、その理由", values.decision],
    ["3 次に変えることと、結果の予想", values.improvement]
  ].forEach(([label, value]) => {
    const block = element("article", "report-reflection-block");
    block.append(element("b", "", label), element("p", "", value));
    reflection.append(block);
  });
  sheet.append(reflection);

  const assessment = element("section", "report-assessment");
  assessment.append(element("h3", "", "先生の確認欄（説明に表れているか）"));
  [
    "時間・予算・人・体力を関連付けている",
    "結果の数値や自分の行動を根拠にしている",
    "予定変更後の判断を振り返っている",
    "具体的な改善案と結果の予想がある"
  ].forEach((criterion) => {
    const row = element("div", "report-criterion");
    row.append(element("span", "", criterion), element("b", "", "□ 十分　□ おおむね　□ もう一歩"));
    assessment.append(row);
  });
  assessment.append(element("p", "report-comment", "コメント："));
  sheet.append(assessment, element("footer", "report-footer", "※ゲーム結果だけで評定を自動判定するものではありません。本人の説明とあわせて確認します。"));
}
function startGame() {
  if (selectedPriorities.length !== 2) return;
  game = createGame({ seed: fastMode ? initialSeed : initialSeed + "-" + Date.now(), priorities: selectedPriorities });
  selectedCharacterId = "";
  activeTaskGroup = "required";
  sound.start();
  renderGame();
  showScreen("GAME");
  const bonusNames = game.bonusTaskIds.map((id) => taskById(id).short).join("・");
  toast("今回の追加ミッション：" + bonusNames);
}
function restartGame() {
  qsa("dialog[open]").forEach((dialog) => dialog.close?.());
  selectedPriorities = [];
  game = createGame({ seed: Date.now() });
  selectedCharacterId = "";
  activeTaskGroup = "required";
  ui("reflection-form")?.reset();
  qsa("[data-count]").forEach((node) => { node.textContent = "0"; });
  if (ui("reflection-error")) ui("reflection-error").textContent = "";
  if (ui("submission-sheet")) ui("submission-sheet").replaceChildren();
  renderPriorities();
  showScreen("TITLE");
  showOnboardingStep("intro");
}

document.addEventListener("input", (event) => {
  const field = event.target.closest("[data-reflection]");
  if (!field) return;
  const counter = qs('[data-count="' + field.dataset.reflection + '"]');
  if (counter) counter.textContent = String(field.value.length);
  if (field.value.trim().length >= 12) ui("reflection-error").textContent = "";
});

document.addEventListener("click", (event) => {
  const priorityButton = event.target.closest("[data-priority-id]");
  if (priorityButton) {
    const id = priorityButton.dataset.priorityId;
    if (selectedPriorities.includes(id)) selectedPriorities = selectedPriorities.filter((item) => item !== id);
    else if (selectedPriorities.length < 2) selectedPriorities = [...selectedPriorities, id];
    else {
      toast("2つまでです。選び直す項目を先に外してください");
      return;
    }
    sound.play("select");
    renderPriorities();
    return;
  }
  const characterButton = event.target.closest("[data-character-id]");
  if (characterButton) {
    selectCharacter(characterButton.dataset.characterId);
    return;
  }
  const taskButton = event.target.closest("[data-task-id]");
  if (taskButton) {
    assignSelectedToTask(taskButton.dataset.taskId);
    return;
  }
  const reasonButton = event.target.closest("[data-reason-id]");
  if (reasonButton) {
    try {
      game = setTurnReason(game, reasonButton.dataset.reasonId);
      sound.play("reason");
      renderGame();
    } catch (error) { toast(error.message); }
    return;
  }
  const methodButton = event.target.closest("[data-method-id]");
  if (methodButton) {
    try {
      game = setMealMethod(game, methodButton.dataset.methodId);
      closeDialog("meal-dialog");
      if (pendingMealCharacterId) {
        const characterId = pendingMealCharacterId;
        pendingMealCharacterId = "";
        selectedCharacterId = characterId;
        assignSelectedToTask("MEAL");
      }
      toast("食事方法：" + mealMethodById(game.mealMethodId).label);
    } catch (error) { toast(error.message); }
    return;
  }
  const infoButton = event.target.closest("[data-info-id]");
  if (infoButton) {
    game = recordInfoUse(game, infoButton.dataset.infoId);
    sound.play("reason");
    renderInfoCards();
    renderResources();
    toast("「" + infoById(infoButton.dataset.infoId).title + "」を今回の判断に使います");
    window.setTimeout(() => closeDialog("info-dialog"), fastMode ? 0 : 350);
    return;
  }
  const alternativeButton = event.target.closest("[data-alternative-id]");
  if (alternativeButton) {
    game = setAlternative(game, alternativeButton.dataset.alternativeId);
    sound.play("reason");
    renderAlternatives();
    return;
  }
  const tab = event.target.closest("[data-task-tab]");
  if (tab) {
    activeTaskGroup = tab.dataset.taskTab;
    sound.play("select");
    renderTasks();
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === "show-priorities") { showOnboardingStep("priority"); return; }
  if (action === "show-intro") { showOnboardingStep("intro"); return; }
  if (action === "start") startGame();
  if (action === "advance") advanceTurn();
  if (action === "open-info") { renderInfoCards(); showDialog("info-dialog"); }
  if (action === "close-info") closeDialog("info-dialog");
  if (action === "close-meal") { pendingMealCharacterId = ""; closeDialog("meal-dialog"); }
  if (action === "close-event") {
    closeDialog("event-dialog");
    activeTaskGroup = "required";
    renderGame();
    toast("新しい条件を見て、TURN 3の作戦を直します");
  }
  if (action === "open-help") showDialog("help-dialog");
  if (action === "close-help") closeDialog("help-dialog");
  if (action === "open-reflection") {
    if (!game.alternativeId) { toast("先に、次に比べたい別案を1つ選びます"); return; }
    renderReflectionSummary();
    showDialog("reflection-dialog");
  }
  if (action === "close-reflection") closeDialog("reflection-dialog");
  if (action === "create-report") {
    const values = reflectionValues();
    if (!validateReflection(values)) return;
    renderSubmissionSheet(values);
    closeDialog("reflection-dialog");
    showDialog("report-dialog");
  }
  if (action === "edit-reflection") {
    closeDialog("report-dialog");
    renderReflectionSummary();
    showDialog("reflection-dialog");
  }
  if (action === "close-report") closeDialog("report-dialog");
  if (action === "print-report") {
    document.body.classList.add("printing-report");
    window.print();
    window.setTimeout(() => document.body.classList.remove("printing-report"), 300);
  }
  if (action === "restart") restartGame();
  if (action === "toggle-sound") {
    const muted = sound.toggle();
    ui("sound-icon").textContent = muted ? "×" : "♪";
    actionButton.setAttribute("aria-pressed", String(muted));
    actionButton.setAttribute("aria-label", muted ? "音を出す" : "音を消す");
    if (!muted) { sound.start(); sound.play("select"); }
  }
});

window.addEventListener("afterprint", () => document.body.classList.remove("printing-report"));

qsa("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && !dialog.classList.contains("event-dialog")) dialog.close();
  });
});

renderPriorities();
renderMealMethods();
renderInfoCards();
showScreen("TITLE");
showOnboardingStep("intro", { focus: false });
window.__KURASHI_APP__ = { getGame: () => structuredClone(game), getScreen: () => document.body.dataset.activeScreen, getOnboardingStep: () => document.body.dataset.onboardingStep, fastMode };
})();
