import { describe, expect, it } from 'vitest';

import { searchByText } from '../search-by-text.mjs';

const search = (texts: string[], query: string) =>
  searchByText(texts, query, (text) => text);

describe('searchByText', () => {
  it('ignores case and accents, also of letters that have no accent to split off', () => {
    const cities = ['Łódź', 'Malmö', 'Tromsø', 'Gießen'];

    expect(search(cities, 'lodz')).toEqual(['Łódź']);
    expect(search(cities, 'MALMÖ')).toEqual(['Malmö']);
    expect(search(cities, 'tromso')).toEqual(['Tromsø']);
    expect(search(cities, 'giessen')).toEqual(['Gießen']);
  });

  it('lists matches at the start of a word first, each part in the order given', () => {
    expect(
      search(['Monopoly', 'Poland', 'New Polska', 'Interpol'], 'pol'),
    ).toEqual(['Poland', 'New Polska', 'Monopoly', 'Interpol']);
    // a word starts after punctuation too
    expect(search(['subapi', 'billing-api'], 'api')).toEqual([
      'billing-api',
      'subapi',
    ]);
  });

  it('needs every typed word, in any order', () => {
    const texts = ['Ashburn, Virginia', 'Virginia Beach'];

    expect(search(texts, 'vir ash')).toEqual(['Ashburn, Virginia']);
    expect(search(texts, 'virginia warsaw')).toEqual([]);
  });

  it('finds everything for nothing typed', () => {
    const texts = ['a', 'b'];

    expect(search(texts, '  ')).toBe(texts);
  });
});
