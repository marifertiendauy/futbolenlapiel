'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BRAND_LOGO_SRC,
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  JERSEY_SIZES,
  formatPriceLabel,
  type CatalogCategory,
  type CatalogProduct,
  type JerseySize,
} from '../lib/catalog';
import { useStore } from '../lib/store';

type SortOption = 'featured' | 'newest' | 'classic' | 'team-az';

function KitPreviewCard({
  product,
  compact = false,
}: {
  product: CatalogProduct;
  compact?: boolean;
}) {
  const { palette, team, season, dorsalNumber, dorsalPlayer, version } = product;
  const heroMark =
    dorsalNumber ?? (season ? season.slice(-2) : team.slice(0, 2).toUpperCase());

  return (
    <div
      className={`kit-preview kit-pattern-${palette.pattern}${
        compact ? ' is-compact' : ''
      }`}
      style={{
        ['--kit-bg' as string]: palette.bg,
        ['--kit-stripe' as string]: palette.stripe,
        ['--kit-accent' as string]: palette.accent,
        ['--kit-ink' as string]: palette.ink,
      }}
    >
      <div className="kit-preview-pattern" aria-hidden="true" />
      <div className="kit-preview-top">
        <span className="kit-preview-team">{team}</span>
        {season ? <span className="kit-preview-season">{season}</span> : null}
      </div>

      <div className="kit-preview-center">
        {dorsalPlayer ? (
          <span className="kit-preview-player">{dorsalPlayer}</span>
        ) : null}
        <span className="kit-preview-number" aria-hidden="true">
          {heroMark}
        </span>
      </div>

      <div className="kit-preview-bottom">
        <span className="kit-preview-version">
          {version !== 'A confirmar' ? `Versión ${version}` : product.categoryLabel}
        </span>
        <img
          src={BRAND_LOGO_SRC}
          alt=""
          className="kit-preview-crest"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function ProductMedia({
  product,
  src,
  className,
  compact = false,
  onMediaResolved,
}: {
  product: CatalogProduct;
  src: string;
  className: string;
  compact?: boolean;
  onMediaResolved?: (loaded: boolean) => void;
}) {
  const [stage, setStage] = useState<'primary' | 'photoFallback' | 'kit'>(
    src ? 'primary' : product.photoFallback ? 'photoFallback' : 'kit'
  );

  useEffect(() => {
    setStage(src ? 'primary' : product.photoFallback ? 'photoFallback' : 'kit');
  }, [src, product.photoFallback]);

  const activeSrc =
    stage === 'primary'
      ? src
      : stage === 'photoFallback'
        ? product.photoFallback
        : null;

  if (!activeSrc) {
    return <KitPreviewCard product={product} compact={compact} />;
  }

  return (
    <img
      src={activeSrc}
      alt={product.alt}
      referrerPolicy="no-referrer"
      className={className}
      onLoad={() => onMediaResolved?.(true)}
      onError={() => {
        if (stage === 'primary' && product.photoFallback) {
          setStage('photoFallback');
        } else {
          setStage('kit');
          onMediaResolved?.(false);
        }
      }}
    />
  );
}

export function CatalogView() {
  const { toggleTheme, setDrawerOpen, addToBag, totalQty } = useStore();

  const [category, setCategory] = useState<CatalogCategory>('all');
  const [onlyImmediate, setOnlyImmediate] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<CatalogProduct | null>(
    null
  );
  const [selectedSize, setSelectedSize] = useState<JerseySize>('M');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [modalPhotoLoaded, setModalPhotoLoaded] = useState<boolean>(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeProduct) return;
    setSelectedSize('M');
    setActivePhotoIndex(0);
    setModalPhotoLoaded(false);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProduct(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeProduct]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CatalogCategory, number> = {
      all: CATALOG_PRODUCTS.length,
      uruguay: 0,
      actuales: 0,
      clubes: 0,
      retros: 0,
    };
    for (const item of CATALOG_PRODUCTS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const immediateCount = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.isImmediateDelivery).length,
    []
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = CATALOG_PRODUCTS.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (onlyImmediate && !product.isImmediateDelivery) return false;
      if (!query) return true;
      return (
        product.displayName.toLowerCase().includes(query) ||
        product.team.toLowerCase().includes(query) ||
        product.categoryLabel.toLowerCase().includes(query) ||
        (product.dorsal?.toLowerCase().includes(query) ?? false) ||
        (product.season?.toLowerCase().includes(query) ?? false) ||
        product.version.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.sortYear - a.sortYear);
    }
    if (sortBy === 'classic') {
      return [...list].sort((a, b) => a.sortYear - b.sortYear);
    }
    if (sortBy === 'team-az') {
      return [...list].sort((a, b) =>
        a.team.localeCompare(b.team, 'es', { sensitivity: 'base' })
      );
    }
    return list;
  }, [category, onlyImmediate, searchQuery, sortBy]);

  const handleAddProduct = (
    product: CatalogProduct,
    size: JerseySize = 'M'
  ) => {
    const subtitleParts = [
      product.version !== 'A confirmar' ? `Versión ${product.version}` : null,
      product.dorsal,
    ].filter(Boolean);

    addToBag({
      id: `${product.id}-${size}`,
      name: product.displayName,
      subtitle:
        subtitleParts.length > 0 ? subtitleParts.join(' · ') : product.team,
      variant: `Talle ${size}`,
      price: product.price,
      image: product.coverImage,
      fallbackImage: product.photoFallback,
      palette: product.palette,
      badgeText:
        product.dorsalNumber ??
        (product.season ? product.season.slice(-2) : undefined),
    });

    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  const resetFilters = () => {
    setCategory('all');
    setOnlyImmediate(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  const activeModalImage = activeProduct
    ? activeProduct.images[activePhotoIndex] ?? activeProduct.coverImage
    : '';

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <Link
            href="/"
            className="brand-lockup"
            aria-label="Fútbol en la Piel Inicio"
          >
            <img
              src={BRAND_LOGO_SRC}
              alt="Logo Fútbol en la Piel"
              className="brand-logo-img"
              width={36}
              height={36}
            />
            <span className="brand-wordmark brand-wordmark-full">
              Fútbol en la Piel
            </span>
            <span className="brand-wordmark brand-wordmark-short">
              Fútbol Piel
            </span>
          </Link>

          <nav className="header-nav" aria-label="Navegación principal">
            <Link href="/" className="nav-link nav-link-primary">
              Inicio
            </Link>
            <Link
              href="/catalogo"
              className="nav-link nav-link-primary is-current"
              aria-current="page"
            >
              Catálogo
            </Link>
            <Link href="/#craft" className="nav-link">
              Calidad
            </Link>
            <button
              type="button"
              className="icon-btn theme-toggle"
              id="theme-toggle"
              aria-label="Cambiar tema de color"
              title="Cambiar entre tema claro y oscuro"
              onClick={toggleTheme}
            >
              <svg
                id="theme-icon-sun"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="128"
                  cy="128"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <line
                  x1="128"
                  y1="24"
                  x2="128"
                  y2="44"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="128"
                  y1="212"
                  x2="128"
                  y2="232"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="24"
                  y1="128"
                  x2="44"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="212"
                  y1="128"
                  x2="232"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="54"
                  x2="68"
                  y2="68"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="188"
                  y1="188"
                  x2="202"
                  y2="202"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="202"
                  x2="68"
                  y2="188"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="188"
                  y1="68"
                  x2="202"
                  y2="54"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                id="theme-icon-moon"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn bag-trigger"
              id="bag-trigger"
              aria-label="Abrir bolsa de compra"
              onClick={() => setDrawerOpen(true)}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="32"
                  y="72"
                  width="192"
                  height="144"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <path
                  d="M88 72V64a40 40 0 0 1 80 0v8"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <span className="bag-count" id="bag-count">
                {totalQty}
              </span>
            </button>
          </nav>
        </div>
      </header>

      <main className="catalog-main">
        <section className="catalog-hero">
          <div className="container">
            <div className="catalog-header-row">
              <div className="catalog-heading-group">
                <h1 className="catalog-title">Catálogo Oficial</h1>
                <p className="catalog-lead">
                  Selecciones 2026, fútbol uruguayo, clubes europeos y ediciones
                  retro de colección. Envíos a los 19 departamentos · Desde $U
                  1.690.
                </p>
              </div>
              <div className="catalog-count" aria-live="polite">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'camiseta' : 'camisetas'}
              </div>
            </div>

            <div className="catalog-toolbar">
              <div
                className="catalog-tabs"
                role="tablist"
                aria-label="Filtrar productos por categoría"
              >
                {CATALOG_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={category === cat.id}
                    className={`catalog-tab${
                      category === cat.id ? ' is-active' : ''
                    }`}
                    onClick={() => setCategory(cat.id)}
                  >
                    {cat.label}
                    <span className="catalog-tab-count">
                      {categoryCounts[cat.id]}
                    </span>
                  </button>
                ))}
              </div>

              <div className="catalog-controls">
                <button
                  type="button"
                  aria-pressed={onlyImmediate}
                  className={`catalog-filter-btn${
                    onlyImmediate ? ' is-active' : ''
                  }`}
                  onClick={() => setOnlyImmediate((prev) => !prev)}
                >
                  <span
                    className="catalog-filter-dot"
                    aria-hidden="true"
                  />
                  Entrega inmediata ({immediateCount})
                </button>

                <label className="catalog-search-wrap" htmlFor="catalog-search">
                  <svg
                    className="catalog-search-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <line
                      x1="16.5"
                      y1="16.5"
                      x2="21"
                      y2="21"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    id="catalog-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar equipo, dorsal o año..."
                    className="catalog-search-input"
                  />
                </label>

                <label className="catalog-sort-wrap" htmlFor="catalog-sort">
                  <span className="sr-only">Ordenar productos</span>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="catalog-sort-select"
                  >
                    <option value="featured">Ordenar: Destacados</option>
                    <option value="newest">Temporada: más reciente</option>
                    <option value="classic">Temporada: retro primero</option>
                    <option value="team-az">Equipo: A–Z</option>
                  </select>
                </label>
              </div>
            </div>
          </div>
        </section>

        <section
          className="catalog-grid-section"
          aria-label="Listado de camisetas"
        >
          <div className="container">
            {filteredProducts.length === 0 ? (
              <div className="catalog-empty">
                <h2 className="catalog-empty-title">
                  No encontramos camisetas
                </h2>
                <p className="catalog-empty-sub">
                  Probá limpiando la búsqueda o volviendo a ver todas las
                  categorías del catálogo.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={resetFilters}
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="catalog-grid">
                {filteredProducts.map((product) => {
                  const isJustAdded = justAddedId === product.id;
                  const specLine = [
                    product.version !== 'A confirmar'
                      ? `Versión ${product.version}`
                      : null,
                    product.dorsal ? `Dorsal ${product.dorsal}` : null,
                    product.variantLabel,
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <article key={product.id} className="catalog-card">
                      <button
                        type="button"
                        className="catalog-card-media"
                        onClick={() => setActiveProduct(product)}
                        aria-label={`Ver detalles de ${product.displayName}`}
                      >
                        <ProductMedia
                          product={product}
                          src={product.coverImage}
                          className="catalog-card-img"
                        />
                      </button>

                      <div className="catalog-card-body">
                        <div className="catalog-card-kicker">
                          <span>{product.categoryLabel}</span>
                          {product.season ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{product.season}</span>
                            </>
                          ) : null}
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              product.isImmediateDelivery
                                ? 'catalog-status-immediate'
                                : 'catalog-status-pending'
                            }
                          >
                            {product.modalidadLabel}
                          </span>
                        </div>

                        <div className="catalog-card-head">
                          <h2 className="catalog-card-title">
                            <button
                              type="button"
                              className="catalog-card-title-btn"
                              onClick={() => setActiveProduct(product)}
                            >
                              {product.displayName}
                            </button>
                          </h2>
                          <span className="catalog-card-price">
                            {formatPriceLabel(product.price)}
                          </span>
                        </div>

                        <p className="catalog-card-specs">
                          {specLine || `${product.team} · Talles S a XL`}
                        </p>

                        <div className="catalog-card-footer">
                          <button
                            type="button"
                            className="catalog-detail-link"
                            onClick={() => setActiveProduct(product)}
                          >
                            Ver ficha
                          </button>

                          <button
                            type="button"
                            className="btn btn-primary btn-sm catalog-add-btn"
                            onClick={() => handleAddProduct(product, 'M')}
                          >
                            {isJustAdded ? 'Agregado' : 'Agregar'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section
          className="catalog-assurance"
          aria-label="Garantías de Fútbol en la Piel"
        >
          <div className="container catalog-assurance-grid">
            <div className="assurance-item">
              <h2 className="assurance-title">Envíos a todo el Uruguay</h2>
              <p className="assurance-copy">
                Despacho rápido desde Montevideo hasta los 19 departamentos con
                seguimiento online en cada etapa.
              </p>
            </div>
            <div className="assurance-item">
              <h2 className="assurance-title">Cambio de talle sin vueltas</h2>
              <p className="assurance-copy">
                Tenés 30 días para cambiar el talle o modelo de tu camiseta sin
                complicaciones y con atención directa.
              </p>
            </div>
            <div className="assurance-item">
              <h2 className="assurance-title">Calidad Jugador y Retro</h2>
              <p className="assurance-copy">
                Selección curada de camisetas actuales, versiones jugador,
                clubes uruguayos y joyas retro de colección.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand-lockup">
            <img
              src={BRAND_LOGO_SRC}
              alt=""
              className="footer-logo-img"
              width={26}
              height={26}
              aria-hidden="true"
            />
            <span className="footer-brand">Fútbol en la Piel</span>
          </span>
          <span className="footer-tag">La pasión se lleva puesta.</span>
          <span className="footer-copy">© 2026 Fútbol en la Piel</span>
        </div>
      </footer>

      {activeProduct ? (
        <>
          <div
            className="modal-backdrop"
            onClick={() => setActiveProduct(null)}
          />
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <button
              type="button"
              className="icon-btn product-modal-close"
              aria-label="Cerrar detalles del producto"
              onClick={() => setActiveProduct(null)}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="200"
                  y1="56"
                  x2="56"
                  y2="200"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <line
                  x1="200"
                  y1="200"
                  x2="56"
                  y2="56"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div className="product-modal-grid">
              <div className="product-modal-media-col">
                <div className="product-modal-media">
                  <ProductMedia
                    product={activeProduct}
                    src={activeModalImage}
                    className="product-modal-img"
                    onMediaResolved={setModalPhotoLoaded}
                  />
                </div>

                {modalPhotoLoaded && activeProduct.images.length > 1 ? (
                  <div
                    className="modal-gallery-bar"
                    role="tablist"
                    aria-label="Vistas del producto"
                  >
                    {activeProduct.images.slice(0, 6).map((imgSrc, idx) => (
                      <button
                        key={imgSrc}
                        type="button"
                        role="tab"
                        aria-selected={activePhotoIndex === idx}
                        className={`modal-thumb-btn${
                          activePhotoIndex === idx ? ' is-active' : ''
                        }`}
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`Ver foto ${idx + 1}`}
                      >
                        <img
                          src={imgSrc}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="modal-thumb-img"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="product-modal-info">
                <div className="catalog-card-kicker">
                  <span>{activeProduct.categoryLabel}</span>
                  {activeProduct.season ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeProduct.season}</span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      activeProduct.isImmediateDelivery
                        ? 'catalog-status-immediate'
                        : 'catalog-status-pending'
                    }
                  >
                    {activeProduct.modalidadLabel}
                  </span>
                </div>

                <h2 id="product-modal-title" className="product-modal-title">
                  {activeProduct.displayName}
                </h2>
                <p className="product-modal-price">
                  {activeProduct.price !== null
                    ? formatPriceLabel(activeProduct.price)
                    : 'Precio a consultar · Desde $U 1.690'}
                </p>
                <p className="product-modal-desc">
                  {activeProduct.description}
                </p>

                <div className="config-group">
                  <span className="config-label">Talle — {selectedSize}</span>
                  <div className="option-row">
                    {JERSEY_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`pill-option${
                          selectedSize === sz ? ' is-active' : ''
                        }`}
                        onClick={() => setSelectedSize(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="spec-list product-modal-specs">
                  <div className="spec-row">
                    <span className="spec-key">Equipo / Selección</span>
                    <span className="spec-val">{activeProduct.team}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Versión</span>
                    <span className="spec-val">{activeProduct.version}</span>
                  </div>
                  {activeProduct.dorsal ? (
                    <div className="spec-row">
                      <span className="spec-key">Dorsal</span>
                      <span className="spec-val">{activeProduct.dorsal}</span>
                    </div>
                  ) : null}
                  <div className="spec-row">
                    <span className="spec-key">Disponibilidad</span>
                    <span className="spec-val">
                      {activeProduct.modalidadLabel}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={() => {
                    handleAddProduct(activeProduct, selectedSize);
                    setActiveProduct(null);
                  }}
                >
                  Agregar a la bolsa — Talle {selectedSize}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
