
import { useState } from 'react';
import type { SearchMode } from '../types';

type Props = {
  onSearch: (q: string, mode: SearchMode) => void;
  onReset: () => void;
  disabled?: boolean;
};

export function KeywordSearch({
  onSearch,
  onReset,
  disabled = false
}: Props) {

  const [q, setQ] = useState('');
  const [mode, setMode] =
    useState<SearchMode>('like');

  return (
    <form
      onSubmit={e => {
        e.preventDefault();

        if (!disabled) {
          onSearch(q, mode);
        }
      }}
    >

      <label htmlFor="search-mode">
        Search mode
      </label>

      <select
        id="search-mode"
        value={mode}
        disabled={disabled}
        onChange={e =>
          setMode(e.target.value as SearchMode)
        }
      >
        <option value="like">
          SQL Search (LIKE)
        </option>

        <option value="fts">
          Full-Text Search (FTS5)
        </option>
      <option value="semantic">Semantic search (AI)</option>
      </select>

      <p className="search-hint">
        {mode === 'like'
          ? 'Substring matching in title or author.'
          : mode === 'semantic' ? 'Describe the books you want (AI).' : 'Token-based full-text search.'}
      </p>

      <label htmlFor="keyword">
        Search by title or author
      </label>

      <div className="search">

        <input
          id="keyword"
          value={q}
          disabled={disabled}
          onChange={e => setQ(e.target.value)}
          placeholder="database"
        />

        <button
          type="submit"
          disabled={disabled}
        >
          Search
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setQ('');
            onReset();
          }}
        >
          All books
        </button>

      </div>
    </form>
  );
}
