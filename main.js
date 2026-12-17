const COMPACTIZE_THRESHOLD = 1_000_000;

function createInitialGameData() {
    return {
        points: 0,
        pointsPerClick: 1,
        pointsPerClickCost: 50,
        pointsPerClickLevel: 0,
        clicksPerSecond: 0,
        clicksPerSecondLevel: 0,
        clicksPerSecondCost: 150,
        upgrades: {
            moreAutoPoints: {
                moreAutoPointsCost: 750,
                moreAutoPointsLevel: 0
            }
        },
        timePlayed: 0,
        timePlayedCompactize: 0,
        achievements: {
            ach50Points: false,
            achAutoPoints: false,
            ach10AP: false, 
            achCompactize: false,
            achE5pps: false,
            ach5Compactions: false,
            achChallenges: false,
        },
        compactize: {
            compactizeAmounts: 0,
            compactPoints: 0,
            temporalRadiationLevel: 0,
            temporalRadiationDynamic: false,
            multiclickLevel: 0,
            temporalCompactionLevel: 0,
            morePactLevel: 0,
            compactizePointsMult: 1,
            unlockChallengesLevel: 0, 
        },
        challengeRewards: {
            startWith150: false,
            mainUpgradeCostsScaleSlower: false,
},
    };
}
var gameData = createInitialGameData();
let savedNormalGameData = null;
let activeChallenge = null;

function getclicksPerSecondIncrease() {
    return Math.pow(2, gameData.upgrades.moreAutoPoints.moreAutoPointsLevel);
}

function getTemporalRadiationMultiplier() {
    return Math.max(1, Math.floor(Math.pow(gameData.timePlayed / 120, 0.15) * 100) / 100);
}

function getMulticlickMultiplier() {
    return Math.max(1, Math.round(Math.pow(gameData.compactize.compactizeAmounts, 0.85)));
}

function getPointsPerClickUpgradeGain() {
    return gameData.compactize.multiclickLevel > 0 ? getMulticlickMultiplier() : 1;
}

function getTemporalCompactionMultiplier() {
    return Math.max(1, Math.floor(Math.pow((gameData.timePlayedCompactize / 60 / 0.4), 0.25) * 100) / 100);
}

function getTemporalClicksPerSecondMultiplier() {
    const temporalRadiationMultiplier = gameData.compactize.temporalRadiationLevel > 0
        ? getTemporalRadiationMultiplier()
        : 1;
    const temporalCompactionMultiplier = gameData.compactize.temporalCompactionLevel > 0
        ? getTemporalCompactionMultiplier()
        : 1;
    return temporalRadiationMultiplier * temporalCompactionMultiplier;
}

function getEffectiveclicksPerSecond() {
    return gameData.clicksPerSecond * getTemporalClicksPerSecondMultiplier();
}

function getEffectiveclicksPerSecondIncrease() {
    return getclicksPerSecondIncrease() * getTemporalClicksPerSecondMultiplier();
}

