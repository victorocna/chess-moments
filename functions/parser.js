const { Chess, castlingSide } = require('chessops/chess');
const { makeFen, parseFen } = require('chessops/fen');
const { parsePgn } = require('chessops/pgn');
const { makeSanAndPlay, parseSan } = require('chessops/san');
const { kingCastlesTo, makeSquare } = require('chessops/util');
const { initial } = require('./fen');
const pgn = require('./pgn');
const moment = require('./moment');
const glyphs = require('../constants/glyphs');

// NAGs $1 to $6, also written as move suffixes
const suffixes = ['!', '?', '!!', '??', '!?', '?!'];

module.exports = (moves, fen = initial, depth = 1, headers = null) => {
  // chessops skips unknown text, so reject what it would misread ("Sf3" as f3)
  // ponytail: character check only, a stray word of letters a-h ("bad") still
  // slips through; check every token against SAN if that ever matters
  const movetext = moves.replace(/{[^}]*}|\[.*\]|;.*/g, ''); // no comments, headers
  if (/[^\s\da-hNBRQKOx+#=!?$*./-]/.test(movetext)) {
    throw new Error(`Unreadable moves in PGN: ${movetext}`);
  }

  // CRLF line breaks left in comments become spaces
  const game = parsePgn(pgn.build(moves, fen).replace(/\r+/g, ' '))[0];
  // always standard chess, whatever the headers say; throws if FEN is invalid
  const pos = Chess.fromSetup(parseFen(fen || initial).unwrap()).unwrap();

  // First moment does not have a move
  const first = moment.build({
    depth,
    comment: game.comments?.join(' '),
    fen: makeFen(pos.toSetup()),
    headers,
  });

  const moments = [];
  for (const node of game.moves.mainline()) {
    const move = parseSan(pos, node.san);
    if (!move) {
      throw new Error(`Invalid move in PGN: ${node.san}`);
    }

    // chessops castles king-takes-rook, moments use the king's destination
    const side = castlingSide(pos, move);
    const to = side ? kingCastlesTo(pos.turn, side) : move.to;
    const san = makeSanAndPlay(pos, move); // pos is now after the move
    const nags = node.nags || [];

    moments.push(
      moment.build({
        depth,
        move: san,
        from: makeSquare(move.from),
        to: makeSquare(to),
        comment: node.comments?.join(' '),
        suffix: nags.map((nag) => suffixes[nag - 1]).find(Boolean),
        glyph: nags.map((nag) => `$${nag}`).find((key) => key in glyphs),
        fen: makeFen(pos.toSetup()),
      })
    );
  }

  // finally, add the first chess "moment" when needed
  // (fen is empty only when the previous FEN of a variation was not found)
  if (fen || first.comment || first.shapes) {
    moments.unshift(first);
  }

  return moments;
};
