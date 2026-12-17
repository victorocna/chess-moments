const { Chess } = require('chessops/chess');
const { makeFen, parseFen } = require('chessops/fen');
const { makeSanAndPlay, parseSan } = require('chessops/san');

/**
 * Formats a chess move into a moment object.
 * @param {Object} move - The move object containing FEN and SAN.
 * @param {string} move.fen - The FEN string representing the position before the move.
 * @param {string} move.san - The SAN (Standard Algebraic Notation) string of the move.
 * @returns {Object} - The move's SAN with the FEN before and after it.
 */
const formatMoment = ({ fen, san }) => {
  const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();

  return {
    san: makeSanAndPlay(pos, parseSan(pos, san)),
    before: fen,
    after: makeFen(pos.toSetup()),
  };
};

module.exports = formatMoment;
