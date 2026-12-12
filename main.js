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
            ach5Compactions: false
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
        }
    };
}
var gameData = createInitialGameData();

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

    const pointsAchievement = document.getElementById("achievementHomeIsWhereThePointsAre");
    const autoPointsAchievement = document.getElementById("achievementAutoPoints");
    const compactizeAchievement = document.getElementById("achievementCompacted");
    const fastNumeralsAchievement = document.getElementById("achievementFastNumerals");
    const QCIAchievement = document.getElementById("achievementQuiteCompactIndeed");
    const PUTPAchievement = document.getElementById("achievementPickingUpThePace");
    pointsAchievement.classList.toggle("locked", !gameData.achievements.ach50Points);
    pointsAchievement.classList.toggle("unlocked", gameData.achievements.ach50Points);
    autoPointsAchievement.classList.toggle("locked", !gameData.achievements.achAutoPoints);
    autoPointsAchievement.classList.toggle("unlocked", gameData.achievements.achAutoPoints);
    compactizeAchievement.classList.toggle("locked", !gameData.achievements.achCompactize);
    compactizeAchievement.classList.toggle("unlocked", gameData.achievements.achCompactize);
    fastNumeralsAchievement.classList.toggle("locked", !gameData.achievements.achE5pps);
    fastNumeralsAchievement.classList.toggle("unlocked", gameData.achievements.achE5pps);
    QCIAchievement.classList.toggle("locked", !gameData.achievements.ach5Compactions);
    QCIAchievement.classList.toggle("unlocked", gameData.achievements.ach5Compactions);
    PUTPAchievement.classList.toggle("locked", !gameData.achievements.ach10AP);
    PUTPAchievement.classList.toggle("unlocked", gameData.achievements.ach10AP);
}

function updateUI() {
    document.getElementById("getPointsPerSecond").innerHTML = Math.round(getPointsPerSecond() * 10) / 10 + " total pps"
    gameData.points = Math.min(gameData.points, COMPACTIZE_THRESHOLD);
    const reachedCompactizeThreshold = gameData.points >= COMPACTIZE_THRESHOLD;
    const clicksPerSecondIncrease = getEffectiveclicksPerSecondIncrease();
    const currentClicksPerSecond = getEffectiveclicksPerSecond();
    const pointsDisplay = document.getElementById("points");
    const compactizeButton = document.getElementById("compactizeButton");
    pointsDisplay.hidden = reachedCompactizeThreshold;
    compactizeButton.hidden = !reachedCompactizeThreshold;
    document.getElementById("compactizeNavButton").hidden = gameData.compactize.compactizeAmounts < 1;
    compactizeButton.innerHTML = "Compactize for + " + gameData.compactize.compactizePointsMult + " Compact Point";
    document.getElementById("compactPoints").innerHTML = gameData.compactize.compactPoints + " Compact Points";
    pointsDisplay.innerHTML = Math.floor(gameData.points) + " Points";
    document.getElementById("clicksPerSecond").innerHTML = Math.round(getEffectiveclicksPerSecond() * 100) / 100 + " cps";
    document.getElementById("timePlayed").innerHTML = gameData.timePlayed;
    document.getElementById("getPoints").disabled = reachedCompactizeThreshold;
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
    morePactButton.innerHTML = "More Pact (Cost: 8 Compact Points) - Doubles Compact Point gain. Currently: 2x" + (morePactLevel > 0 ? " (BOUGHT" : gameData.compactize.compactPoints < 8 ? " (Need 8 Compact Points)" : "");
    updateAchievements();
}

function getPoints() {
    if (gameData.points < COMPACTIZE_THRESHOLD) {
        gameData.points = Math.min(COMPACTIZE_THRESHOLD, gameData.points + gameData.pointsPerClick);
    }
    updateUI();
}

function getPointsPerSecond() {
    return gameData.pointsPerClick * getEffectiveclicksPerSecond();
    updateUI();
}

function buyPointsPerClick() {
    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.points >= gameData.pointsPerClickCost) {
        gameData.points -= gameData.pointsPerClickCost;
        gameData.pointsPerClick += getPointsPerClickUpgradeGain();
        gameData.pointsPerClickCost *= 2;
        gameData.pointsPerClickCost -= Math.floor(gameData.pointsPerClickCost / 4);
        gameData.pointsPerClickLevel += 1;
        updateUI();
    }
}

function buyClicksPerSecond() {
    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.points >= gameData.clicksPerSecondCost) {
        const clicksPerSecondIncrease = getclicksPerSecondIncrease();
        gameData.points -= gameData.clicksPerSecondCost;
        gameData.clicksPerSecond += clicksPerSecondIncrease;
        gameData.clicksPerSecondLevel += 1;
        gameData.clicksPerSecondCost *= 2;
        gameData.clicksPerSecondCost -= Math.floor(gameData.clicksPerSecondCost / 3);
        updateUI();
    }
}

function buyMoreAutoPoints() {
    if (gameData.points < COMPACTIZE_THRESHOLD && gameData.points >= gameData.upgrades.moreAutoPoints.moreAutoPointsCost) {
        gameData.points -= gameData.upgrades.moreAutoPoints.moreAutoPointsCost;
        gameData.upgrades.moreAutoPoints.moreAutoPointsLevel += 1;
        gameData.upgrades.moreAutoPoints.moreAutoPointsCost *= 4;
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
}

function buyMulticlick() {
    if (gameData.compactize.compactPoints >= 2 && gameData.compactize.multiclickLevel === 0 && gameData.pointsPerClick > 0) {
        gameData.compactize.compactPoints -= 2;
        gameData.pointsPerClick *= getMulticlickMultiplier();
        gameData.compactize.multiclickLevel = 1;
    }
    updateUI();
}

function buyTemporalCompaction() {
    if (gameData.compactize.compactPoints >= 5 && gameData.compactize.temporalCompactionLevel === 0 && gameData.clicksPerSecond > 0) {
        gameData.compactize.compactPoints -= 5;
        gameData.compactize.temporalCompactionLevel = 1;
    }
    updateUI();
}

function buyMorePact() {
    if (gameData.compactize.compactPoints >= 8 && gameData.compactize.morePactLevel === 0) {
        gameData.compactize.compactPoints -= 8
        gameData.compactize.compactizePointsMult += 1
        gameData.compactize.morePactLevel = 1;
    }
    updateUI();
}

// --- SAVE & LOAD SYSTEM ---

function saveGame() {
    localStorage.setItem("pointmanSave", JSON.stringify(gameData));
    const saveBtn = document.getElementById("savegame");
    saveBtn.innerHTML = "Game Saved!";
    setTimeout(() => {
        saveBtn.innerHTML = "Save Game";
    }, 1500);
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

function deleteSave() {
    if (confirm("Are you sure you want to delete your save? All progress will be lost!")) {
        localStorage.removeItem("pointmanSave");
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
        gameData.compactize.compactPoints += 1;
        gameData.points = 0;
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
