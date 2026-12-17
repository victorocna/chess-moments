const results = ['1-0', '0-1', '1/2-1/2', '*'];

/**
 * First token of the moves (move number or SAN), skipping comments and results.
 * Comments are encoded by now, so each one is a single token.
 *
 * @param {String} pgn Any PGN string
 * @returns {String} The token, or an empty string when there are no moves
 */
module.exports = (pgn) => {
  const isMove = (part) => {
    return part && !part.startsWith('{') && !results.includes(part);
  };

  return pgn.split('\n').join(' ').split(' ').find(isMove) || '';
};
