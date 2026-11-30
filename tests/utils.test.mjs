// Запуск: node --test (Node.js 22.18+ понимает TypeScript без сборки).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getRepoByPages } from '../src/utils/getRepoByPages.ts';
import { stringifyDate } from '../src/utils/stringifyDate.ts';

const repos = (n) => Array.from({ length: n }, (_, i) => i);

test('делит результаты по 10 на страницу', () => {
    const result = getRepoByPages(repos(25), 25);
    assert.equal(result.count, 3);
    assert.deepEqual(result.repos[2], [20, 21, 22, 23, 24]);
});

test('ограничивает выдачу десятью страницами', () => {
    assert.equal(getRepoByPages(repos(100), 5000).count, 10);
});

test('без общего количества показывает одну страницу', () => {
    assert.equal(getRepoByPages(repos(10)).count, 1);
});

test('при пустом поиске страниц нет', () => {
    assert.deepEqual(getRepoByPages([], 0), { count: 0, repos: [] });
});

test('форматирует дату как день / месяц / год', () => {
    assert.equal(stringifyDate('2023-03-13T12:00:00Z'), '13 / 3 / 2023');
});
