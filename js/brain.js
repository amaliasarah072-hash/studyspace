/**
 * STUDYSPACE - Brain Corner Mini Games Controller
 * 4 Playable Aesthetic Mini Games:
 * 1. Word Search: Interactive Drag-To-Select (mouse & touch drag), dynamic multi-theme pools, instant strikethrough & permanent cell highlight.
 * 2. Sudoku: Easy (Mudah), Medium (Sedang), Hard (Sulit) with numpad, erase, and hints.
 * 3. Memory Match: Easy (6 pairs), Medium (8 pairs), Hard (10 pairs) with 3D flip.
 * 4. Logic Puzzle (Tower of Study): Easy (3 books), Medium (4 books), Hard (5 books) with move validation.
 */

const WORD_SEARCH_POOLS = [
  { theme: 'Fokus & Belajar 📚', words: ['FOCUS', 'LEARN', 'STUDY', 'BRAIN', 'NOTES', 'GOAL'] },
  { theme: 'Kecerdasan & Logika 💡', words: ['SMART', 'GENIUS', 'LOGIC', 'THINK', 'SOLVE', 'MIND'] },
  { theme: 'Energi & Kebiasaan 🌱', words: ['ENERGY', 'HABIT', 'EFFORT', 'GROWTH', 'POWER', 'SKILL'] },
  { theme: 'Sains & Alam Semesta 🪐', words: ['PLANET', 'GALAXY', 'COMET', 'ORBIT', 'STAR', 'ATOM'] },
  { theme: 'Bahasa & Sastra 📖', words: ['POETRY', 'STORY', 'NOVEL', 'ESSAY', 'RHYME', 'DRAMA'] },
  { theme: 'Misteri & Teka-Teki 🔍', words: ['SEARCH', 'SECRET', 'RIDDLE', 'PUZZLE', 'QUEST', 'CLUE'] },
  { theme: 'Kreativitas & Seni 🎨', words: ['CREATE', 'DESIGN', 'VISION', 'SPARK', 'BEAUTY', 'COLOR'] }
];

class BrainCornerController {
  constructor() {
    this.activeGame = 'wordsearch';

    // 1. Word Search Drag State
    this.wsThemeIndex = 0;
    this.wsCurrentTheme = WORD_SEARCH_POOLS[0].theme;
    this.wsWords = [...WORD_SEARCH_POOLS[0].words];
    this.wsGridSize = 9;
    this.wsGrid = [];
    this.wsFoundWords = [];
    this.wsFoundCells = [];    // { r, c, word }
    this.wsSelectedCells = []; // [{ r, c }]
    this.isDragging = false;
    this.dragStart = null;
    this.dragCurrent = null;

    // 2. Sudoku State
    this.sudokuDifficulty = 'easy';
    this.sudokuBoard = [];
    this.sudokuInitial = [];
    this.sudokuSolution = [];
    this.sudokuSelectedCell = null;

    // 3. Memory Match State
    this.memoryDifficulty = 'medium'; // easy (6), medium (8), hard (10)
    this.memoryCards = [];
    this.flippedIndices = [];
    this.matchedPairs = 0;
    this.memoryTurns = 0;
    this.isMemoryLocked = false;

    // 4. Logic Puzzle State
    this.logicDifficulty = 'easy'; // easy (3), medium (4), hard (5)
    this.numDisks = 3;
    this.towers = [[], [], []];
    this.selectedTower = null;
    this.logicMoves = 0;

    // Global listener for pointerup and dragging to support true word search drag
    window.addEventListener('pointermove', (e) => this.onGridPointerMove(e));
    window.addEventListener('touchmove', (e) => {
      if (this.isDragging && e.touches && e.touches[0]) {
        this.onGridPointerMove(e.touches[0]);
      }
    }, { passive: true });
    window.addEventListener('pointerup', () => this.onWordSearchPointerUp());
    window.addEventListener('touchend', () => this.onWordSearchPointerUp());
  }

  setGame(gameId) {
    this.activeGame = gameId;
    window.soundEngine.playClick();
    this.render();
  }

  render() {
    document.querySelectorAll('.brain-game-tab').forEach(tab => {
      if (tab.dataset.game === this.activeGame) {
        tab.classList.add('bg-lavender-500', 'text-white', 'shadow-xs');
        tab.classList.remove('bg-white', 'text-slate-600');
      } else {
        tab.classList.remove('bg-lavender-500', 'text-white', 'shadow-xs');
        tab.classList.add('bg-white', 'text-slate-600');
      }
    });

    ['wordsearch', 'sudoku', 'memory', 'logic'].forEach(id => {
      const el = document.getElementById(`game-panel-${id}`);
      if (el) el.classList.toggle('hidden', id !== this.activeGame);
    });

    if (this.activeGame === 'wordsearch') {
      if (this.wsGrid.length === 0) this.initWordSearch();
      this.renderWordSearch();
    } else if (this.activeGame === 'sudoku') {
      if (this.sudokuBoard.length === 0) this.initSudoku(this.sudokuDifficulty);
      this.renderSudoku();
    } else if (this.activeGame === 'memory') {
      if (this.memoryCards.length === 0) this.initMemory(this.memoryDifficulty);
      this.renderMemory();
    } else if (this.activeGame === 'logic') {
      if (this.towers[0].length === 0 && this.towers[1].length === 0 && this.towers[2].length === 0) {
        this.initLogicPuzzle(this.logicDifficulty);
      }
      this.renderLogicPuzzle();
    }

    this.renderStats();
  }

