'use strict';
/* jshint mocha: true */

const assert = require('assert').strict;
const View = require('../lib/view');

function terminal() {
	function write(text) {
		write.output += text;
		return write;
	}
	write.output = '';
	write.brightRed = write.brightBlue = write;
	write.moveTo = () => write;
	return write;
}

describe('View', function() {
	it('should show the current player and their thoughts', function() {
		const term = terminal();
		const view = new View(term);
		const player = {name: 'Ada'};
		let erased = false;
		term.eraseDisplayBelow = () => { erased = true; };

		view.renderNextPlayer({player1: player, nextPlayer: player, thoughts: ['one', 'two']});
		assert.strictEqual(term.output, "Player 1 - Ada's turn:\none\ntwo");
		assert.strictEqual(erased, true);
	});

	it('should not announce a result before the game is over', function() {
		const term = terminal();
		const view = new View(term);
		assert.throws(() => view.renderWinner({state: {gameover: false}}), assert.AssertionError);
		assert.strictEqual(term.output, '');
	});

	[1, 2, false].forEach(winner => {
		const result = winner ? 'Winner is: Player ' + winner + '\n' : 'Draw';
		it('should report ' + (winner ? 'a win for player ' + winner : 'a draw'), function() {
			const term = terminal();
			const view = new View(term);
			view.renderWinner({state: {gameover: winner || true, winner}});
			assert.strictEqual(term.output, 'Game Over.\n\n' + result);
		});
	});
});
