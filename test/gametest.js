'use strict';
/* jshint mocha: true */

const assert = require('assert').strict;
const Game = require('../lib/game');
const Player = require('../lib/player');
const State = require('../lib/state');

describe('Game', function() {
	it('should relay events from the active player only and clear hints on a move', async function() {
		const initial = new State();
		const first = new Player();
		const second = new Player();
		const game = new Game(initial, first, second);
		const events = [];

		game.on('thinking', (msg, player) => events.push([msg, player]));
		game.on('highlight', (cols, player) => events.push([cols, player]));
		game.on('state', state => events.push(state));

		second.emit('thinking', 'too early');
		second.emit('highlight', [1]);
		first.emit('thinking', 'ready');
		first.emit('highlight', [3]);
		assert.deepStrictEqual(events, [['ready', first], [[3], first]]);
		assert.deepStrictEqual(game.thoughts, ['ready']);
		assert.deepStrictEqual(game.highlight, [3]);

		first.getPlay = state => {
			assert.strictEqual(state, initial);
			return Promise.resolve(3);
		};
		const next = await game.play();
		assert.deepStrictEqual(initial.moves, []);
		assert.deepStrictEqual(next.moves, [3]);
		assert.strictEqual(game.state, next);
		assert.strictEqual(game.nextPlayer, second);
		assert.strictEqual(events[2], next);
		assert.deepStrictEqual(game.thoughts, []);
		assert.deepStrictEqual(game.highlight, []);

		first.emit('thinking', 'too late');
		second.emit('thinking', 'my turn');
		assert.deepStrictEqual(events.slice(3), [['my turn', second]]);
	});

	it('should keep the current turn if a player rejects the move', async function() {
		const initial = new State();
		const first = new Player();
		const game = new Game(initial, first, new Player());
		first.getPlay = () => Promise.reject(new Error('cancelled'));
		game.on('state', () => assert.fail('unexpected state change'));

		await assert.rejects(game.play(), /cancelled/);
		assert.strictEqual(game.state, initial);
		assert.strictEqual(game.nextPlayer, first);
	});

	it('should refuse to play after a win', function() {
		const game = new Game(State.parse('1212121'), new Player(), new Player());
		assert.throws(() => game.play(), /Game continuing/);
	});
});