function updateAchievements() {
    if (activeChallenge !== null) return;
    if (gameData.points >= 50) {
        gameData.achievements.ach50Points = true;
    }
    if (gameData.clicksPerSecondLevel > 0) {
        gameData.achievements.achAutoPoints = true;
    }
    if (getPointsPerSecond() >= 100) {
        gameData.achievements.ach10AP = true;
    }
    if (gameData.compactize.compactizeAmounts > 0) {
        gameData.achievements.achCompactize = true;
    }
    if (getPointsPerSecond() >= 100_000) {
        gameData.achievements.achE5pps = true;
    }
    if (gameData.compactize.compactizeAmounts >= 5) {
        gameData.achievements.ach5Compactions = true;
    }
    if (gameData.compactize.unlockChallengesLevel > 0) {
    gameData.achievements.achChallenges = true;
    }

    const pointsAchievement = document.getElementById("achievementHomeIsWhereThePointsAre");
    const autoPointsAchievement = document.getElementById("achievementAutoPoints");
    const PUTPAchievement = document.getElementById("achievementPickingUpThePace");
    const compactizeAchievement = document.getElementById("achievementCompacted");
    const fastNumeralsAchievement = document.getElementById("achievementFastNumerals");
    const QCIAchievement = document.getElementById("achievementQuiteCompactIndeed");
    const NSVCAchievement = document.getElementById("achievementNotSoVeryChallenging")
    pointsAchievement.classList.toggle("locked", !gameData.achievements.ach50Points);
    pointsAchievement.classList.toggle("unlocked", gameData.achievements.ach50Points);
    autoPointsAchievement.classList.toggle("locked", !gameData.achievements.achAutoPoints);
    autoPointsAchievement.classList.toggle("unlocked", gameData.achievements.achAutoPoints);
    PUTPAchievement.classList.toggle("locked", !gameData.achievements.ach10AP);
    PUTPAchievement.classList.toggle("unlocked", gameData.achievements.ach10AP);
    compactizeAchievement.classList.toggle("locked", !gameData.achievements.achCompactize);
    compactizeAchievement.classList.toggle("unlocked", gameData.achievements.achCompactize);
    fastNumeralsAchievement.classList.toggle("locked", !gameData.achievements.achE5pps);
    fastNumeralsAchievement.classList.toggle("unlocked", gameData.achievements.achE5pps);
    QCIAchievement.classList.toggle("locked", !gameData.achievements.ach5Compactions);
    QCIAchievement.classList.toggle("unlocked", gameData.achievements.ach5Compactions);
    NSVCAchievement.classList.toggle("locked", !gameData.achievements.achChallenges);
    NSVCAchievement.classList.toggle("unlocked", gameData.achievements.achChallenges);
}

