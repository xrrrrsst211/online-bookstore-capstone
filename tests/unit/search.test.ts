/// <reference path="../../worker-configuration.d.ts" />


import { describe, expect, it } from 'vitest';
import { buildFtsQuery } from '../../src/services/search';

describe('FTS5 query construction', () => {

  it('handles a single keyword', () => {
    expect(buildFtsQuery('database'))
      .toBe('"database"');
  });

  it('combines multiple keywords with AND', () => {
    expect(buildFtsQuery('database indexing'))
      .toBe('"database" AND "indexing"');
  });

  it('trims surrounding whitespace', () => {
    expect(buildFtsQuery('  database  '))
      .toBe('"database"');
  });

  it('handles repeated whitespace', () => {
    expect(buildFtsQuery('database   design'))
      .toBe('"database" AND "design"');
  });

  it('removes punctuation', () => {
    expect(buildFtsQuery('database, indexing!'))
      .toBe('"database" AND "indexing"');
  });

  it('handles empty input', () => {
    expect(buildFtsQuery(''))
      .toBe('');
  });

  it('handles whitespace-only input', () => {
    expect(buildFtsQuery('   '))
      .toBe('');
  });

  it('handles punctuation-only input', () => {
    expect(buildFtsQuery('!!!'))
      .toBe('');
  });

  it('treats FTS operators as literal tokens', () => {
    expect(buildFtsQuery('database OR indexing'))
      .toBe('"database" AND "OR" AND "indexing"');
  });

  it('handles Unicode letters', () => {
    expect(buildFtsQuery('база данных'))
      .toBe('"база" AND "данных"');
  });

});
