'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BRAND_LOGO_SRC,
  FINISH_META,
  formatPriceLabel,
  formatUYU,
} from '../lib/catalog';
import { useStore, type BagItem } from '../lib/store';

function BagItemThumb({ item }: { item: BagItem }) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'kit'>(
    item.image ? 'primary' : item.fallbackImage ? 'fallback' : 'kit'
  );

  const activeSrc =
    stage === 'primary'
      ? item.image
      : stage === 'fallback'
        ? item.fallbackImage ?? undefined
        : undefined;

  if (activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={item.name}
        referrerPolicy="no-referrer"
        className="bag-item-thumb bag-item-thumb-photo"
        data-finish={item.applyFinishFilter ? item.finish : undefined}
        onError={() => {
          if (stage === 'primary' && item.fallbackImage) {
            setStage('fallback');
          } else {
            setStage('kit');
          }
        }}
      />
    );
  }

  return (
    <div
      className="bag-item-thumb bag-item-thumb-kit"
      style={{
        backgroundColor: item.palette?.bg ?? '#17203D',
        color: item.palette?.ink ?? '#F6F8FA',
      }}
      aria-hidden="true"
    >
      {item.badgeText ? (
        <span className="bag-item-thumb-num">{item.badgeText}</span>
      ) : (
        <img
          src={BRAND_LOGO_SRC}
          alt=""
          className="bag-item-thumb-logo"
        />
      )}
    </div>
  );
}

export function BagDrawer() {
  const {
    bag,
    drawerOpen,
    setDrawerOpen,
    updateBagQty,
    totalPrice,
    unpricedQty,
    checkedOut,
    handleCheckout,
  } = useStore();

  const checkoutLabel = checkedOut
    ? unpricedQty > 0 && totalPrice === 0
      ? 'Consulta enviada'
      : 'Pedido confirmado'
    : unpricedQty > 0 && totalPrice === 0
      ? 'Confirmar consulta'
      : 'Finalizar compra';

  return (
    <>
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Bolsa
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Cerrar bolsa"
            onClick={() => setDrawerOpen(false)}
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
        </div>

        <div className="drawer-body" id="drawer-body">
          <div className="drawer-empty" id="drawer-empty" hidden={bag.length > 0}>
            <p>Tu bolsa está vacía.</p>
            <Link
              href="/catalogo"
              className="btn btn-primary btn-sm"
              id="drawer-empty-cta"
              onClick={() => setDrawerOpen(false)}
            >
              Explorá el catálogo
            </Link>
          </div>

          <div
            className="drawer-items"
            id="drawer-items"
            hidden={bag.length === 0}
          >
            {bag.map((item, idx) => {
              const finishName =
                item.subtitle ??
                (item.finish ? FINISH_META[item.finish]?.name : null);
              const metaParts = [
                finishName,
                item.variant,
                formatPriceLabel(item.price),
              ].filter(Boolean);

              return (
                <div key={item.id} className="bag-item">
                  <BagItemThumb item={item} />
                  <div className="bag-item-info">
                    <div className="bag-item-name">{item.name}</div>
                    <div className="bag-item-meta">{metaParts.join(' · ')}</div>
                    <div className="bag-qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Reducir cantidad"
                        onClick={() => updateBagQty(idx, -1)}
                      >
                        -
                      </button>
                      <span className="bag-qty">{item.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Aumentar cantidad"
                        onClick={() => updateBagQty(idx, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          className="drawer-footer"
          id="drawer-footer"
          hidden={bag.length === 0}
        >
          <div className="drawer-total-row">
            <span>Total</span>
            <span className="drawer-total" id="drawer-total">
              {totalPrice > 0 ? formatUYU(totalPrice) : 'A confirmar'}
            </span>
          </div>
          {unpricedQty > 0 ? (
            <p className="drawer-note">
              {totalPrice > 0
                ? `+ ${unpricedQty} ${
                    unpricedQty === 1 ? 'prenda' : 'prendas'
                  } con precio a confirmar.`
                : 'Coordinamos talle, precio y envío a todo el Uruguay al confirmar.'}
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            disabled={checkedOut}
            onClick={handleCheckout}
          >
            {checkoutLabel}
          </button>
        </div>
      </aside>
    </>
  );
}