function updateUI() {
    document.getElementById("getPointsPerSecond").innerHTML = Math.round(getPointsPerSecond() * 10) / 10 + " total pps"
    gameData.points = Math.min(gameData.points, COMPACTIZE_THRESHOLD);
    const reachedCompactizeThreshold = gameData.points >= COMPACTIZE_THRESHOLD;
    const clicksPerSecondIncrease = getEffectiveclicksPerSecondIncrease();
    const currentClicksPerSecond = getEffectiveclicksPerSecond();
    const pointsDisplay = document.getElementById("points");
    const compactizeButton = document.getElementById("compactizeButton");
    const normalProgress = savedNormalGameData ?? gameData;
    document.getElementById("challengesNavButton").hidden =
        normalProgress.compactize.unlockChallengesLevel < 1;
    document.getElementById("compactizeNavButton").hidden =
    normalProgress.compactize.compactizeAmounts < 1;
    pointsDisplay.hidden = reachedCompactizeThreshold;
    compactizeButton.hidden = !reachedCompactizeThreshold;
    compactizeButton.innerHTML = "Compactize for + " + gameData.compactize.compactizePointsMult + " Compact Point";
    document.getElementById("compactPoints").innerHTML = gameData.compactize.compactPoints + " Compact Points";
    pointsDisplay.innerHTML = Math.floor(gameData.points) + " Points";
    document.getElementById("clicksPerSecond").innerHTML = Math.round(getEffectiveclicksPerSecond() * 100) / 100 + " cps";
    document.getElementById("timePlayed").innerHTML = gameData.timePlayed;
    document.getElementById("getPoints").disabled =
        reachedCompactizeThreshold || activeChallenge === "challenge1";
    document.getElementById("buyPointsPerClick").disabled = reachedCompactizeThreshold;
    document.getElementById("buyClicksPerSecond").disabled = reachedCompactizeThreshold;
    document.getElementById("buyMoreAutoPoints").disabled = reachedCompactizeThreshold;
    document.getElementById("buyPointsPerClick").innerHTML = "More Points (Amount: " + gameData.pointsPerClickLevel + ") Cost: " + Math.floor(gameData.pointsPerClickCost) + " Points";
    document.getElementById("buyClicksPerSecond").innerHTML = "Auto Points (Amount: " + gameData.clicksPerSecondLevel + ", +" + Math.round(clicksPerSecondIncrease * 100) / 100 + " cps) Cost: " + Math.floor(gameData.clicksPerSecondCost) + " Points";
    document.getElementById("buyMoreAutoPoints").innerHTML = "More Auto Points " + gameData.upgrades.moreAutoPoints.moreAutoPointsLevel + " (Doubles current cps by +" + Math.round(currentClicksPerSecond * 100) / 100 + ") (Auto Points adds +" + Math.round(clicksPerSecondIncrease * 2 * 100) / 100 + " cps), Cost: " + Math.floor(gameData.upgrades.moreAutoPoints.moreAutoPointsCost) + " Points";
    document.getElementById("pointsPerClick").innerHTML = gameData.pointsPerClick + " ppc";
    const temporalRadiationLevel = gameData.compactize.temporalRadiationLevel;
    const temporalRadiationButton = document.getElementById("buyTemporalRadiation");
    const temporalRadiationDisabled = temporalRadiationLevel > 0 || gameData.compactize.compactPoints < 1 || gameData.clicksPerSecond <= 0;
    temporalRadiationButton.disabled = temporalRadiationDisabled;
    temporalRadiationButton.innerHTML = "Temporal Radiation (Cost: 1 Compact Point) - Time played increases your cps. Currently: " + getTemporalRadiationMultiplier() + "x" + (temporalRadiationLevel > 0 ? " (BOUGHT)" : gameData.clicksPerSecond <= 0 ? " (Buy Auto Points first)" : "");
    const multiclickLevel = gameData.compactize.multiclickLevel;
    const multiclickButton = document.getElementById("buyMulticlick");
    const multiclickDisabled = multiclickLevel > 0 || gameData.compactize.compactPoints < 2 || gameData.pointsPerClick <= 0;
    multiclickButton.disabled = multiclickDisabled;
    multiclickButton.innerHTML = "Multiclick (Cost: 2 Compact Points) - Compactizations increase ppc. Currently: " + getMulticlickMultiplier() + "x" + (multiclickLevel > 0 ? " (BOUGHT)" : gameData.compactize.compactPoints < 2 ? " (Need 2 Compact Points)" : gameData.pointsPerClick <= 0 ? " (Buy More Points first)" : "");
    const temporalCompactionLevel = gameData.compactize.temporalCompactionLevel;
    const temporalCompactionButton = document.getElementById("buyTemporalCompaction");
    const temporalCompactionDisabled = temporalCompactionLevel > 0 || gameData.compactize.compactPoints < 5 || gameData.clicksPerSecond <= 0;
    temporalCompactionButton.disabled = temporalCompactionDisabled;
    temporalCompactionButton.innerHTML = "Temporal Compaction (Cost: 5 Compact Points) - Time in current compactization run increases cps. Currently: " + getTemporalCompactionMultiplier() + "x" + (temporalCompactionLevel > 0 ? " (BOUGHT)" : gameData.compactize.compactPoints < 5 ? " (Need 5 Compact Points)" : gameData.clicksPerSecond <= 0 ? " (Buy Auto Points First)" : "");
    const morePactLevel = gameData.compactize.morePactLevel;
    const morePactButton = document.getElementById("buyMorePact");
    const morePactDisabled = morePactLevel > 0 || gameData.compactize.compactPoints < 8;
    morePactButton.disabled = morePactDisabled;
    morePactButton.innerHTML = "More Pact (Cost: 8 Compact Points) - Doubles Compact Point gain. Currently: 2x" + (morePactLevel > 0 ? " (BOUGHT)" : gameData.compactize.compactPoints < 8 ? " (Need 8 Compact Points)" : "");
    updateAchievements();
    const unlockChallengesLevel = gameData.compactize.unlockChallengesLevel;
    const unlockChallengesButton = document.getElementById("buyUnlockChallenges");
    const unlockChallengesDisabled = unlockChallengesLevel > 0 || gameData.compactize.compactPoints < 20;
    unlockChallengesButton.disabled = unlockChallengesDisabled;
    unlockChallengesButton.innerHTML = "Unlock Challenges (Cost: 20 Compact Points)" + (unlockChallengesLevel > 0 ? " (BOUGHT)" : gameData.compactize.compactPoints < 20 ? " (Need 20 Compact Points)" : "")
    const inChallenge = activeChallenge !== null;
    document.getElementById("exitChallengeButton").hidden = !inChallenge;
    const challengeStatus = document.getElementById("challengeStatus");
    challengeStatus.hidden = !inChallenge;
    challengeStatus.textContent = inChallenge
        ? `You are currently in ${activeChallenge.replace("challenge", "Challenge ")}`
        : "";
    updateChallengeCardStyles();
}
function updateChallengeCardStyles() {
    const progress = savedNormalGameData ?? gameData;
    const rewards = progress.challengeRewards ?? {};
    document.getElementById("challenge1Card").classList.toggle(
        "completed",
        Boolean(rewards.startWith150)
    );
    document.getElementById("challenge2Card").classList.toggle(
        "completed",
        Boolean(rewards.mainUpgradeCostsScaleSlower)
    );
}

