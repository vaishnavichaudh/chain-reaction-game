import React from 'react';
import './GameBoard.css';

function GameBoard({ board, onMove, currentPlayer }) {
  if (!board || !board.length) {
    return <div>Loading board...</div>;
  }

  const handleCellClick = (row, col) => {
    onMove(row, col);
  };

  const getPlayerColor = (owner) => {
    const colors = {
      '1': '#FF6B6B',
      '2': '#4ECDC4',
      '3': '#FFE66D',
      '4': '#95E1D3',
      '5': '#F38181',
      '6': '#AA96DA',
      '7': '#FCBAD3',
      '8': '#A8D8EA'
    };
    return colors[owner] || '#FFF';
  };

  return (
    <div className="game-board">
      {board.map((row, rowIdx) => (
        <div key={rowIdx} className="board-row">
          {row.map((cell, colIdx) => (
            <div
              key={`${rowIdx}-${colIdx}`}
              className="board-cell"
              onClick={() => handleCellClick(rowIdx, colIdx)}
              style={{
                backgroundColor: cell.owner ? getPlayerColor(cell.owner) : '#f0f0f0',
                opacity: cell.owner ? 0.8 : 0.3,
                cursor: 'pointer'
              }}
            >
              {cell.atoms > 0 && (
                <div className="atom-count">{cell.atoms}</div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default GameBoard;