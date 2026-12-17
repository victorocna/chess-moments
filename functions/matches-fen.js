const firstMove = require('./first-move');

/**
 * Checks the first move in the PGN string to match the FEN
 *
 * @param {String} pgn Any PGN string
 * @param {String} fen Any FEN string
 */
module.exports = (pgn, fen) => {
  const fenParts = fen.split(' ');
  const fenNextColor = fenParts[1];
  const fenMoveCount = fenParts[5];

  // comments before the first move are skipped, e.g. after a variation closes
  const pgnParts = firstMove(pgn);
  const pgnNextColor = pgnParts.includes('...') ? 'b' : 'w';
  const pgnMoveCount = pgnParts.split('.')[0];

  return fenNextColor === pgnNextColor && fenMoveCount === pgnMoveCount;
};