function getPoints() {
    if (activeChallenge === "challenge1") return;
    if (gameData.points < COMPACTIZE_THRESHOLD) {
        gameData.points = Math.min(COMPACTIZE_THRESHOLD, gameData.points + gameData.pointsPerClick);
    }
    updateUI();
}

function applyUpgradeCostScaling(currentCost, nextCost) {
    if (activeChallenge === "challenge2") {
        return Math.floor(nextCost * 1.5);
    }

    if (gameData.challengeRewards.mainUpgradeCostsScaleSlower) {
        return Math.floor(currentCost + (nextCost - currentCost) * 0.9);
    }

    return nextCost;
}

function getPointsPerSecond() {
    return gameData.pointsPerClick * getEffectiveclicksPerSecond();
    updateUI();
}

function buyPointsPerClick() {
    const currentCost = gameData.pointsPerClickCost;

    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.points >= currentCost) {
        gameData.points -= currentCost;
        gameData.pointsPerClick += getPointsPerClickUpgradeGain();
        let nextCost = currentCost * 2;
        nextCost -= Math.floor(nextCost / 4);
        gameData.pointsPerClickCost =
            applyUpgradeCostScaling(currentCost, nextCost);
        gameData.pointsPerClickLevel += 1;
        updateUI();
    }
}

function buyClicksPerSecond() {
    const currentCost = gameData.clicksPerSecondCost;
    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.points >= currentCost) {
        const clicksPerSecondIncrease = getclicksPerSecondIncrease();
        gameData.points -= currentCost;
        gameData.clicksPerSecond += clicksPerSecondIncrease;
        gameData.clicksPerSecondLevel += 1;
        let nextCost = currentCost * 2;
        nextCost -= Math.floor(nextCost / 3);
        gameData.clicksPerSecondCost =
            applyUpgradeCostScaling(currentCost, nextCost);
        updateUI();
    }
}

function buyMoreAutoPoints() {
    const currentCost = gameData.upgrades.moreAutoPoints.moreAutoPointsCost;
    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.points >= currentCost) {
        gameData.points -= currentCost;
        gameData.upgrades.moreAutoPoints.moreAutoPointsLevel += 1;
        gameData.upgrades.moreAutoPoints.moreAutoPointsCost =
            applyUpgradeCostScaling(currentCost, currentCost * 4);
        gameData.clicksPerSecond *= 2;
        updateUI();
    }
}

// COMPACT UPGRADES
function buyTemporalRadiation() {
    if (gameData.compactize.compactPoints >= 1 && gameData.compactize.temporalRadiationLevel === 0 && gameData.clicksPerSecond > 0) {
        gameData.compactize.compactPoints -= 1;
        gameData.compactize.temporalRadiationLevel = 1;
        gameData.compactize.temporalRadiationDynamic = true;
    }
    updateUI();
    saveGame();
}

function buyMulticlick() {
    if (gameData.compactize.compactPoints >= 2 && gameData.compactize.multiclickLevel === 0 && gameData.pointsPerClick > 0) {
        gameData.compactize.compactPoints -= 2;
        gameData.pointsPerClick *= getMulticlickMultiplier();
        gameData.compactize.multiclickLevel = 1;
    }
    updateUI();
    saveGame();
}

