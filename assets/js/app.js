(() => {
  const stages = [
    { name: "Foundation", target: 250 },
    { name: "Momentum", target: 750 },
    { name: "Pressure", target: 1500 },
    { name: "Master Run", target: 3000 },
    { name: "Vault Complete", target: 5000 }
  ];

  const state = {
    save: Save.load(),
    round: null
  };

  const elements = {
    heroBalance: document.getElementById("heroBalance"),
    heroLevel: document.getElementById("heroLevel"),
    heroBestCashout: document.getElementById("heroBestCashout"),
    betInput: document.getElementById("betInput"),
    sizeSelect: document.getElementById("sizeSelect"),
    mineInput: document.getElementById("mineInput"),
    mineValue: document.getElementById("mineValue"),
    startRoundButton: document.getElementById("startRoundButton"),
    cashoutButton: document.getElementById("cashoutButton"),
    currentMultiplier: document.getElementById("currentMultiplier"),
    potentialWin: document.getElementById("potentialWin"),
    safeReveals: document.getElementById("safeReveals"),
    minesBoard: document.getElementById("minesBoard"),
    gameMessage: document.getElementById("gameMessage"),
    roundTitle: document.getElementById("roundTitle"),
    riskLabel: document.getElementById("riskLabel"),
    stageTrack: document.getElementById("stageTrack"),
    missionList: document.getElementById("missionList"),
    statsGrid: document.getElementById("statsGrid"),
    historyList: document.getElementById("historyList"),
    resetAllButton: document.getElementById("resetAllButton"),
    openBankButton: document.getElementById("openBankButton"),
    bankModal: document.getElementById("bankModal"),
    newBalanceInput: document.getElementById("newBalanceInput"),
    newChallengeButton: document.getElementById("newChallengeButton"),
    exportButton: document.getElementById("exportButton"),
    runSimulationButton: document.getElementById("runSimulationButton"),
    simulationResult: document.getElementById("simulationResult"),
    simRounds: document.getElementById("simRounds"),
    simBet: document.getElementById("simBet"),
    simMines: document.getElementById("simMines"),
    simSafeTiles: document.getElementById("simSafeTiles"),
    simSystem: document.getElementById("simSystem")
  };

  const formatMoney = value => Math.round(value).toLocaleString("en-US");
  const formatMultiplier = value => `${Number(value).toFixed(2)}x`;

  const persist = () => Save.save(state.save);

  const addHistory = item => {
    state.save.history.unshift({
      ...item,
      date: new Date().toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      })
    });

    state.save.history = state.save.history.slice(0, 18);
  };

  const updateStageProgress = () => {
    const profit = Math.max(0, state.save.balance - state.save.startingBalance);

    stages.forEach((stage, index) => {
      if (profit >= stage.target && state.save.stage <= index) {
        state.save.stage = index + 1;
        state.save.level += 1;
        addHistory({
          type: "Stage completed",
          title: stage.name,
          amount: stage.target
        });
      }
    });

    if (state.save.stage >= stages.length) {
      const alreadyRecorded = state.save.completedChallenges.some(item => item.startingBalance === state.save.startingBalance && item.finalBalance === state.save.balance);

      if (!alreadyRecorded) {
        state.save.completedChallenges.unshift({
          startingBalance: state.save.startingBalance,
          finalBalance: state.save.balance,
          completedAt: new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
          })
        });
        state.save.completedChallenges = state.save.completedChallenges.slice(0, 8);
        elements.gameMessage.textContent = "Challenge completed. You reached the final vault target and can start a new run.";
      }
    }
  };

  const renderBoard = () => {
    const size = Number(elements.sizeSelect.value);
    elements.minesBoard.className = `mines-board board-${size}`;
    elements.minesBoard.innerHTML = "";

    const cells = state.round ? state.round.cells : Array.from({ length: size }, (_, index) => ({ index }));

    cells.forEach(cell => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tile";
      button.setAttribute("aria-label", `Tile ${cell.index + 1}`);
      button.disabled = !state.round || !state.round.active || cell.revealed;

      if (cell.revealed && cell.mine) {
        button.classList.add("mine");
      }

      if (cell.revealed && !cell.mine) {
        button.classList.add("safe");
      }

      if (cell.revealed) {
        button.textContent = cell.mine ? "Mine" : "Safe";
      }

      button.addEventListener("click", () => revealTile(cell.index));
      elements.minesBoard.appendChild(button);
    });
  };

  const getRiskLabel = () => {
    const mines = Number(elements.mineInput.value);
    const size = Number(elements.sizeSelect.value);
    const ratio = mines / size;

    if (ratio < 0.18) return "Controlled";
    if (ratio < 0.32) return "Balanced";
    if (ratio < 0.46) return "Aggressive";
    return "Extreme";
  };

  const renderHeader = () => {
    elements.heroBalance.textContent = formatMoney(state.save.balance);
    elements.heroLevel.textContent = state.save.level;
    elements.heroBestCashout.textContent = formatMoney(state.save.bestCashout);
  };

  const renderRound = () => {
    const round = state.round;
    const multiplier = round ? round.multiplier : 1;
    const potential = round ? round.bet * multiplier : 0;

    elements.currentMultiplier.textContent = formatMultiplier(multiplier);
    elements.potentialWin.textContent = formatMoney(potential);
    elements.safeReveals.textContent = round ? round.safeReveals : 0;
    elements.cashoutButton.disabled = !round || !round.active || round.safeReveals === 0;
    elements.roundTitle.textContent = round && round.active ? "Round in progress" : "Ready";
    elements.mineValue.textContent = elements.mineInput.value;
    elements.riskLabel.textContent = getRiskLabel();

    renderBoard();
  };

  const renderStages = () => {
    const profit = Math.max(0, state.save.balance - state.save.startingBalance);
    elements.stageTrack.innerHTML = "";

    stages.forEach((stage, index) => {
      const item = document.createElement("div");
      const progress = Math.min(100, (profit / stage.target) * 100);
      item.className = "stage-item";

      if (profit >= stage.target) item.classList.add("complete");
      else if (index === state.save.stage) item.classList.add("active");

      item.innerHTML = `
        <strong>${stage.name}</strong>
        <div>Target profit: ${formatMoney(stage.target)}</div>
        <div class="progress-bar"><span style="width: ${progress}%"></span></div>
      `;

      elements.stageTrack.appendChild(item);
    });
  };

  const renderMissions = () => {
    const missions = [
      {
        title: "Reveal 80 safe tiles",
        value: state.save.missions.safeTiles,
        target: 80
      },
      {
        title: "Cash out 20 rounds",
        value: state.save.missions.cashouts,
        target: 20
      },
      {
        title: "Win 5 aggressive rounds",
        value: state.save.missions.highRiskWins,
        target: 5
      }
    ];

    elements.missionList.innerHTML = "";

    missions.forEach(mission => {
      const item = document.createElement("div");
      const progress = Math.min(100, (mission.value / mission.target) * 100);
      item.className = `mission-item${mission.value >= mission.target ? " complete" : ""}`;
      item.innerHTML = `
        <strong>${mission.title}</strong>
        <div>${Math.min(mission.value, mission.target)} / ${mission.target}</div>
        <div class="progress-bar"><span style="width: ${progress}%"></span></div>
      `;
      elements.missionList.appendChild(item);
    });
  };

  const renderStats = () => {
    const winRate = state.save.rounds ? (state.save.wins / state.save.rounds) * 100 : 0;
    const averageProfit = state.save.rounds ? state.save.profit / state.save.rounds : 0;

    const stats = [
      ["Rounds", state.save.rounds],
      ["Win Rate", `${winRate.toFixed(1)}%`],
      ["Total Profit", formatMoney(state.save.profit)],
      ["Wagered", formatMoney(state.save.wagered)],
      ["Best Streak", state.save.bestStreak],
      ["Average Result", formatMoney(averageProfit)]
    ];

    elements.statsGrid.innerHTML = stats.map(([label, value]) => `
      <div>
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `).join("");
  };

  const renderHistory = () => {
    const completions = state.save.completedChallenges.map(item => ({
      type: "Challenge completed",
      title: `Final balance ${formatMoney(item.finalBalance)}`,
      date: item.completedAt
    }));

    const entries = [...completions, ...state.save.history].slice(0, 20);

    if (!entries.length) {
      elements.historyList.innerHTML = `<div class="history-item"><span>No history yet.</span></div>`;
      return;
    }

    elements.historyList.innerHTML = entries.map(item => `
      <div class="history-item">
        <div>
          <strong>${item.type}</strong>
          <small>${item.title || "Round result"}</small>
        </div>
        <span>${item.amount !== undefined ? formatMoney(item.amount) : item.date}</span>
      </div>
    `).join("");
  };

  const renderAll = () => {
    renderHeader();
    renderRound();
    renderStages();
    renderMissions();
    renderStats();
    renderHistory();
    persist();
  };

  const startRound = () => {
    const bet = Math.floor(Number(elements.betInput.value));
    const size = Number(elements.sizeSelect.value);
    const mines = Number(elements.mineInput.value);

    if (state.round && state.round.active) {
      elements.gameMessage.textContent = "Finish or cash out the active round before starting a new one.";
      return;
    }

    if (!Number.isFinite(bet) || bet <= 0) {
      elements.gameMessage.textContent = "Enter a valid bet amount.";
      return;
    }

    if (bet > state.save.balance) {
      elements.gameMessage.textContent = "The bet is higher than your available balance.";
      return;
    }

    if (mines >= size) {
      elements.gameMessage.textContent = "The mine count must be lower than the board size.";
      return;
    }

    state.save.balance -= bet;
    state.save.wagered += bet;
    state.round = MinesEngine.createRound(size, mines, bet);
    elements.gameMessage.textContent = "Round started. Reveal safe tiles and cash out before hitting a mine.";
    renderAll();
  };

  const revealAllMines = () => {
    if (!state.round) return;
    state.round.cells.forEach(cell => {
      if (cell.mine) cell.revealed = true;
    });
  };

  const revealTile = index => {
    if (!state.round || !state.round.active) return;

    const result = MinesEngine.reveal(state.round, index);

    if (result.status === "safe") {
      state.save.safeTiles += 1;
      state.save.missions.safeTiles += 1;
      elements.gameMessage.textContent = `Safe tile. Current cashout is ${formatMoney(state.round.bet * state.round.multiplier)}.`;
    }

    if (result.status === "complete") {
      state.save.safeTiles += 1;
      state.save.missions.safeTiles += 1;
      cashout(true);
      return;
    }

    if (result.status === "mine") {
      state.save.rounds += 1;
      state.save.losses += 1;
      state.save.currentStreak = 0;
      state.save.profit -= state.round.bet;
      revealAllMines();
      addHistory({
        type: "Loss",
        title: `${state.round.mines} mines, ${state.round.safeReveals} safe reveals`,
        amount: -state.round.bet
      });
      elements.gameMessage.textContent = state.save.balance <= 0
        ? "You lost the full balance. Start a new challenge to continue."
        : "Mine hit. The round is over.";
      state.round.active = false;
    }

    renderAll();
  };

  const cashout = completedBoard => {
    if (!state.round || (!state.round.active && !completedBoard)) return;

    const payout = Math.floor(state.round.bet * state.round.multiplier);
    const profit = payout - state.round.bet;

    state.save.balance += payout;
    state.save.rounds += 1;
    state.save.wins += 1;
    state.save.profit += profit;
    state.save.currentStreak += 1;
    state.save.bestStreak = Math.max(state.save.bestStreak, state.save.currentStreak);
    state.save.bestCashout = Math.max(state.save.bestCashout, payout);
    state.save.bestMultiplier = Math.max(state.save.bestMultiplier, state.round.multiplier);
    state.save.missions.cashouts += 1;

    if (state.round.mines / state.round.size >= 0.32) {
      state.save.missions.highRiskWins += 1;
    }

    addHistory({
      type: completedBoard ? "Perfect board" : "Cashout",
      title: `${formatMultiplier(state.round.multiplier)} after ${state.round.safeReveals} safe tiles`,
      amount: profit
    });

    state.round.active = false;
    elements.gameMessage.textContent = completedBoard
      ? `Perfect board. You won ${formatMoney(payout)}.`
      : `Cashout complete. You won ${formatMoney(payout)}.`;

    updateStageProgress();
    renderAll();
  };

  const runSimulation = () => {
    const rounds = Math.min(5000, Math.max(10, Math.floor(Number(elements.simRounds.value))));
    const baseBet = Math.max(1, Math.floor(Number(elements.simBet.value)));
    const mines = Math.min(24, Math.max(1, Math.floor(Number(elements.simMines.value))));
    const safeTiles = Math.min(24 - mines, Math.max(1, Math.floor(Number(elements.simSafeTiles.value))));
    const system = elements.simSystem.value;

    let bank = 10000;
    let bet = baseBet;
    let wins = 0;
    let busts = 0;
    let peak = bank;
    let low = bank;

    for (let i = 0; i < rounds; i++) {
      if (bet > bank) {
        busts += 1;
        bet = baseBet;
        if (bank <= 0) break;
      }

      bank -= bet;
      const result = MinesEngine.simulateRound(25, mines, safeTiles);

      if (result.win) {
        wins += 1;
        bank += Math.floor(bet * result.multiplier);
        if (system === "press") bet = Math.min(baseBet * 5, Math.ceil(bet * 1.35));
        else bet = baseBet;
      } else {
        if (system === "recover") bet = Math.min(baseBet * 8, bet * 2);
        else bet = baseBet;
      }

      peak = Math.max(peak, bank);
      low = Math.min(low, bank);
    }

    elements.simulationResult.innerHTML = `
      <strong>Result after ${rounds} rounds</strong><br>
      Final bank: ${formatMoney(bank)}<br>
      Profit: ${formatMoney(bank - 10000)}<br>
      Win rate: ${((wins / rounds) * 100).toFixed(1)}%<br>
      Peak: ${formatMoney(peak)} | Lowest point: ${formatMoney(low)} | Bet failures: ${busts}
    `;
  };

  const bindEvents = () => {
    elements.startRoundButton.addEventListener("click", startRound);
    elements.cashoutButton.addEventListener("click", () => cashout(false));
    elements.mineInput.addEventListener("input", renderRound);
    elements.sizeSelect.addEventListener("change", () => {
      const max = Number(elements.sizeSelect.value) - 7;
      elements.mineInput.max = max;
      if (Number(elements.mineInput.value) > max) elements.mineInput.value = max;
      renderRound();
    });

    document.querySelectorAll("[data-bet]").forEach(button => {
      button.addEventListener("click", () => {
        elements.betInput.value = button.dataset.bet;
      });
    });

    document.getElementById("halfBetButton").addEventListener("click", () => {
      elements.betInput.value = Math.max(1, Math.floor(Number(elements.betInput.value) / 2));
    });

    document.getElementById("doubleBetButton").addEventListener("click", () => {
      elements.betInput.value = Math.floor(Number(elements.betInput.value) * 2);
    });

    elements.openBankButton.addEventListener("click", () => elements.bankModal.showModal());

    elements.newChallengeButton.addEventListener("click", () => {
      const balance = Math.max(50, Math.floor(Number(elements.newBalanceInput.value)));
      state.save = Save.reset(balance);
      state.round = null;
      elements.bankModal.close();
      elements.gameMessage.textContent = "New challenge started.";
      renderAll();
    });

    elements.resetAllButton.addEventListener("click", () => {
      const confirmed = window.confirm("Reset the entire save and start again?");
      if (!confirmed) return;
      state.save = Save.reset(1000);
      state.round = null;
      elements.gameMessage.textContent = "Everything has been reset.";
      renderAll();
    });

    elements.exportButton.addEventListener("click", () => Save.exportData(state.save));
    elements.runSimulationButton.addEventListener("click", runSimulation);
  };

  bindEvents();
  renderAll();
})();