  renderStats() {
    const data = window.store.userData;
    if (!data) return;
    const stats = data.brainCorner;

    const statsEl = document.getElementById('brain-stats-summary');
    if (statsEl) {
      const totalSudoku = (stats.sudokuWins.easy || 0) + (stats.sudokuWins.medium || 0) + (stats.sudokuWins.hard || 0);
      statsEl.innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div class="p-3 bg-lavender-50 rounded-2xl border border-lavender-200">
            <span class="text-xs text-muted font-medium">Total Dimainkan</span>
            <p class="text-lg font-bold text-lavender-800">${stats.totalGamesPlayed || 0}</p>
          </div>
          <div class="p-3 bg-sage-50 rounded-2xl border border-sage-200">
            <span class="text-xs text-muted font-medium">Sudoku Menang</span>
            <p class="text-lg font-bold text-sage-800">${totalSudoku}</p>
          </div>
          <div class="p-3 bg-pink-50 rounded-2xl border border-pink-200">
            <span class="text-xs text-muted font-medium">Memory Match</span>
            <p class="text-lg font-bold text-pink-800">${stats.memoryMatchWins || 0}</p>
          </div>
          <div class="p-3 bg-butter-50 rounded-2xl border border-butter-200">
            <span class="text-xs text-muted font-medium">Poin Diperoleh</span>
            <p class="text-lg font-bold text-amber-800">+${stats.totalPointsEarned || 0} SP</p>
          </div>
        </div>
      `;
    }
  }

  recordGameWin(gameName, spEarned) {
    const data = window.store.userData;
    if (!data) return;

    data.brainCorner.totalGamesPlayed += 1;
    data.brainCorner.totalPointsEarned += spEarned;

    data.brainCorner.history.unshift({
      game: gameName,
      date: new Date().toISOString(),
      spEarned
    });

    window.store.awardSP(spEarned, `Menang game ${gameName} di Brain Corner`, `brain_${gameName}_${Date.now()}`, 'game');
    window.store.updateQuestProgress('game', 1);

    if (data.brainCorner.totalGamesPlayed >= 3) {
      window.store.unlockAchievement('puzzle_lover');
    }

    const bc = data.brainCorner;
    const sudokuAny = (bc.sudokuWins.easy + bc.sudokuWins.medium + bc.sudokuWins.hard) > 0;
    if (bc.wordSearchWins > 0 && sudokuAny && bc.memoryMatchWins > 0 && bc.logicPuzzleWins > 0) {
      window.store.unlockAchievement('brain_champion');
    }

    window.soundEngine.playSuccess();
    if (window.confetti) {
      window.confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    }
    window.app.showToast(`Selamat! Kamu menyelesaikan ${gameName} (+${spEarned} SP) 🎉`, 'success');

    window.store.saveUserData();
    this.renderStats();
  }

  /* ========================================================
     1. WORD SEARCH WITH DRAG-TO-SELECT & INSTANT CHECK/STRIKE
  ======================================================== */
  initWordSearch(pickNextTheme = false) {
    if (pickNextTheme) {
      this.wsThemeIndex = (this.wsThemeIndex + 1) % WORD_SEARCH_POOLS.length;
    }
    const pool = WORD_SEARCH_POOLS[this.wsThemeIndex];
    this.wsCurrentTheme = pool.theme;
    this.wsWords = [...pool.words];

    this.wsFoundWords = [];
    this.wsFoundCells = [];
    this.wsSelectedCells = [];
    this.isDragging = false;
    this.dragStart = null;
    this.dragCurrent = null;

    const size = this.wsGridSize;
    this.wsGrid = Array(size).fill(null).map(() => Array(size).fill(''));

    // Place words in the grid (Horizontal, Vertical, or Diagonal)
    const words = [...this.wsWords];
    words.forEach(word => {
      let placed = false;
      let attempts = 0;
      while (!placed && attempts < 140) {
        attempts++;
        const dirChoice = Math.random();
        const dir = dirChoice < 0.45 ? 'H' : (dirChoice < 0.85 ? 'V' : 'D');
        const row = Math.floor(Math.random() * (dir === 'V' || dir === 'D' ? size - word.length : size));
        const col = Math.floor(Math.random() * (dir === 'H' || dir === 'D' ? size - word.length : size));

        let canPlace = true;
        for (let i = 0; i < word.length; i++) {
          const r = dir === 'V' ? row + i : (dir === 'D' ? row + i : row);
          const c = dir === 'H' ? col + i : (dir === 'D' ? col + i : col);
          if (this.wsGrid[r][c] !== '' && this.wsGrid[r][c] !== word[i]) {
            canPlace = false;
            break;
          }
        }

        if (canPlace) {
          for (let i = 0; i < word.length; i++) {
            const r = dir === 'V' ? row + i : (dir === 'D' ? row + i : row);
            const c = dir === 'H' ? col + i : (dir === 'D' ? col + i : col);
            this.wsGrid[r][c] = word[i];
          }
          placed = true;
        }
      }
    });

    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!this.wsGrid[r][c]) {
          this.wsGrid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
        }
      }
    }
  }

  renderWordSearch() {
    const gridEl = document.getElementById('ws-grid');
    const wordListEl = document.getElementById('ws-word-list');
    const themeTag = document.getElementById('ws-theme-tag');
    if (!gridEl || !wordListEl) return;

    if (themeTag) {
      themeTag.textContent = `Tema: ${this.wsCurrentTheme}`;
    }

    // Render word list with strikethrough & checkmark
    wordListEl.innerHTML = this.wsWords.map(w => {
      const isFound = this.wsFoundWords.includes(w);
      return `
        <span class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs ${
          isFound 
            ? 'bg-sage-200 text-sage-900 line-through border border-sage-300 opacity-80' 
            : 'bg-white text-slate-700 border border-cream-200'
        }">
          <span>${w}</span>
          ${isFound ? '<span class="text-sage-700 font-extrabold not-italic">✓</span>' : ''}
        </span>
      `;
    }).join('');

    // Render 9x9 grid
    gridEl.innerHTML = '';
    for (let r = 0; r < this.wsGridSize; r++) {
      for (let c = 0; c < this.wsGridSize; c++) {
        const isSelected = this.wsSelectedCells.some(cell => cell.r === r && cell.c === c);
        const isFound = this.wsFoundCells.some(cell => cell.r === r && cell.c === c);

        const cell = document.createElement('div');
        cell.className = `ws-cell select-none cursor-pointer border rounded-xl flex items-center justify-center font-bold text-sm sm:text-base aspect-square transition-all ${
          isSelected 
            ? 'bg-lavender-500 text-white shadow-md scale-105 border-lavender-600 z-10' 
            : isFound 
              ? 'bg-sage-200 text-sage-900 border-sage-300 font-black' 
              : 'bg-white text-slate-800 border-cream-200 hover:bg-lavender-50'
        }`;
        cell.textContent = this.wsGrid[r][c];
        cell.dataset.row = r;
        cell.dataset.col = c;

        // Pointer event bindings for seamless mouse & touch drag
        cell.onpointerdown = (e) => {
          e.preventDefault();
          this.onWordSearchPointerDown(r, c);
        };
        cell.onpointerenter = (e) => {
          if (this.isDragging) {
            this.onWordSearchPointerMove(r, c);
          }
        };

        gridEl.appendChild(cell);
      }
    }
  }

  onWordSearchPointerDown(r, c) {
    this.isDragging = true;
    this.dragStart = { r, c };
    this.dragCurrent = { r, c };
    this.wsSelectedCells = [{ r, c }];
    window.soundEngine.playClick();
    this.updateWordSearchGridHighlight();
  }

  onGridPointerMove(e) {
    if (!this.isDragging || !this.dragStart) return;

    // 1. Direct hit on cell via elementFromPoint
    let target = document.elementFromPoint(e.clientX, e.clientY);
    let cell = target ? target.closest('.ws-cell') : null;

    if (cell && cell.dataset.row !== undefined && cell.dataset.col !== undefined) {
      const r = parseInt(cell.dataset.row, 10);
      const c = parseInt(cell.dataset.col, 10);
      this.onWordSearchPointerMove(r, c);
      return;
    }

    // 2. Geometric fallback if dragging fast or slightly between cells
    const gridEl = document.getElementById('ws-grid');
    if (gridEl) {
      const rect = gridEl.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const colWidth = rect.width / this.wsGridSize;
        const rowHeight = rect.height / this.wsGridSize;
        const c = Math.floor((e.clientX - rect.left) / colWidth);
        const r = Math.floor((e.clientY - rect.top) / rowHeight);
        if (r >= 0 && r < this.wsGridSize && c >= 0 && c < this.wsGridSize) {
          this.onWordSearchPointerMove(r, c);
        }
      }
    }
  }

  onWordSearchPointerMove(r, c) {
    if (!this.isDragging || !this.dragStart) return;
    if (this.dragCurrent && this.dragCurrent.r === r && this.dragCurrent.c === c) return;

    this.dragCurrent = { r, c };
    const r1 = this.dragStart.r;
    const c1 = this.dragStart.c;
    const r2 = r;
    const c2 = c;
    const dr = r2 - r1;
    const dc = c2 - c1;
    const absR = Math.abs(dr);
    const absC = Math.abs(dc);
    const stepR = dr === 0 ? 0 : (dr > 0 ? 1 : -1);
    const stepC = dc === 0 ? 0 : (dc > 0 ? 1 : -1);

    const cells = [];
    if (absR === 0) {
      // Pure Horizontal line
      for (let col = c1; col !== c2 + stepC; col += stepC) {
        cells.push({ r: r1, c: col });
      }
    } else if (absC === 0) {
      // Pure Vertical line
      for (let row = r1; row !== r2 + stepR; row += stepR) {
        cells.push({ r: row, c: c1 });
      }
    } else if (absR === absC) {
      // Diagonal line
      for (let i = 0; i <= absR; i++) {
        cells.push({ r: r1 + i * stepR, c: c1 + i * stepC });
      }
    } else {
      // Snap to dominant straight axis
      if (absR > absC) {
        for (let row = r1; row !== r2 + stepR; row += stepR) {
          cells.push({ r: row, c: c1 });
        }
      } else {
        for (let col = c1; col !== c2 + stepC; col += stepC) {
          cells.push({ r: r1, c: col });
        }
      }
    }

    this.wsSelectedCells = cells;
    this.updateWordSearchGridHighlight();
  }

  updateWordSearchGridHighlight() {
    const gridEl = document.getElementById('ws-grid');
    if (!gridEl) return;

    const cells = gridEl.children;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const r = parseInt(cell.dataset.row);
      const c = parseInt(cell.dataset.col);

      const isSelected = this.wsSelectedCells.some(cellPos => cellPos.r === r && cellPos.c === c);
      const isFound = this.wsFoundCells.some(cellPos => cellPos.r === r && cellPos.c === c);

      if (isSelected) {
        cell.className = 'ws-cell select-none cursor-pointer border rounded-xl flex items-center justify-center font-bold text-sm sm:text-base aspect-square bg-lavender-500 text-white shadow-md scale-105 border-lavender-600 z-10';
      } else if (isFound) {
        cell.className = 'ws-cell select-none cursor-pointer border rounded-xl flex items-center justify-center font-bold text-sm sm:text-base aspect-square bg-sage-200 text-sage-900 border-sage-300 font-black';
      } else {
        cell.className = 'ws-cell select-none cursor-pointer border rounded-xl flex items-center justify-center font-bold text-sm sm:text-base aspect-square bg-white text-slate-800 border-cream-200 hover:bg-lavender-50';
      }
    }
  }

  onWordSearchPointerUp() {
    if (!this.isDragging) return;
    this.isDragging = false;

    if (this.wsSelectedCells.length >= 2) {
      const currentWord = this.wsSelectedCells.map(c => this.wsGrid[c.r][c.c]).join('');
      const reversedWord = currentWord.split('').reverse().join('');

      const matched = this.wsWords.find(w => w === currentWord || w === reversedWord);
      if (matched && !this.wsFoundWords.includes(matched)) {
        this.wsFoundWords.push(matched);

        // Permanently record found cell positions
        this.wsSelectedCells.forEach(cell => {
          if (!this.wsFoundCells.some(fc => fc.r === cell.r && fc.c === cell.c)) {
            this.wsFoundCells.push({ r: cell.r, c: cell.c, word: matched });
          }
        });

        window.soundEngine.playSuccess();
        window.app.showToast(`Kata "${matched}" berhasil ditemukan & dicoret! ✨`, 'success');

        if (this.wsFoundWords.length === this.wsWords.length) {
          window.store.userData.brainCorner.wordSearchWins += 1;
          window.store.unlockAchievement('word_hunter');
          this.recordGameWin(`Word Search (${this.wsCurrentTheme})`, 20);
        }
      }
    }

    this.wsSelectedCells = [];
    this.renderWordSearch();
  }

  resetWordSearch() {
    window.soundEngine.playClick();
    this.initWordSearch(true); // Pick next theme!
    this.renderWordSearch();
    window.app.showToast(`Kisi baru dimuat! ${this.wsCurrentTheme}`, 'info');
  }

  /* ========================================================
     2. SUDOKU WITH LEVEL SELECTOR (Mudah, Sedang, Sulit)
  ======================================================== */
  setSudokuDifficulty(diff) {
    window.soundEngine.playClick();
    this.initSudoku(diff);
    this.renderSudoku();
    const names = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' };
    window.app.showToast(`Tingkat Sudoku diubah ke: ${names[diff] || diff}`, 'info');
  }

  initSudoku(diff = 'easy') {
    this.sudokuDifficulty = diff;
    this.sudokuSelectedCell = null;

    const PUZZLES = {
      easy: {
        initial: [
          [5,3,0, 0,7,0, 0,0,0],
          [6,0,0, 1,9,5, 0,0,0],
          [0,9,8, 0,0,0, 0,6,0],
          [8,0,0, 0,6,0, 0,0,3],
          [4,0,0, 8,0,3, 0,0,1],
          [7,0,0, 0,2,0, 0,0,6],
          [0,6,0, 0,0,0, 2,8,0],
          [0,0,0, 4,1,9, 0,0,5],
          [0,0,0, 0,8,0, 0,7,9]
        ],
        solution: [
          [5,3,4, 6,7,8, 9,1,2],
          [6,7,2, 1,9,5, 3,4,8],
          [1,9,8, 3,4,2, 5,6,7],
          [8,5,9, 7,6,1, 4,2,3],
          [4,2,6, 8,5,3, 7,9,1],
          [7,1,3, 9,2,4, 8,5,6],
          [9,6,1, 5,3,7, 2,8,4],
          [2,8,7, 4,1,9, 6,3,5],
          [3,4,5, 2,8,6, 1,7,9]
        ]
      },
      medium: {
        initial: [
          [0,0,0, 6,0,0, 4,0,0],
          [7,0,0, 0,0,3, 6,0,0],
          [0,0,0, 0,9,1, 0,8,0],
          [0,0,0, 0,0,0, 0,0,0],
          [0,5,0, 1,8,0, 0,0,3],
          [0,0,0, 3,0,6, 0,4,5],
          [0,4,0, 2,0,0, 0,6,0],
          [9,0,3, 0,0,0, 0,0,0],
          [0,2,0, 0,0,0, 1,0,0]
        ],
        solution: [
          [5,8,1, 6,7,2, 4,3,9],
          [7,9,2, 8,4,3, 6,5,1],
          [3,6,4, 5,9,1, 7,8,2],
          [4,3,8, 9,5,7, 2,1,6],
          [2,5,6, 1,8,4, 9,7,3],
          [1,7,9, 3,2,6, 8,4,5],
          [8,4,5, 2,1,9, 3,6,7],
          [9,1,3, 7,6,8, 5,2,4],
          [6,2,7, 4,3,5, 1,9,8]
        ]
      },
      hard: {
        initial: [
          [0,2,0, 0,0,0, 0,0,0],
          [0,0,0, 6,0,0, 0,0,3],
          [0,7,4, 0,8,0, 0,0,0],
          [0,0,0, 0,0,3, 0,0,2],
          [0,8,0, 0,4,0, 0,1,0],
          [6,0,0, 5,0,0, 0,0,0],
          [0,0,0, 0,1,0, 7,8,0],
          [5,0,0, 0,0,9, 0,0,0],
          [0,0,0, 0,0,0, 0,4,0]
        ],
        solution: [
          [1,2,6, 4,3,7, 9,5,8],
          [8,9,5, 6,2,1, 4,7,3],
          [3,7,4, 9,8,5, 1,2,6],
          [4,5,7, 1,9,3, 8,6,2],
          [9,8,3, 2,4,6, 5,1,7],
          [6,1,2, 5,7,8, 3,9,4],
          [2,6,9, 3,1,4, 7,8,5],
          [5,4,8, 7,6,9, 2,3,1],
          [7,3,1, 8,5,2, 6,4,9]
        ]
      }
    };

    const chosen = PUZZLES[diff] || PUZZLES.easy;
    this.sudokuInitial = chosen.initial.map(row => [...row]);
    this.sudokuSolution = chosen.solution.map(row => [...row]);
    this.sudokuBoard = chosen.initial.map(row => [...row]);
  }

  renderSudoku() {
    const gridEl = document.getElementById('sudoku-grid');
    if (!gridEl) return;

    // Update difficulty buttons active state
    ['easy', 'medium', 'hard'].forEach(d => {
      const btn = document.getElementById(`sudoku-diff-${d}`);
      if (btn) {
        if (d === this.sudokuDifficulty) {
          btn.className = 'px-3 py-1 rounded-lg font-bold bg-white text-lavender-800 shadow-2xs';
        } else {
          btn.className = 'px-3 py-1 rounded-lg font-semibold text-slate-600 hover:bg-white';
        }
      }
    });

    gridEl.innerHTML = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = this.sudokuBoard[r][c];
        const isGiven = this.sudokuInitial[r][c] !== 0;
        const isSelected = this.sudokuSelectedCell && this.sudokuSelectedCell.r === r && this.sudokuSelectedCell.c === c;

        const cell = document.createElement('div');
        cell.className = `sudoku-cell ${isGiven ? 'bg-slate-100 font-extrabold text-slate-800' : 'bg-white font-bold text-lavender-700'} ${isSelected ? 'selected' : ''}`;

        // Subgrid border styling
        if ((c + 1) % 3 === 0 && c !== 8) cell.style.borderRight = '2px solid #94A3B8';
        if ((r + 1) % 3 === 0 && r !== 8) cell.style.borderBottom = '2px solid #94A3B8';

        cell.textContent = val !== 0 ? val : '';
        cell.onclick = () => {
          window.soundEngine.playClick();
          this.sudokuSelectedCell = { r, c };
          this.renderSudoku();
        };

        gridEl.appendChild(cell);
      }
    }
  }

  inputSudokuNumber(num) {
    if (!this.sudokuSelectedCell) {
      window.app.showToast('Pilih salah satu kotak di papan Sudoku terlebih dahulu', 'info');
      return;
    }
    const { r, c } = this.sudokuSelectedCell;
    if (this.sudokuInitial[r][c] !== 0) {
      window.app.showToast('Angka awal dari soal tidak dapat diubah!', 'warning');
      return;
    }

    this.sudokuBoard[r][c] = num;
    window.soundEngine.playClick();
    this.renderSudoku();

    // Check if fully solved
    let isFull = true;
    let isCorrect = true;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (this.sudokuBoard[row][col] === 0) isFull = false;
        if (this.sudokuBoard[row][col] !== this.sudokuSolution[row][col]) isCorrect = false;
      }
    }

    if (isFull) {
      if (isCorrect) {
        const reward = this.sudokuDifficulty === 'hard' ? 35 : (this.sudokuDifficulty === 'medium' ? 25 : 15);
        window.store.userData.brainCorner.sudokuWins[this.sudokuDifficulty] += 1;
        window.store.unlockAchievement('sharp_mind');
        this.recordGameWin(`Sudoku (${this.sudokuDifficulty.toUpperCase()})`, reward);
      } else {
        window.app.showToast('Ada beberapa angka yang belum cocok. Periksa kembali baris atau kolommu!', 'warning');
      }
    }
  }

  sudokuHint() {
    if (!this.sudokuSelectedCell) {
      window.app.showToast('Pilih kotak kosong terlebih dahulu untuk mendapatkan petunjuk', 'info');
      return;
    }
    const { r, c } = this.sudokuSelectedCell;
    if (this.sudokuInitial[r][c] !== 0) return;

    this.sudokuBoard[r][c] = this.sudokuSolution[r][c];
    window.soundEngine.playSuccess();
    window.app.showToast('Petunjuk angka terisi! 💡', 'info');
    this.renderSudoku();
  }

  /* ========================================================
     3. MEMORY MATCH WITH LEVEL SELECTOR (6, 8, 10 PASANG)
  ======================================================== */
  setMemoryDifficulty(diff) {
    window.soundEngine.playClick();
    this.memoryDifficulty = diff;
    this.initMemory(diff);
    this.renderMemory();
    const labels = { easy: 'Mudah (6 Pasang)', medium: 'Sedang (8 Pasang)', hard: 'Sulit (10 Pasang)' };
    window.app.showToast(`Tingkat Memory Match: ${labels[diff] || diff}`, 'info');
  }

  initMemory(diff = 'medium') {
    this.memoryDifficulty = diff;
    const allIcons = ['📚', '☕', '⏳', '🎓', '✏️', '💡', '💻', '🎨', '🌸', '🏆', '🎧', '🎯'];
    const pairCount = diff === 'easy' ? 6 : (diff === 'hard' ? 10 : 8);

    const icons = allIcons.slice(0, pairCount);
    const cards = [...icons, ...icons];

    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    this.memoryCards = cards.map((icon, id) => ({
      id,
      icon,
      isFlipped: false,
      isMatched: false
    }));

    this.flippedIndices = [];
    this.matchedPairs = 0;
    this.memoryTurns = 0;
    this.isMemoryLocked = false;
  }

  renderMemory() {
    const gridEl = document.getElementById('memory-grid');
    const turnsEl = document.getElementById('memory-turns-count');
    const pairsEl = document.getElementById('memory-pairs-count');

    // Update difficulty button active highlights
    ['easy', 'medium', 'hard'].forEach(d => {
      const btn = document.getElementById(`memory-diff-${d}`);
      if (btn) {
        if (d === this.memoryDifficulty) {
          btn.className = 'px-2.5 py-1 rounded-lg font-bold bg-white text-lavender-800 shadow-2xs';
        } else {
          btn.className = 'px-2.5 py-1 rounded-lg font-semibold text-slate-600 hover:bg-white';
        }
      }
    });

    const targetPairs = this.memoryDifficulty === 'easy' ? 6 : (this.memoryDifficulty === 'hard' ? 10 : 8);
    if (turnsEl) turnsEl.textContent = this.memoryTurns;
    if (pairsEl) pairsEl.textContent = `${this.matchedPairs} / ${targetPairs}`;
    if (!gridEl) return;

    // Adjust grid columns: 4 cols for 12 and 16 cards, 5 cols for 20 cards
    if (this.memoryDifficulty === 'hard') {
      gridEl.className = 'grid grid-cols-4 sm:grid-cols-5 gap-3 max-w-lg mx-auto p-4 bg-cream-50 rounded-2xl border border-cream-200';
    } else {
      gridEl.className = 'grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-md mx-auto p-4 bg-cream-50 rounded-2xl border border-cream-200';
    }

    gridEl.innerHTML = this.memoryCards.map((card, idx) => `
      <div 
        class="memory-card aspect-square ${card.isFlipped || card.isMatched ? 'flipped' : ''}" 
        onclick="window.brainCornerController.flipMemoryCard(${idx})">
        <div class="memory-card-inner shadow-sm">
          <div class="memory-card-front flex items-center justify-center text-xl text-lavender-500 font-bold">
            ★
          </div>
          <div class="memory-card-back flex items-center justify-center text-2xl sm:text-3xl ${card.isMatched ? 'bg-sage-100 border-sage-400' : 'bg-white'}">
            ${card.icon}
          </div>
        </div>
      </div>
    `).join('');
  }

  flipMemoryCard(idx) {
    if (this.isMemoryLocked) return;
    const card = this.memoryCards[idx];
    if (card.isFlipped || card.isMatched) return;

    window.soundEngine.playClick();
    card.isFlipped = true;
    this.flippedIndices.push(idx);
    this.renderMemory();

    if (this.flippedIndices.length === 2) {
      this.memoryTurns++;
      const [i1, i2] = this.flippedIndices;
      const c1 = this.memoryCards[i1];
      const c2 = this.memoryCards[i2];

      if (c1.icon === c2.icon) {
        c1.isMatched = true;
        c2.isMatched = true;
        this.matchedPairs++;
        this.flippedIndices = [];
        window.soundEngine.playSuccess();

        const targetPairs = this.memoryDifficulty === 'easy' ? 6 : (this.memoryDifficulty === 'hard' ? 10 : 8);
        if (this.matchedPairs === targetPairs) {
          window.store.userData.brainCorner.memoryMatchWins += 1;
          const reward = this.memoryDifficulty === 'hard' ? 25 : (this.memoryDifficulty === 'medium' ? 15 : 10);
          this.recordGameWin(`Memory Match (${this.memoryDifficulty.toUpperCase()})`, reward);
        }
      } else {
        this.isMemoryLocked = true;
        setTimeout(() => {
          c1.isFlipped = false;
          c2.isFlipped = false;
          this.flippedIndices = [];
          this.isMemoryLocked = false;
          this.renderMemory();
        }, 850);
      }
    }
  }

  resetMemory() {
    this.initMemory(this.memoryDifficulty);
    this.renderMemory();
  }

  /* ========================================================
     4. LOGIC PUZZLE WITH LEVEL SELECTOR (3, 4, 5 BUKU)
  ======================================================== */
  setLogicDifficulty(diff) {
    window.soundEngine.playClick();
    this.logicDifficulty = diff;
    this.initLogicPuzzle(diff);
    this.renderLogicPuzzle();
    const labels = { easy: 'Mudah (3 Buku)', medium: 'Sedang (4 Buku)', hard: 'Sulit (5 Buku)' };
    window.app.showToast(`Tingkat Logic Puzzle: ${labels[diff] || diff}`, 'info');
  }

  initLogicPuzzle(diff = 'easy') {
    this.logicDifficulty = diff;
    this.numDisks = diff === 'easy' ? 3 : (diff === 'hard' ? 5 : 4);

    const initialStack = [];
    for (let i = this.numDisks; i >= 1; i--) {
      initialStack.push(i);
    }

    this.towers = [initialStack, [], []];
    this.selectedTower = null;
    this.logicMoves = 0;
  }

  renderLogicPuzzle() {
    const container = document.getElementById('logic-towers-container');
    const movesEl = document.getElementById('logic-moves-count');

    // Update difficulty button active highlights and badge
    const badgeEl = document.getElementById('logic-diff-badge');
    const targetEl = document.getElementById('logic-target-moves');
    const targetMoves = this.logicDifficulty === 'easy' ? 7 : (this.logicDifficulty === 'hard' ? 31 : 15);
    const badgeLabel = this.logicDifficulty === 'easy' ? 'Mudah (3 Buku)' : (this.logicDifficulty === 'hard' ? 'Sulit (5 Buku)' : 'Sedang (4 Buku)');

    if (badgeEl) badgeEl.textContent = badgeLabel;
    if (targetEl) targetEl.textContent = `${targetMoves} Langkah`;

    ['easy', 'medium', 'hard'].forEach(d => {
      const btn = document.getElementById(`logic-diff-${d}`);
      if (btn) {
        if (d === this.logicDifficulty) {
          btn.className = 'px-3 py-1 rounded-lg font-bold bg-white text-lavender-800 shadow-2xs';
        } else {
          btn.className = 'px-3 py-1 rounded-lg font-semibold text-slate-600 hover:bg-white';
        }
      }
    });

    if (movesEl) movesEl.textContent = this.logicMoves;
    if (!container) return;

    const deskNames = ['Meja A (Awal)', 'Meja B (Bantuan)', 'Meja C (Tujuan ✨)'];
    const colors = {
      1: 'bg-pink-300 border-pink-400 text-pink-900',
      2: 'bg-lavender-300 border-lavender-400 text-lavender-900',
      3: 'bg-sage-300 border-sage-400 text-sage-900',
      4: 'bg-butter-300 border-butter-400 text-amber-900',
      5: 'bg-sky-300 border-sky-400 text-sky-900'
    };
    const widths = {
      1: 'w-16 sm:w-20',
      2: 'w-24 sm:w-28',
      3: 'w-32 sm:w-36',
      4: 'w-38 sm:w-44',
      5: 'w-44 sm:w-52'
    };

    container.innerHTML = this.towers.map((tower, tIdx) => {
      const isSelected = this.selectedTower === tIdx;

      return `
        <div 
          onclick="window.brainCornerController.onTowerClick(${tIdx})"
          class="flex flex-col items-center justify-end h-64 p-3 rounded-2xl border-2 transition-all cursor-pointer relative ${
            isSelected 
              ? 'border-lavender-500 bg-lavender-50/80 shadow-md ring-2 ring-lavender-300' 
              : 'border-cream-300 bg-white hover:bg-slate-50'
          }">
          <!-- Pillar -->
          <div class="w-3.5 h-44 bg-stone-300 rounded-t-lg absolute bottom-8 z-0"></div>

          <!-- Books Stack -->
          <div class="flex flex-col-reverse items-center gap-1.5 z-10 w-full mb-3">
            ${tower.map(disk => `
              <div class="${widths[disk]} h-7 rounded-lg border-2 ${colors[disk]} flex items-center justify-center text-[11px] sm:text-xs font-bold shadow-xs select-none truncate">
                📖 Buku ${disk}
              </div>
            `).join('')}
          </div>

          <!-- Table Base -->
          <div class="w-full h-4 bg-stone-400 rounded-md z-10"></div>
          <span class="text-[11px] sm:text-xs font-bold text-slate-700 mt-2">${deskNames[tIdx]}</span>
        </div>
      `;
    }).join('');
  }

  onTowerClick(tIdx) {
    window.soundEngine.playClick();

    if (this.selectedTower === null) {
      if (this.towers[tIdx].length === 0) {
        window.app.showToast('Meja ini kosong! Pilih meja yang memiliki tumpukan buku.', 'info');
        return;
      }
      this.selectedTower = tIdx;
      this.renderLogicPuzzle();
    } else {
      const fromIdx = this.selectedTower;
      const toIdx = tIdx;

      if (fromIdx === toIdx) {
        this.selectedTower = null;
        this.renderLogicPuzzle();
        return;
      }

      const fromStack = this.towers[fromIdx];
      const toStack = this.towers[toIdx];
      const movingDisk = fromStack[fromStack.length - 1];
      const topTargetDisk = toStack[toStack.length - 1];

      if (topTargetDisk && movingDisk > topTargetDisk) {
        window.app.showToast('Buku yang lebih besar tidak boleh ditaruh di atas buku yang lebih kecil!', 'warning');
        this.selectedTower = null;
        this.renderLogicPuzzle();
        return;
      }

      fromStack.pop();
      toStack.push(movingDisk);
      this.logicMoves++;
      this.selectedTower = null;

      // Win condition: all disks moved to Desk C (index 2)
      if (this.towers[2].length === this.numDisks) {
        window.store.userData.brainCorner.logicPuzzleWins += 1;
        window.store.unlockAchievement('logic_master');
        const reward = this.logicDifficulty === 'hard' ? 40 : (this.logicDifficulty === 'medium' ? 25 : 15);
        this.recordGameWin(`Logic Puzzle (${this.logicDifficulty.toUpperCase()})`, reward);
      }

      this.renderLogicPuzzle();
    }
  }

  resetLogicPuzzle() {
    this.initLogicPuzzle(this.logicDifficulty);
    this.renderLogicPuzzle();
  }
}

window.brainCornerController = new BrainCornerController();
