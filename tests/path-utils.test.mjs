import assert from 'node:assert/strict';
import test from 'node:test';
import { folderPathParts, matchingFolderPaths } from '../path-utils.mjs';

const folders = [
  'Projects',
  'Projects/2026',
  'Projects/2026/Q1',
  'Projects/2025',
  'Archive',
  'Archive/2026',
];

test('folderPathParts normalizes separators and ignores empty path components', () => {
  assert.deepEqual(folderPathParts('  Projects\\2026// Q1/ '), ['Projects', '2026', 'Q1']);
});

test('autocomplete only returns direct children of the typed parent', () => {
  assert.deepEqual(matchingFolderPaths(folders, 'Pro'), ['Projects']);
  assert.deepEqual(matchingFolderPaths(folders, 'Projects/'), ['Projects/2026', 'Projects/2025']);
  assert.deepEqual(matchingFolderPaths(folders, 'Projects/2'), ['Projects/2026', 'Projects/2025']);
});

test('autocomplete retains the nested parent context with trailing separators', () => {
  assert.deepEqual(matchingFolderPaths(folders, 'Projects/2026/'), ['Projects/2026/Q1']);
  assert.deepEqual(matchingFolderPaths(folders, 'Projects\\2026\\q'), ['Projects/2026/Q1']);
});

test('autocomplete results are unique even if the folder-path list repeats a path', () => {
  assert.deepEqual(matchingFolderPaths(['Projects', 'Projects'], 'Pro'), ['Projects']);
});
