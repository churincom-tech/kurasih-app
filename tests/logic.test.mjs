import assert from "node:assert/strict";
import {
  EVENT_TURN,
  assignCharacter,
  buildLearningEvidence,
  canAssign,
  createGame,
  drawBonusTasks,
  evaluateGame,
  isCharacterAvailable,
  recordInfoUse,
  resolveTurn,
  setAlternative,
  setMealMethod,
  setTurnReason
} from "../game-logic.js";

function playTurn(current, assignments, reasonId, infoIds = []) {
  let next = current;
  infoIds.forEach((infoId) => { next = recordInfoUse(next, infoId); });
  assignments.forEach(([characterId, taskId]) => { next = assignCharacter(next, characterId, taskId); });
  next = setTurnReason(next, reasonId);
  return resolveTurn(next).game;
}

function runTimeStrategy() {
  let current = createGame({ seed: "time", priorities: ["TIME", "BALANCE"], bonusTaskIds: ["LAUNDRY", "RECYCLING", "FAMILY_TALK"] });
  current = setMealMethod(current, "PICKUP");
  current = playTurn(current, [["AOI", "MEAL"], ["RIKU", "RIKU_PREP"], ["NONO", "NONO_PREP"], ["SORA", "LAUNDRY"]], "DEADLINE", ["PEOPLE", "MEAL"]);
  current = playTurn(current, [["NONO", "TABLE"], ["SORA", "CLEANUP"], ["AOI", "RECYCLING"], ["RIKU", "RIKU_REST"]], "FAIRNESS", ["SPLIT"]);
  current = playTurn(current, [["RIKU", "FIELD_GEAR"], ["NONO", "NONO_REST"], ["SORA", "FAMILY_TALK"]], "SAFE", ["CHANGE"]);
  current = playTurn(current, [["RIKU", "RIKU_REST"], ["NONO", "NONO_REST"]], "RECOVER", ["REST"]);
  current = playTurn(current, [["RIKU", "RIKU_REST"]], "RECOVER");
  current = playTurn(current, [["NONO", "NONO_REST"]], "RECOVER");
  return current;
}

function runBudgetStrategy() {
  let current = createGame({ seed: "budget", priorities: ["BUDGET", "BALANCE"], bonusTaskIds: ["LAUNDRY", "RECYCLING", "FAMILY_TALK"] });
  current = setMealMethod(current, "COOK");
  current = playTurn(current, [["AOI", "MEAL"], ["SORA", "MEAL"], ["RIKU", "RIKU_PREP"], ["NONO", "NONO_PREP"]], "SAVE", ["MEAL", "PEOPLE"]);
  current = playTurn(current, [["NONO", "TABLE"], ["SORA", "CLEANUP"], ["AOI", "LAUNDRY"], ["RIKU", "RIKU_REST"]], "FAIRNESS", ["SPLIT"]);
  current = playTurn(current, [["RIKU", "FIELD_GEAR"], ["NONO", "NONO_REST"], ["SORA", "RECYCLING"]], "SAFE", ["CHANGE"]);
  current = playTurn(current, [["AOI", "FAMILY_TALK"], ["RIKU", "RIKU_REST"], ["NONO", "NONO_REST"]], "RECOVER", ["REST"]);
  current = playTurn(current, [["RIKU", "RIKU_REST"], ["NONO", "NONO_REST"]], "RECOVER");
  current = playTurn(current, [["RIKU", "RIKU_REST"], ["NONO", "NONO_REST"]], "RECOVER");
  return current;
}

const bonuses = drawBonusTasks("class-1");
assert.equal(bonuses.length, 3);
assert.equal(new Set(bonuses).size, 3);

let missingReason = createGame({ priorities: ["TIME", "REST"], bonusTaskIds: ["LAUNDRY", "RECYCLING", "FAMILY_TALK"] });
missingReason = setMealMethod(missingReason, "PICKUP");
missingReason = assignCharacter(missingReason, "AOI", "MEAL");
assert.throws(() => resolveTurn(missingReason), /作戦理由/);

let fullTask = createGame({ priorities: ["TIME", "BALANCE"] });
fullTask = setMealMethod(fullTask, "PICKUP");
fullTask = assignCharacter(fullTask, "AOI", "MEAL");
assert.equal(canAssign(fullTask, "RIKU", "MEAL").ok, false);
assert.match(canAssign(fullTask, "RIKU", "MEAL").reason, /今いる人物/);

const familyRest = createGame({ priorities: ["REST", "BALANCE"] });
for (const [characterId, restTaskId] of [["AOI", "AOI_REST"], ["RIKU", "RIKU_REST"], ["NONO", "NONO_REST"], ["SORA", "SORA_REST"]]) {
  assert.equal(canAssign(familyRest, characterId, restTaskId).ok, true);
}

let cheap = createGame({ priorities: ["BUDGET", "TIME"] });
cheap = setMealMethod(cheap, "COOK");
cheap = assignCharacter(cheap, "AOI", "MEAL");
cheap = setTurnReason(cheap, "SAVE");
cheap = resolveTurn(cheap).game;
let fast = createGame({ priorities: ["TIME", "REST"] });
fast = setMealMethod(fast, "PICKUP");
fast = assignCharacter(fast, "AOI", "MEAL");
fast = setTurnReason(fast, "DEADLINE");
fast = resolveTurn(fast).game;
assert.equal(cheap.budget, 8);
assert.equal(fast.budget, 3);

const timeGame = runTimeStrategy();
const budgetGame = runBudgetStrategy();
const timeResult = evaluateGame(timeGame);
const budgetResult = evaluateGame(budgetGame);
assert.equal(timeGame.finished, true);
assert.equal(budgetGame.finished, true);
assert.equal(timeResult.completed, 6);
assert.equal(budgetResult.completed, 6);
assert.notDeepEqual(timeResult.axes, budgetResult.axes);
assert.notEqual(timeResult.strategyType, budgetResult.strategyType);
assert.equal(isCharacterAvailable({ ...timeGame, turn: EVENT_TURN }, "AOI"), false);
assert.equal(isCharacterAvailable({ ...timeGame, turn: EVENT_TURN - 1 }, "AOI"), true);

const completedRecord = setAlternative(timeGame, "ALT_METHOD");
const evidence = buildLearningEvidence(completedRecord);
assert.equal(evidence.length, 5);
assert.equal(evidence.every((item) => item.status === "記録あり"), true);

console.log("logic tests: PASS");
console.log(JSON.stringify({
  timeStrategy: { type: timeResult.strategyType, axes: timeResult.axes, budget: timeResult.budgetLeft },
  budgetStrategy: { type: budgetResult.strategyType, axes: budgetResult.axes, budget: budgetResult.budgetLeft }
}, null, 2));