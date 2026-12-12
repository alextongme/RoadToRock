'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { loadScript } = require('./load-script.js');

const page = loadScript();
const { shuffle, normalizeAnswer, checkAnswer, getDisplayName } = page;

// Values built inside the vm sandbox have that sandbox's Array prototype, so
// deepStrictEqual needs them copied into plain arrays first.
const plain = (value) => JSON.parse(JSON.stringify(value));

describe('page script', () => {
    test('loads against a stub DOM and waits for DOMContentLoaded', () => {
        const types = page.listeners.map(({ type }) => type);
        assert.ok(types.includes('DOMContentLoaded'));
    });

    test('a round is 10 songs and the game ends at 3 strikes', () => {
        assert.equal(page.TOTAL_ROUNDS, 10);
        assert.equal(page.MAX_STRIKES, 3);
    });
});

describe('shuffle', () => {
    test('returns every item once, in a new array, and leaves the input alone', () => {
        const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        const output = shuffle(input);

        assert.notEqual(output, input);
        assert.deepEqual(input, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        assert.deepEqual(plain(output).sort((a, b) => a - b), input);
    });

    test('puts each item first at least once over many shuffles', () => {
        const firsts = new Set();
        for (let run = 0; run < 500; run++) firsts.add(shuffle([1, 2, 3, 4])[0]);
        assert.deepEqual([...firsts].sort(), [1, 2, 3, 4]);
    });
});

describe('answer check', () => {
    test('trims, uppercases and collapses spaces', () => {
        assert.equal(normalizeAnswer('  led   zeppelin '), 'LED ZEPPELIN');
    });

    test('folds accents, so "Öyster" matches "OYSTER"', () => {
        assert.equal(normalizeAnswer('Blue Öyster Cult'), 'BLUE OYSTER CULT');
        // The same letter typed as O plus a combining umlaut
        assert.equal(normalizeAnswer('Blue O\u0308yster Cult'), 'BLUE OYSTER CULT');
    });

    test('drops trailing punctuation but keeps it inside a name', () => {
        assert.equal(checkAnswer('fleetwood mac.', ['FLEETWOOD MAC']), true);
        assert.equal(checkAnswer('The Who?! ', ['WHO']), true);
        assert.equal(normalizeAnswer('ac/dc'), 'AC/DC');
        assert.equal(normalizeAnswer('Derek & the Dominos'), 'DEREK & THE DOMINOS');
        assert.equal(checkAnswer('...', ['KANSAS']), false);
    });

    test('accepts any listed spelling, in any case', () => {
        const answers = ['LYNYRD SKYNYRD', 'LYNARD SKYNARD'];
        assert.equal(checkAnswer('lynyrd skynyrd', answers), true);
        assert.equal(checkAnswer('Lynard Skynard', answers), true);
        assert.equal(checkAnswer('Lynyrd', answers), false);
    });

    test('a leading "The" is optional either way', () => {
        assert.equal(checkAnswer('the kansas', ['KANSAS']), true);
        assert.equal(checkAnswer('eagles', ['THE EAGLES']), true);
        assert.equal(checkAnswer('the who', ['WHO']), true);
    });

    test('an empty or blank answer is wrong', () => {
        assert.equal(checkAnswer('', ['KANSAS']), false);
        assert.equal(checkAnswer('   ', ['KANSAS']), false);
    });
});

describe('display name', () => {
    test('uses the song\'s own name when it has one', () => {
        assert.equal(getDisplayName({ name: 'AC/DC', answers: ['AC/DC'] }), 'AC/DC');
    });

    test('otherwise title-cases the first answer', () => {
        assert.equal(getDisplayName({ answers: ['PINK FLOYD', 'PINK FLOID'] }), 'Pink Floyd');
    });
});
