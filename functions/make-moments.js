const { parsePgn } = require('chessops/pgn');
const fen = require('./fen');
const parser = require('./parser');
const pgn = require('./pgn');
const split = require('./split');

const make = (sloppyPgn) => {
  // when PGN is empty, create a default one without moves (initial FEN)
  const normalizedPgn = pgn.normalize(sloppyPgn) || '*';

  // check headers for existing FEN, moves are validated by the parser
  const [game, ...otherGames] = parsePgn(normalizedPgn);
  if (otherGames.length) {
    throw new Error('Only one game per PGN is supported');
  }
  const headers = Object.fromEntries(game.headers);

  const store = {
    fen: fen.normalize(headers.FEN || headers.fen) || fen.initial, // current FEN
    depth: 1, // current depth
  };

  const history = new Map();
  const variations = split(normalizedPgn).map(({ moves, depth }, index) => {
    // find previous FEN
    if (history.get(store.depth)) {
      store.fen = fen.previous(history, moves, depth, store.depth);
    }
    store.depth = depth;

    // parse current moves with the computed FEN
    // only pass headers to the first move
    const moments = parser(
      moves,
      store.fen,
      depth,
      index === 0 ? headers : null
    );

    // set history for the current depth
    history.set(depth, fen.history(moments, history, depth));

    return moments;
  });

  return variations;
};

module.exports = make;
