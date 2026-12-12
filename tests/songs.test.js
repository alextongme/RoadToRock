'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScript } = require('./load-script.js');

const { SONGS, TOTAL_ROUNDS, normalizeAnswer, checkAnswer, getDisplayName } = loadScript();

const REPO_ROOT = path.join(__dirname, '..');
const LEVELS = ['easy', 'medium', 'hard'];
const allSongs = () => LEVELS.flatMap((level) => Array.from(SONGS[level]));

describe('song list', () => {
    test('has the three levels and one song per round in each', () => {
        assert.deepEqual(Object.getOwnPropertyNames(SONGS), LEVELS);
        for (const level of LEVELS) {
            assert.equal(SONGS[level].length, TOTAL_ROUNDS, `${level} has ${SONGS[level].length} songs`);
        }
    });

    test('every clip file exists, with the exact letter case', () => {
        // macOS ignores case when opening a file and Vercel does not, so
        // compare against the folder listing instead of opening the file.
        for (const song of allSongs()) {
            const file = path.join(REPO_ROOT, song.file);
            const listing = fs.readdirSync(path.dirname(file));
            assert.ok(listing.includes(path.basename(file)), `${song.file} is missing`);
        }
    });

    test('every answer is stored the way the check compares it', () => {
        // checkAnswer normalizes the player's input but not the list, so an
        // entry with lower case or extra spaces could never match.
        for (const song of allSongs()) {
            for (const answer of song.answers) {
                assert.equal(normalizeAnswer(answer), answer, `${song.file}: "${answer}"`);
            }
        }
    });

    test('the name the game shows for each band is accepted as an answer', () => {
        // "It was Blue Öyster Cult" must not be a spelling the game marks wrong.
        for (const song of allSongs()) {
            const name = getDisplayName(song);
            assert.ok(checkAnswer(name, song.answers), `${song.file}: "${name}" is marked wrong`);
        }
    });
});
