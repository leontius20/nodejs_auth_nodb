import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Item = {
  id: number;
  title: string;
  imageUrl: string;
};

const ITEM_HEIGHT = 180;
const BUFFER = 5;
const PAGE_SIZE = 100;

const VirtualizedList = () => {
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<{ [index: number]: Item }>({});
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const loadedPagesRef = useRef(new Set<number>());
  const loadingRef = useRef(false);

  const fetchPage = useCallback(async (page: number) => {
    if (loadedPagesRef.current.has(page) || loadingRef.current) return;
    loadedPagesRef.current.add(page);
    loadingRef.current = true;

    try {
      const offset = page * PAGE_SIZE;
      const res = await fetch(`http://localhost:3000/api/items?offset=${offset}&limit=${PAGE_SIZE}`);
      const data = await res.json();

      setTotal(data.total);
      setItems((prev) => {
        const next = { ...prev };
        data.items.forEach((item: Item, index: number) => {
          next[offset + index] = item;
        });
        console.log('next', next);
        return next;
      });
    } catch (err) {
      setError('Failed to load items');
    } finally {
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchPage(0);
  }, [fetchPage]);

  const visible = useMemo(() => {
    const containerHeight = containerRef.current?.clientHeight || 600;
    const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER);
    const endIndex = Math.min(
      total || 0,
      Math.ceil((scrollTop + containerHeight) / ITEM_HEIGHT) + BUFFER,
    );

    const slice: { index: number; item?: Item }[] = [];
    for (let i = startIndex; i < endIndex; i += 1) {
      slice.push({ index: i, item: items[i] });
    }

    const offset = startIndex * ITEM_HEIGHT;
    const totalHeight = (total || 0) * ITEM_HEIGHT;

    return { slice, offset, totalHeight, startIndex, endIndex };
  }, [items, scrollTop, total]);

  useEffect(() => {
    if (!total) return;

    const pagesToLoad = new Set<number>();
    for (let i = visible.startIndex; i < visible.endIndex; i += 1) {
      if (!items[i]) {
        pagesToLoad.add(Math.floor(i / PAGE_SIZE));
      }
    }

    pagesToLoad.forEach((page) => fetchPage(page));
  }, [visible, items, fetchPage, total]);

  const renderedCount = useMemo(() => visible.slice.filter((x) => x.item).length, [visible.slice]);

  return (
    <div className="page">
      <div className="card" style={{ height: 700, overflow: 'hidden' }}>
        <h2 className="form-title">Virtualized list demo</h2>

        {error && <p className="message error">{error}</p>}

        <div style={{ marginBottom: 8, fontSize: 12, color: '#6b7280' }}>
          Rendered {renderedCount} / {total || '...'} items
        </div>

        <div
          ref={containerRef}
          style={{ height: 520, overflowY: 'auto', position: 'relative' }}
          onScroll={(e) => setScrollTop((e.target as HTMLElement).scrollTop)}
        >
          <div style={{ height: visible.totalHeight, position: 'relative' }}>
            <div style={{ transform: `translateY(${visible.offset}px)` }}>
              {visible.slice.map(({ index, item }) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    gap: 12,
                    padding: 12,
                    borderBottom: '1px solid rgba(0,0,0,0.06)',
                    height: ITEM_HEIGHT - 12,
                    alignItems: 'center',
                  }}
                >
                  {item ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        width={120}
                        height={96}
                        loading="lazy"
                        style={{ borderRadius: 12, objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, marginBottom: 6 }}>{item.title}</div>
                        <div style={{ color: '#4b5563' }}>
                          This row is rendered only when visible.
                        </div>
                      </div>
                    </>
                  ) : (
                    <div style={{ width: '100%', color: '#6b7280' }}>Loading…</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p style={{ marginTop: 12, fontSize: 12, color: '#6b7280' }}>
          Only the visible rows are rendered; images use browser lazy loading.
        </p>
      </div>
    </div>
  );
};

export default VirtualizedList;
