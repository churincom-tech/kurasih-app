export const GAME_VERSION = 5;
export const TOTAL_TURNS = 6;
export const EVENT_TURN = 2;
export const EVENT_CONSTRAINT = Object.freeze({ characterId: "AOI", label: "急な仕事対応", reason: "アオイに急な仕事の連絡が入り、この20分は家の仕事を担当できません。" });

export const CHARACTERS = [
  { id: "AOI", name: "アオイ", role: "家事全般が得意", color: "#d96c52", portrait: "assets/generated/portrait-aoi.webp", energy: 5 },
  { id: "RIKU", name: "リク", role: "中学生・自分の準備が得意", color: "#315f9d", portrait: "assets/generated/portrait-riku.webp", energy: 5 },
  { id: "NONO", name: "ノノ", role: "配膳と整理が得意", color: "#d09a27", portrait: "assets/generated/portrait-nono.webp", energy: 5 },
  { id: "SORA", name: "ソラ", role: "片付けと洗濯が得意", color: "#38786f", portrait: "assets/generated/portrait-sora.webp", energy: 5 }
];

export const PRIORITIES = [
  { id: "TIME", label: "締切を守る", short: "締切", color: "#d85f4b", description: "食事や明日の準備を時間までに終える" },
  { id: "BUDGET", label: "予算を守る", short: "予算", color: "#4b7a69", description: "便利さだけでなく使うお金も考える" },
  { id: "REST", label: "休息を確保", short: "休息", color: "#6d6ab7", description: "仕事だけで埋めず、回復する時間をつくる" },
  { id: "BALANCE", label: "負担を分ける", short: "分担", color: "#c48927", description: "一人に仕事が集中しないようにする" }
];

export const REASONS = [
  { id: "DEADLINE", label: "締切が近い", color: "#d85f4b", axis: "TIME" },
  { id: "SKILL", label: "この人が得意", color: "#315f9d", axis: "BALANCE" },
  { id: "FAIRNESS", label: "負担を分けたい", color: "#c48927", axis: "BALANCE" },
  { id: "SAVE", label: "予算を守りたい", color: "#4b7a69", axis: "BUDGET" },
  { id: "RECOVER", label: "休息を確保したい", color: "#6d6ab7", axis: "REST" },
  { id: "SAFE", label: "安全・条件に合う", color: "#38786f", axis: "TIME" }
];

export const INFO_CARDS = [
  { id: "PEOPLE", title: "誰が、いつ、何をできる？", body: "人物ごとの得意な仕事、体力、今の利用可否を比べます。", supports: "担当と開始時刻" },
  { id: "MEAL", title: "食事方法を比べる", body: "手作り・時短調理・受け取りは、必要時間と予算が異なります。", supports: "方法・時間・予算" },
  { id: "SAFE", title: "安全と設備の条件", body: "担当できる人物や、先に終える必要がある仕事を確認します。", supports: "安全と前提条件" },
  { id: "SPLIT", title: "仕事を分ける方法", body: "同じ仕事に協力する方法と、別の仕事を同時に進める方法があります。", supports: "分担と効率" },
  { id: "REST", title: "休息も生活資源", body: "空いた時間ではなく、予定として休息を確保すると体力が戻ります。", supports: "体力とゆとり" },
  { id: "CHANGE", title: "予定が変わったとき", body: "変化した条件、影響する仕事、残す部分、直す部分の順に見ます。", supports: "事件後の改善" }
];

export const MEAL_METHODS = [
  { id: "COOK", label: "材料からつくる", tag: "節約型", required: 4, cost: 2, description: "時間はかかるが予算を抑えやすい", color: "#4b7a69" },
  { id: "QUICK", label: "時短調理を組み合わせる", tag: "調整型", required: 3, cost: 4, description: "時間と予算の中間。分担しやすい", color: "#c48927" },
  { id: "PICKUP", label: "準備済みを受け取る", tag: "時間型", required: 1, cost: 7, description: "短時間だが予算を多く使う", color: "#d85f4b" }
];

