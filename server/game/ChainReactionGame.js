class ChainReactionGame {
  constructor(rows = 6, cols = 9, playerCount = 2) {
    this.rows = rows;
    this.cols = cols;
    this.playerCount = playerCount;
    this.board = this.initializeBoard();
    this.scores = {};
    this.gameActive = true;
  }

  initializeBoard() {
    const board = [];
    for (let i = 0; i < this.rows; i++) {
      const row = [];
      for (let j = 0; j < this.cols; j++) {
        row.push({
          atoms: 0,
          owner: null
        });
      }
      board.push(row);
    }
    return board;
  }

  getCriticalMass(row, col) {
    const isCorner = (row === 0 || row === this.rows - 1) && (col === 0 || col === this.cols - 1);
    const isEdge = (row === 0 || row === this.rows - 1) || (col === 0 || col === this.cols - 1);
    
    if (isCorner) return 2;
    if (isEdge) return 3;
    return 4;
  }

  getNeighbors(row, col) {
    const neighbors = [];
    const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    
    for (const [dr, dc] of directions) {
      const newRow = row + dr;
      const newCol = col + dc;
      
      if (newRow >= 0 && newRow < this.rows && newCol >= 0 && newCol < this.cols) {
        neighbors.push({ row: newRow, col: newCol });
      }
    }
    return neighbors;
  }

  placeAtom(row, col, playerId) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      return false;
    }

    this.board[row][col].atoms++;
    this.board[row][col].owner = playerId;

    this.checkExplosion(row, col, playerId);
    return true;
  }

  checkExplosion(row, col, playerId) {
    const criticalMass = this.getCriticalMass(row, col);
    
    if (this.board[row][col].atoms >= criticalMass) {
      this.explode(row, col, playerId);
    }
  }

  explode(row, col, playerId) {
    const cell = this.board[row][col];
    const neighbors = this.getNeighbors(row, col);
    const atomsPerNeighbor = Math.floor(cell.atoms / neighbors.length);
    const remainingAtoms = cell.atoms % neighbors.length;

    // Clear current cell
    this.board[row][col].atoms = 0;
    this.board[row][col].owner = null;

    const explosionQueue = [];

    // Distribute atoms to neighbors
    for (let i = 0; i < neighbors.length; i++) {
      const neighbor = neighbors[i];
      const atomsToAdd = atomsPerNeighbor + (i < remainingAtoms ? 1 : 0);
      
      this.board[neighbor.row][neighbor.col].atoms += atomsToAdd;
      this.board[neighbor.row][neighbor.col].owner = playerId;
      
      explosionQueue.push(neighbor);
    }

    // Process chain reactions
    while (explosionQueue.length > 0) {
      const { row: r, col: c } = explosionQueue.shift();
      const criticalMass = this.getCriticalMass(r, c);
      
      if (this.board[r][c].atoms >= criticalMass) {
        const cellOwner = this.board[r][c].owner;
        const explodingNeighbors = this.getNeighbors(r, c);
        const explodeAtomsPerNeighbor = Math.floor(this.board[r][c].atoms / explodingNeighbors.length);
        const explodeRemainingAtoms = this.board[r][c].atoms % explodingNeighbors.length;

        this.board[r][c].atoms = 0;
        this.board[r][c].owner = null;

        for (let i = 0; i < explodingNeighbors.length; i++) {
          const neighbor = explodingNeighbors[i];
          const atomsToAdd = explodeAtomsPerNeighbor + (i < explodeRemainingAtoms ? 1 : 0);
          
          this.board[neighbor.row][neighbor.col].atoms += atomsToAdd;
          this.board[neighbor.row][neighbor.col].owner = cellOwner;
          
          if (!explosionQueue.some(q => q.row === neighbor.row && q.col === neighbor.col)) {
            explosionQueue.push(neighbor);
          }
        }
      }
    }
  }

  getGameState() {
    return {
      board: this.board,
      scores: this.calculateScores(),
      gameActive: this.gameActive
    };
  }

  calculateScores() {
    const scores = {};
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        const owner = this.board[i][j].owner;
        if (owner) {
          scores[owner] = (scores[owner] || 0) + this.board[i][j].atoms;
        }
      }
    }
    return scores;
  }

  getWinner() {
    const scores = this.calculateScores();
    let maxScore = 0;
    let winner = null;
    
    for (const [playerId, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        winner = playerId;
      }
    }
    
    return winner;
  }
}

module.exports = ChainReactionGame;