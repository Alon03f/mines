const MinesEngine = (() => {
  const houseEdge = 0.96;

  const shuffle = array => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const createRound = (size, mines, bet) => {
    const cells = Array.from({ length: size }, (_, index) => ({
      index,
      mine: false,
      revealed: false
    }));

    shuffle([...Array(size).keys()])
      .slice(0, mines)
      .forEach(index => {
        cells[index].mine = true;
      });

    return {
      size,
      mines,
      bet,
      cells,
      active: true,
      safeReveals: 0,
      multiplier: 1
    };
  };

  const calculateMultiplier = (size, mines, safeReveals) => {
    if (safeReveals <= 0) return 1;

    let probability = 1;
    for (let i = 0; i < safeReveals; i++) {
      probability *= (size - mines - i) / (size - i);
    }

    return Math.max(1, (1 / probability) * houseEdge);
  };

  const reveal = (round, index) => {
    const cell = round.cells[index];

    if (!round.active || !cell || cell.revealed) {
      return { status: "ignored", round };
    }

    cell.revealed = true;

    if (cell.mine) {
      round.active = false;
      return { status: "mine", round };
    }

    round.safeReveals += 1;
    round.multiplier = calculateMultiplier(round.size, round.mines, round.safeReveals);

    const safeTotal = round.size - round.mines;
    if (round.safeReveals >= safeTotal) {
      round.active = false;
      return { status: "complete", round };
    }

    return { status: "safe", round };
  };

  const simulateRound = (size, mines, safeTarget) => {
    const round = createRound(size, mines, 1);
    const picks = shuffle([...Array(size).keys()]);

    for (let i = 0; i < Math.min(safeTarget, picks.length); i++) {
      const result = reveal(round, picks[i]);
      if (result.status === "mine") return { win: false, multiplier: 0 };
      if (result.status === "complete") return { win: true, multiplier: round.multiplier };
    }

    return { win: true, multiplier: round.multiplier };
  };

  return { createRound, reveal, calculateMultiplier, simulateRound };
})();
