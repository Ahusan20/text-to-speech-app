import { ArrowUpRight, Clock3, Heart, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

function formatDate(timestamp) {
  if (!timestamp) return 'Saved text';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export default function LibraryPage({
  type,
  items,
  synced,
  onOpen,
  onRemove,
  onClear,
}) {
  const [query, setQuery] = useState('');
  const isHistory = type === 'history';
  const filteredItems = useMemo(
    () => items.filter((item) => item.text.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );
  const Icon = isHistory ? Clock3 : Heart;

  return (
    <section className="workspace library-page" aria-labelledby="library-title">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">{isHistory ? 'YOUR LIBRARY' : 'SAVED FOR LATER'}</p>
          <h1 id="library-title">{isHistory ? 'Recent speech' : 'Favorites'}</h1>
          <p className="page-description">
            {isHistory
              ? 'Pick up where you left off. Your recent texts are saved on this device.'
              : 'Keep your most-used scripts close and ready to speak.'}
          </p>
        </div>
        <span className="library-count">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
      </div>

      <div className="library-toolbar">
        <label className="library-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${isHistory ? 'recent texts' : 'favorites'}`}
            aria-label={`Search ${isHistory ? 'recent texts' : 'favorites'}`}
          />
        </label>
        {items.length > 0 && (
          <button className="library-clear" type="button" onClick={onClear}>
            <Trash2 size={15} />
            Clear all
          </button>
        )}
      </div>

      {filteredItems.length > 0 ? (
        <div className="library-list">
          {filteredItems.map((item) => (
            <article className="library-item" key={item.id || `${item.createdAt || 'saved'}-${item.text}`}>
              <span className={`library-item-icon${isHistory ? ' recent' : ''}`}>
                <Icon size={17} />
              </span>
              <div className="library-item-content">
                <p>{item.text}</p>
                <span>{formatDate(item.createdAt)}{item.language ? ` · ${item.language}` : ''}</span>
              </div>
              <button
                type="button"
                className="library-open"
                onClick={() => onOpen(item)}
                aria-label={`Open ${item.text.slice(0, 60)} in Studio`}
              >
                <span>Use in Studio</span>
                <ArrowUpRight size={16} />
              </button>
              {onRemove && (
                <button
                  type="button"
                  className="library-remove"
                  onClick={() => onRemove(item)}
                  aria-label={`Remove ${item.text.slice(0, 60)}`}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="library-empty">
          <span className="library-empty-icon"><Icon size={22} /></span>
          <h2>{query ? 'No matching text' : `No ${isHistory ? 'recent speech' : 'favorites'} yet`}</h2>
          <p>
            {query
              ? 'Try another search.'
              : isHistory
                ? 'Generate speech in Studio and your recent text will appear here.'
                : 'Save a text from Studio with the Favorite button to keep it here.'}
          </p>
        </div>
      )}
      <p className="library-sync-note">{synced ? 'Synced with your account' : 'Stored locally on this device'}</p>
    </section>
  );
}
