const Save = (() => {
  const key = "vault-mines-save-v1";

  const defaultState = () => ({
    balance: 1000,
    startingBalance: 1000,
    level: 1,
    stage: 0,
    bestCashout: 0,
    bestMultiplier: 1,
    currentStreak: 0,
    bestStreak: 0,
    rounds: 0,
    wins: 0,
    losses: 0,
    wagered: 0,
    profit: 0,
    safeTiles: 0,
    completedChallenges: [],
    history: [],
    missions: {
      safeTiles: 0,
      cashouts: 0,
      highRiskWins: 0
    }
  });

  const load = () => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch (error) {
      return defaultState();
    }
  };

  const save = state => {
    localStorage.setItem(key, JSON.stringify(state));
  };

  const reset = balance => {
    const state = defaultState();
    state.balance = balance || 1000;
    state.startingBalance = state.balance;
    save(state);
    return state;
  };

  const exportData = state => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vault-mines-save.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return { load, save, reset, exportData };
})();
