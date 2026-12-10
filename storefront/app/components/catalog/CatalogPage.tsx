import {useEffect, useRef, useState} from 'react';
import {Form, Link, useLocation, useNavigation, useSubmit} from 'react-router';
import {catalogSearch, PARAM} from '~/lib/catalog/params';
import {
  GENERATION_LABELS,
  GENERATIONS,
  SORT_LABELS,
  SORTS,
  type CatalogQuery,
  type CatalogResult,
  type GenerationFilter,
} from '~/lib/catalog/types';
import {ArrowIcon, ChevronDownIcon, CloseIcon, FiltersIcon} from './icons';
import {ProductTile} from './ProductTile';

const FORM_ID = 'catalog-filters';
const DIALOG_ID = 'catalog-filter-panel';

export interface CatalogPageProps {
  title: string;
  description: string;
  isDemo: boolean;
  basePath: string;
  query: CatalogQuery;
  result: CatalogResult;
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export function CatalogPage({
  title,
  description,
  isDemo,
  basePath,
  query,
  result,
}: CatalogPageProps) {
  const navigation = useNavigation();
  const isLoading =
    navigation.state === 'loading' &&
    navigation.location?.pathname === basePath;
  const activeFilterCount =
    query.categories.length + (query.inStockOnly ? 1 : 0);
  const href = (q: Partial<CatalogQuery>) =>
    `${basePath}${catalogSearch({...query, page: 1, ...q})}`;

  return (
    <div className="catalog">
      <CategoryRow query={query} result={result} href={href} />
      {isDemo && (
        <p className="demo-notice" role="note">
          <strong>Demo catalog.</strong> Sample products and images for layout
          testing. Not for sale.
        </p>
      )}

      <header className="catalog-head">
        <div className="catalog-heading">
          <h1>{title}</h1>
          {description && <p className="catalog-description">{description}</p>}
        </div>
        <GenerationSwitch
          query={query}
          counts={result.generationCounts}
          href={href}
        />
      </header>

      <div className="catalog-body">
        <FilterPanel query={query} result={result} />

        <section
          className="catalog-results"
          aria-labelledby="catalog-results-title"
        >
          <h2 id="catalog-results-title" className="visually-hidden">
            Parts
          </h2>
          <div className="catalog-toolbar">
            <button
              type="button"
              className="button filter-open"
              onClick={() =>
                (
                  document.getElementById(DIALOG_ID) as HTMLDialogElement | null
                )?.showModal()
              }
              aria-haspopup="dialog"
            >
              <FiltersIcon />
              Filters
              {activeFilterCount > 0 && (
                <span className="filter-open-count">
                  {activeFilterCount}
                  <span className="visually-hidden"> active</span>
                </span>
              )}
            </button>
            <p id="catalog-count" className="catalog-count" aria-live="polite">
              {plural(result.total, 'part', 'parts')}
            </p>
            <div className="sort">
              <label className="visually-hidden" htmlFor="catalog-sort">
                Sort by
              </label>
              <SortSelect query={query} />
            </div>
          </div>

          {result.total === 0 ? (
            <EmptyState
              query={query}
              result={result}
              href={href}
              basePath={basePath}
            />
          ) : (
            <ul
              className={`tile-grid${isLoading ? ' is-loading' : ''}`}
              aria-busy={isLoading || undefined}
            >
              {result.products.map((p, i) => (
                <ProductTile
                  key={p.id}
                  product={p}
                  selectedGeneration={query.generation}
                  eager={i < 4}
                  isSample={isDemo}
                />
              ))}
            </ul>
          )}

          {result.pageCount > 1 && (
            <nav className="pagination" aria-label="Pages">
              {result.page > 1 ? (
                <Link
                  className="button"
                  to={href({page: result.page - 1})}
                  rel="prev"
                >
                  <ArrowIcon direction="left" /> Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="pagination-status">
                Page {result.page} of {result.pageCount}
              </span>
              {result.page < result.pageCount ? (
                <Link
                  className="button"
                  to={href({page: result.page + 1})}
                  rel="next"
                >
                  Next <ArrowIcon direction="right" />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * Category shortcuts under the site header: one tap narrows to a single
 * category. The rail/drawer keeps multi-select for combining categories.
 */
function CategoryRow({
  query,
  result,
  href,
}: {
  query: CatalogQuery;
  result: CatalogResult;
  href: (q: Partial<CatalogQuery>) => string;
}) {
  if (result.categoryFacets.length === 0) return null;
  const single = query.categories.length === 1 ? query.categories[0] : null;
  const items = [
    {
      label: 'All parts',
      to: href({categories: []}),
      current: query.categories.length === 0,
    },
    ...result.categoryFacets.map((f) => ({
      label: f.value,
      to: href({categories: [f.value]}),
      current: single === f.value,
    })),
  ];
  return (
    <nav className="category-row" aria-label="Categories">
      <ul>
        {items.map((item) => (
          <li key={item.label}>
            <Link
              className="category-link"
              to={item.to}
              aria-current={item.current ? 'page' : undefined}
              preventScrollReset
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function GenerationSwitch({
  query,
  counts,
  href,
}: {
  query: CatalogQuery;
  counts: CatalogResult['generationCounts'];
  href: (q: Partial<CatalogQuery>) => string;
}) {
  const options: {value: GenerationFilter; name: string; years: string}[] = [
    ...GENERATIONS.map((g) => ({value: g, ...GENERATION_LABELS[g]})),
    {value: 'all', name: 'All', years: 'All years'},
  ];
  return (
    <nav className="gen-switch" aria-label="Your BRZ generation">
      <p className="gen-switch-label" id="gen-switch-label">
        Your BRZ
      </p>
      <ul className="gen-switch-options" aria-labelledby="gen-switch-label">
        {options.map((o) => {
          const selected = query.generation === o.value;
          return (
            <li key={o.value}>
              <Link
                className="gen-option"
                to={href({generation: o.value})}
                aria-current={selected ? 'true' : undefined}
                preventScrollReset
              >
                <span className="gen-option-name">
                  {o.name}
                  <span className="gen-option-count">
                    {counts[o.value]}
                    <span className="visually-hidden"> parts</span>
                  </span>
                </span>
                <span className="gen-option-years">{o.years}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function useAutoSubmit() {
  const submit = useSubmit();
  return (form: HTMLFormElement | null) => {
    if (form) void submit(form, {preventScrollReset: true});
  };
}

function SortSelect({query}: {query: CatalogQuery}) {
  const autoSubmit = useAutoSubmit();
  return (
    <span className="select">
      <select
        id="catalog-sort"
        name={PARAM.sort}
        form={FORM_ID}
        defaultValue={query.sort}
        key={query.sort}
        onChange={(e) => autoSubmit(e.currentTarget.form)}
      >
        {SORTS.map((s) => (
          <option key={s} value={s}>
            Sort: {SORT_LABELS[s]}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="select-chevron" />
    </span>
  );
}

/**
 * One form, two presentations: a static rail on wide screens, a modal
 * drawer (<dialog>) on narrow ones. Changes submit immediately with JS;
 * without JS the Apply button submits the GET form.
 */
function FilterPanel({
  query,
  result,
}: {
  query: CatalogQuery;
  result: CatalogResult;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const autoSubmit = useAutoSubmit();
  // Remounting the form on URL change keeps checkboxes in sync with
  // back/forward navigation; the last-changed control gets focus back so
  // keyboard users stay where they were.
  const formKey = `${query.categories.join('|')}:${query.inStockOnly}`;
  const lastChanged = useRef<string | null>(null);
  useEffect(() => {
    const selector = lastChanged.current;
    if (!selector) return;
    lastChanged.current = null;
    dialogRef.current?.querySelector<HTMLInputElement>(selector)?.focus();
  }, [formKey]);

  return (
    <>
      {/* Backdrop click is a pointer convenience; keyboard users close with
          Escape (native to <dialog>) or the Close button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        id={DIALOG_ID}
        ref={dialogRef}
        className="filter-panel"
        aria-labelledby="filter-panel-title"
        onClick={(e) => {
          // Click on the backdrop (the dialog box itself, not its content) closes it.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="filter-panel-head">
          <h2 id="filter-panel-title">Filters</h2>
          <button
            type="button"
            className="icon-button filter-panel-close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close filters"
          >
            <CloseIcon />
          </button>
        </div>

        <Form
          id={FORM_ID}
          method="get"
          key={formKey}
          preventScrollReset
          onChange={(e) => {
            const t = e.target as HTMLInputElement;
            if (t.name) {
              lastChanged.current = `input[name="${CSS.escape(t.name)}"][value="${CSS.escape(t.value)}"]`;
            }
            autoSubmit(e.currentTarget);
          }}
        >
          <input
            type="hidden"
            name={PARAM.generation}
            value={query.generation.toLowerCase()}
          />

          <fieldset className="filter-group">
            <legend>Category</legend>
            {result.categoryFacets.length === 0 ? (
              <p className="filter-empty">No categories yet</p>
            ) : (
              result.categoryFacets.map((f) => (
                <label key={f.value} className="check">
                  <input
                    type="checkbox"
                    name={PARAM.category}
                    value={f.value}
                    defaultChecked={query.categories.includes(f.value)}
                  />
                  <span className="check-label">{f.value}</span>
                  <span className="check-count">{f.count}</span>
                </label>
              ))
            )}
          </fieldset>

          <fieldset className="filter-group">
            <legend>Availability</legend>
            <label className="check">
              <input
                type="checkbox"
                name={PARAM.inStock}
                value="1"
                defaultChecked={query.inStockOnly}
              />
              <span className="check-label">In stock only</span>
            </label>
          </fieldset>

          {!hydrated && (
            <button
              type="submit"
              className="button button--primary filter-apply"
            >
              Apply filters
            </button>
          )}
        </Form>

        <div className="filter-panel-foot">
          <button
            type="button"
            className="button button--primary"
            onClick={() => dialogRef.current?.close()}
          >
            Show {plural(result.total, 'part', 'parts')}
          </button>
        </div>
      </dialog>
    </>
  );
}

function EmptyState({
  query,
  result,
  href,
  basePath,
}: {
  query: CatalogQuery;
  result: CatalogResult;
  href: (q: Partial<CatalogQuery>) => string;
  basePath: string;
}) {
  if (result.sourceTotal === 0) {
    return (
      <div className="empty">
        <h2>No parts listed yet</h2>
        <p>Parts appear here as soon as they are published in the store.</p>
      </div>
    );
  }
  const otherGenerationHasResults =
    query.generation !== 'all' && result.generationCounts.all > 0;
  return (
    <div className="empty">
      <h2>No parts match these filters</h2>
      <p>
        {otherGenerationHasResults
          ? `There are matching parts for other generations, but none listed for the ${GENERATION_LABELS[query.generation as keyof typeof GENERATION_LABELS].name}.`
          : 'Try removing a filter.'}
      </p>
      <div className="empty-actions">
        <Link
          className="button button--primary"
          to={`${basePath}${catalogSearch({generation: query.generation, sort: query.sort})}`}
        >
          Clear filters
        </Link>
        {otherGenerationHasResults && (
          <Link className="button" to={href({generation: 'all'})}>
            Show all generations
          </Link>
        )}
      </div>
    </div>
  );
}

export function CatalogError({status}: {status?: number}) {
  const location = useLocation();
  const retryTo = `${location.pathname}${location.search}`;
  return (
    <div className="catalog">
      <div className="empty empty--error" role="alert">
        <h2>
          {status === 404
            ? 'This collection doesn’t exist'
            : 'We couldn’t load the parts'}
        </h2>
        <p>
          {status === 404
            ? 'It may have been renamed or removed.'
            : 'The store didn’t respond. Your filters are kept in the address, so trying again is safe.'}
        </p>
        <div className="empty-actions">
          {status === 404 ? (
            <Link className="button button--primary" to="/collections/all">
              Browse all parts
            </Link>
          ) : (
            <Link
              className="button button--primary"
              to={retryTo}
              reloadDocument
            >
              Try again
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