function buyTemporalCompaction() {
    if (gameData.compactize.compactPoints >= 5 && gameData.compactize.temporalCompactionLevel === 0 && gameData.clicksPerSecond > 0) {
        gameData.compactize.compactPoints -= 5;
        gameData.compactize.temporalCompactionLevel = 1;
    }
    updateUI();
    saveGame();
}

function buyMorePact() {
    if (gameData.compactize.compactPoints >= 8 && gameData.compactize.morePactLevel === 0) {
        gameData.compactize.compactPoints -= 8
        gameData.compactize.compactizePointsMult += 1
        gameData.compactize.morePactLevel = 1;
    }
    updateUI();
    saveGame();
}

function buyUnlockChallenges() {
    if (
        gameData.compactize.compactPoints >= 20 &&
        gameData.compactize.unlockChallengesLevel === 0
    ) {
        gameData.compactize.compactPoints -= 20;
        gameData.compactize.unlockChallengesLevel = 1;
    }
    updateUI();
    saveGame();
}

// --- SAVE & LOAD SYSTEM ---

function saveGame() {
    localStorage.setItem("pointmanSave", JSON.stringify(gameData));
    const saveBtn = document.getElementById("savegame");
    saveBtn.innerHTML = "Game Saved!";
    setTimeout(() => {
        saveBtn.innerHTML = "Save Game";
    }, 1500);

    const dataToSave =
    activeChallenge !== null && savedNormalGameData !== null
        ? savedNormalGameData
        : gameData;

    localStorage.setItem("pointmanSave", JSON.stringify(dataToSave));
    if (activeChallenge !== null && savedNormalGameData !== null) {
        localStorage.setItem("pointmanChallengeSave", JSON.stringify({
        activeChallenge,
        gameData
    }));
    } else {
        localStorage.removeItem("pointmanChallengeSave");
    }
}

var mainGameLoop = window.setInterval(function() {
    if (gameData.points < COMPACTIZE_THRESHOLD) {
        gameData.timePlayed += 1;
        gameData.timePlayedCompactize += 1;
    }
    updateUI();
}, 1000);

var fastGameLoop = window.setInterval(function() {
    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.clicksPerSecond > 0) {
        gameData.points = Math.min(
            COMPACTIZE_THRESHOLD,
            gameData.points + getPointsPerSecond() / 30
        );
        updateUI();
    }
}, 1000 / 30);

var saveGameLoop = window.setInterval(function() {
    saveGame();
}, 15000);

var savegame = JSON.parse(localStorage.getItem("pointmanSave"));
if (savegame !== null) {
    gameData = {
        ...gameData,
        ...savegame,
        upgrades: {
            ...gameData.upgrades,
            ...(savegame.upgrades || {}),
            moreAutoPoints: {
                ...gameData.upgrades.moreAutoPoints,
                ...((savegame.upgrades && savegame.upgrades.moreAutoPoints) || {})
            }
        },
        compactize: {
            ...gameData.compactize,
            ...(savegame.compactize || {})
        },
        achievements: {
            ...gameData.achievements,
            ...(savegame.achievements || {})
        },
        challengeRewards: {
            ...gameData.challengeRewards,
            ...(savegame.challengeRewards || {})
        }
    };
    if (gameData.compactize.temporalRadiationLevel > 0 && !gameData.compactize.temporalRadiationDynamic) {
        if (gameData.clicksPerSecond > 0) {
            gameData.clicksPerSecond /= getTemporalRadiationMultiplier();
        }
        gameData.compactize.temporalRadiationDynamic = true;
    }
    updateUI();
}
const challengeSave = JSON.parse(
    localStorage.getItem("pointmanChallengeSave")
);
if (
    challengeSave?.activeChallenge &&
    challengeSave.gameData &&
    ["challenge1", "challenge2"].includes(challengeSave.activeChallenge)
) {
    savedNormalGameData = gameData;
    activeChallenge = challengeSave.activeChallenge;
    gameData = challengeSave.gameData;
    updateUI();
    tab("mainMenu");
}

function deleteSave() {
    if (confirm("Are you sure you want to delete your save? All progress will be lost!")) {
        localStorage.removeItem("pointmanSave");
        localStorage.removeItem("pointmanChallengeSave");
        gameData = createInitialGameData();
        updateUI();
        tab("mainMenu");
    }
}

