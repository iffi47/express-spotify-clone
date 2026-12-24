import { listParams, matchesGenre, paginate, toPage } from './lists';

describe('listParams', () => {
  it('escapes regex characters, because the backend runs search as a regex', () => {
    expect(listParams({ search: ' what? (live) ', page: 2, limit: 10 })).toEqual({
      page: 2,
      limit: 10,
      search: 'what\\? \\(live\\)',
    });
  });

  it('asks for everything when the client has to filter', () => {
    expect(listParams({ search: 'a', page: 3, limit: 10 }, 'title', true)).toEqual({
      page: 1,
      limit: 0,
      title: 'a',
    });
  });
});

it('paginates a local list', () => {
  expect(paginate([1, 2, 3, 4, 5], { page: 2, limit: 2 })).toEqual({
    items: [3, 4],
    page: 2,
    totalPages: 3,
    totalItems: 5,
  });
});

it('always reports at least one page', () => {
  expect(toPage([], 1, 10, 0).totalPages).toBe(1);
});

it('matches genres whether stored as text or a list', () => {
  expect(matchesGenre(['Soul', 'Jazz'], 'jazz')).toBe(true);
  expect(matchesGenre('Rock', 'rock')).toBe(true);
  expect(matchesGenre(undefined, 'rock')).toBe(false);
});