export const TASKS = [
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
export const characterById = (id) => maps.characters.get(id) || null;
export const priorityById = (id) => maps.priorities.get(id) || null;
export const reasonById = (id) => maps.reasons.get(id) || null;
export const infoById = (id) => maps.info.get(id) || null;
export const mealMethodById = (id) => maps.methods.get(id) || null;
export const taskById = (id) => maps.tasks.get(id) || null;

export function formatTurnTime(turn) {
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

export function drawBonusTasks(seed, count = 3) {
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

export function createGame({ seed = Date.now(), priorities = [], bonusTaskIds = null } = {}) {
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

export function taskRequired(game, taskId) {
  if (taskId === "MEAL") return mealMethodById(game.mealMethodId)?.required || 3;
  return taskById(taskId)?.required || 0;
}
export function isCharacterAvailable(game, characterId) {
  return !(game.turn === EVENT_TURN && characterId === EVENT_CONSTRAINT.characterId);
}
export function isTaskInCase(game, taskId) {
  const task = taskById(taskId);
  if (!task) return false;
  return task.group === "bonus" ? game.bonusTaskIds.includes(taskId) : true;
}
export function isTaskVisible(game, taskId) {
  const task = taskById(taskId);
  if (!task || !isTaskInCase(game, taskId)) return false;
  if (task.eventOnly && game.turn < EVENT_TURN) return false;
  if (task.unlock === "MEAL_2" && game.progress.MEAL < Math.min(2, taskRequired(game, "MEAL"))) return false;
  if (task.unlock === "MEAL_DONE" && game.progress.MEAL < taskRequired(game, "MEAL")) return false;
  if (task.repeatable) return !game.finished;
  return game.progress[taskId] < taskRequired(game, taskId);
}
export function visibleTasks(game, group = "required") {
  return TASKS.filter((task) => task.group === group && isTaskVisible(game, task.id));
}

export function canAssign(game, characterId, taskId) {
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
export function assignCharacter(game, characterId, taskId) {
  const check = canAssign(game, characterId, taskId);
  if (!check.ok) throw new Error(check.reason);
  return { ...game, assignments: { ...game.assignments, [characterId]: taskId } };
}
export function unassignCharacter(game, characterId) {
  const assignments = { ...game.assignments };
  delete assignments[characterId];
  return { ...game, assignments };
}
export function setMealMethod(game, methodId) {
  if (!mealMethodById(methodId)) throw new Error("食事方法を選び直してください。");
  if (game.progress.MEAL > 0) throw new Error("調理を始めた後は食事方法を変更できません。");
  return { ...game, mealMethodId: methodId };
}
export function setTurnReason(game, reasonId) {
  if (!reasonById(reasonId)) throw new Error("このターンの作戦理由を選んでください。");
  return { ...game, reasonId };
}
export function recordInfoUse(game, infoId) {
  if (!infoById(infoId)) throw new Error("情報カードが見つかりません。");
  const exists = game.infoUses.some((entry) => entry.turn === game.turn + 1 && entry.infoId === infoId);
  if (exists) return game;
  return { ...game, infoUses: [...game.infoUses, { turn: game.turn + 1, time: formatTurnTime(game.turn), infoId }] };
}
export function setAlternative(game, alternativeId) {
  return { ...game, alternativeId: String(alternativeId || "") };
}

function workPower(characterId, taskId) {
  if (characterId === "RIKU" && ["RIKU_PREP", "FIELD_GEAR"].includes(taskId)) return 2;
  if (characterId === "NONO" && ["TABLE", "NONO_PREP"].includes(taskId)) return 2;
  if (characterId === "SORA" && ["CLEANUP", "LAUNDRY"].includes(taskId)) return 2;
  if (characterId === "AOI" && taskId === "MEAL") return 2;
  return 1;
}
export function requiredTaskIds() {
  return ["MEAL", "TABLE", "RIKU_PREP", "NONO_PREP", "CLEANUP", "FIELD_GEAR"];
}

export function resolveTurn(game) {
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
export function evaluateGame(game) {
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
export function getReasonCounts(game) {
  return Object.fromEntries(REASONS.map((reason) => [reason.id, game.turnReasons.filter((entry) => entry.reasonId === reason.id).length]));
}
export function getAlternativeOptions(game) {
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
export function buildLearningEvidence(game) {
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