function tab(menuId) {
    const selectedMenu = document.getElementById(menuId);
    if (!selectedMenu) return;

    document.querySelectorAll(".menu").forEach(menu => {
        menu.style.display = menu === selectedMenu ? "block" : "none";
    });
    if (menuId === "challengesMenu") {
        updateChallengeCardStyles();
    }
}

function setDarkMode(enabled) {
    document.body.classList.toggle("dark-mode", enabled);
    const themeToggle = document.getElementById("themeToggle");
    themeToggle.textContent = enabled ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-pressed", String(enabled));
    localStorage.setItem("pointmanDarkMode", String(enabled));
}

const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
    setDarkMode(!document.body.classList.contains("dark-mode"));
});
setDarkMode(localStorage.getItem("pointmanDarkMode") === "true");

if (document.getElementById("mainMenu")) tab("mainMenu");

function compactize() {
    if (gameData.points >= COMPACTIZE_THRESHOLD) {
        gameData.compactize.compactizeAmounts += 1;
        gameData.compactize.compactPoints += gameData.compactize.compactizePointsMult;
        if (activeChallenge === "challenge1") {
            savedNormalGameData.challengeRewards.startWith150 = true;
            gameData = savedNormalGameData;
            savedNormalGameData = null;
            activeChallenge = null;
            updateUI();
            updateChallengeCardStyles();
            saveGame();
            tab("mainMenu");
            return;
        }
        if (activeChallenge === "challenge2") {
            savedNormalGameData.challengeRewards.mainUpgradeCostsScaleSlower = true;
            gameData = savedNormalGameData;
            savedNormalGameData = null;
            activeChallenge = null;
            updateUI();
            updateChallengeCardStyles();
            saveGame();
            tab("mainMenu");
            return;
        }
        gameData.points = gameData.challengeRewards.startWith150 ? 150 : 0;
        gameData.pointsPerClick = 1;
        gameData.pointsPerClickCost = 50;
        gameData.pointsPerClickLevel = 0;
        gameData.clicksPerSecond = 0;
        gameData.clicksPerSecondLevel = 0;
        gameData.clicksPerSecondCost = 150;
        if (gameData.compactize.multiclickLevel > 0) {
            gameData.pointsPerClick *= getMulticlickMultiplier();
        }
        gameData.upgrades.moreAutoPoints.moreAutoPointsCost = 750;
        gameData.upgrades.moreAutoPoints.moreAutoPointsLevel = 0;
        gameData.timePlayedCompactize = 0;
        updateUI();
        saveGame();
    }
}

// CHALLENGES
function startChallenge1() {
    saveGame();
    if (activeChallenge !== null) return;
    if (activeChallenge === "challenge1") {
    savedNormalGameData.challengeRewards.startWith150 = true;
    savedNormalGameData.timePlayed = gameData.timePlayed; // add this
    gameData = savedNormalGameData;
    }
    savedNormalGameData = gameData;
    activeChallenge = "challenge1";
    gameData = createInitialGameData();
    gameData.timePlayed = savedNormalGameData.timePlayed;
    gameData.points = 150;
    updateUI();
    tab("mainMenu");
}

function startChallenge2() {
    saveGame();
    if (activeChallenge !== null) return;
    if (activeChallenge === "challenge2") {
    savedNormalGameData.challengeRewards.mainUpgradeCostsScaleSlower = true;
    savedNormalGameData.timePlayed = gameData.timePlayed; // add this
    gameData = savedNormalGameData;
    }
    savedNormalGameData = gameData;
    activeChallenge = "challenge2";
    gameData = createInitialGameData();
    gameData.timePlayed = savedNormalGameData.timePlayed;
    updateUI();
    tab("mainMenu");
}

function exitChallenge() {
    if (activeChallenge === null) return;
    savedNormalGameData.timePlayed = gameData.timePlayed;
    gameData = savedNormalGameData;
    savedNormalGameData = null;
    activeChallenge = null;
    updateUI();
    tab("challengesMenu");
}
