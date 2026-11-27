'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  BRAND_LOGO_SRC,
  FINISH_META,
  HERO_JERSEY_IMAGES,
  formatUYU,
  type FinishId,
} from './lib/catalog';
import { useStore } from './lib/store';

import showcaseDryfitImg from './assets/images/showcase_dryfit_1795729881806.jpg';
import showcaseEscudoImg from './assets/images/showcase_escudo_1795729882516.jpg';
import showcaseCalceImg from './assets/images/showcase_calce_1795729883955.jpg';
import showcaseEnvioImg from './assets/images/showcase_envio_1795729884260.jpg';
import compareNocheImg from './assets/images/compare_noche_1795729885468.jpg';
import bentoCuelloImg from './assets/images/bento_cuello_1795729886189.jpg';

gsap.registerPlugin(ScrollTrigger);

type SizeLabel = 'S' | 'M' | 'L' | 'XL';

const SIZE_OPTIONS: { size: SizeLabel; price: number; scale: number }[] = [
  { size: 'S', price: 2890, scale: 0.96 },
  { size: 'M', price: 2890, scale: 1.0 },
  { size: 'L', price: 2890, scale: 1.03 },
  { size: 'XL', price: 2890, scale: 1.06 },
];

const SHOWCASE_STAGES = [
  {
    src: showcaseDryfitImg.src,
    alt: 'Macro de tela deportiva dry-fit respirable en Celeste Clásico con microperforaciones técnicas',
    title: 'Tejido dry-fit respirable',
    sub: 'Microperforaciones estratégicas que evacúan el calor desde el primer minuto.',
  },
  {
    src: showcaseEscudoImg.src,
    alt: 'Primer plano del pecho de la camiseta celeste con escudo bordado en alta definición en hilos blanco mineral y grafito',
    title: 'Escudo bordado HD',
    sub: 'Relieve nítido y costuras reforzadas que resisten cada lavado y partido.',
  },
  {
    src: showcaseCalceImg.src,
    alt: 'Futbolista uruguayo caminando hacia el túnel de una cancha barrial al atardecer con la camiseta Edición Oficial 2026',
    title: 'Calce atlético uruguayo',
    sub: 'Corte ergonómico pensado para moverte cómodo en la cancha o la ciudad.',
  },
  {
    src: showcaseEnvioImg.src,
    alt: 'Camiseta Edición Oficial 2026 doblada en caja minimalista grafito con cinta celeste lista para envío nacional',
    title: 'Envíos a todo Uruguay',
    sub: 'Despacho rápido y seguro desde Montevideo hasta cualquier departamento del país.',
  },
];

export default function App() {
  const { toggleTheme, setDrawerOpen, addToBag: addItemToBag, totalQty } =
    useStore();
  const [finish, setFinish] = useState<FinishId>('celeste-clasico');
  const [size, setSize] = useState<SizeLabel>('M');
  const [price, setPrice] = useState<number>(2890);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const selectedConfigRef = useRef<{
    finish: FinishId;
    size: SizeLabel;
    price: number;
  }>({ finish: 'celeste-clasico', size: 'M', price: 2890 });

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 12;
      targetRotX = -ny * 8;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const selectFinish = (nextFinish: FinishId) => {
    selectedConfigRef.current.finish = nextFinish;
    setFinish(nextFinish);
  };

  const selectSize = (nextSize: SizeLabel, nextPrice: number) => {
    selectedConfigRef.current.size = nextSize;
    selectedConfigRef.current.price = nextPrice;
    setSize(nextSize);
    setPrice(nextPrice);
  };

  const addToBag = () => {
    const activeCfg = selectedConfigRef.current;
    addItemToBag({
      id: `camiseta-oficial-2026-${activeCfg.size}-${activeCfg.finish}`,
      name: 'Camiseta Edición Oficial 2026',
      finish: activeCfg.finish,
      subtitle: FINISH_META[activeCfg.finish].name,
      variant: `Talle ${activeCfg.size}`,
      price: activeCfg.price,
      image: HERO_JERSEY_IMAGES[activeCfg.finish],
      applyFinishFilter: false,
    });
  };

  const activeScale =
    SIZE_OPTIONS.find((s) => s.size === size)?.scale ?? 1.0;
  const activeJerseySrc = HERO_JERSEY_IMAGES[finish];

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a
            href="#hero"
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
          </a>

          <nav className="header-nav" aria-label="Navegación principal">
            <Link href="/catalogo" className="nav-link nav-link-primary">
              Catálogo
            </Link>
            <a href="#showcase" className="nav-link">
              Detalles
            </a>
            <a href="#craft" className="nav-link">
              Calidad
            </a>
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

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">Nuestra historia en tu piel</h1>
              <p className="hero-sub">
                Diseñada en Uruguay con tela dry-fit respirable y escudo bordado
                en alta definición, lista para alentar desde la tribuna o jugar
                noventa minutos.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary magnetic-btn">
                  Comprar ahora
                </a>
                <Link href="/catalogo" className="btn btn-ghost">
                  Ver catálogo
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="flask-tilt-wrap"
                ref={tiltWrapRef}
                id="flask-tilt-wrap"
              >
                <img
                  src={activeJerseySrc}
                  alt={`Camiseta Edición Oficial 2026 en color ${FINISH_META[finish].name}`}
                  referrerPolicy="no-referrer"
                  className="flask-hero-img jersey-hero-img"
                  id="hero-flask-img"
                  width={600}
                  height={800}
                />
              </div>
              <div className="flask-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="Seleccionar color de camiseta"
              >
                {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
                  const meta = FINISH_META[key];
                  const isActive = finish === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      data-finish={key}
                      aria-checked={isActive}
                      aria-label={`Color ${meta.name}`}
                      onClick={() => selectFinish(key)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ background: meta.dot }}
                      />
                      <span className="swatch-label">{meta.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Scene Editorial Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.title}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <img
                    src={stage.src}
                    alt={stage.alt}
                    referrerPolicy="no-referrer"
                    className="showcase-img"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Escenas de detalle"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`Escena ${i + 1}: ${stage.title}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Match & Pitch Comparison Slider */}
        <section id="thermal" className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <img
                  src={showcaseCalceImg.src}
                  alt="Futbolista con la camiseta Celeste Clásico al atardecer en Montevideo"
                  referrerPolicy="no-referrer"
                  className="comparison-img"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={compareNocheImg.src}
                  alt="Futbolista con la camiseta celeste bajo los reflectores en partido nocturno"
                  referrerPolicy="no-referrer"
                  className="comparison-img"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Comparar partido nocturno y tarde de cancha"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="thermal-copy">
              <h2 className="section-title">De la cancha a la tribuna.</h2>
              <p className="section-sub">
                Confeccionada con microfibra liviana que acompaña cada pique
                bajo reflectores y mantiene la frescura durante toda la tarde.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Escenarios de uso"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Partido nocturno
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Tarde de cancha
                </button>
              </div>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <span className="metric-value">165 g</span>
                  <span className="metric-label">Peso ultraliviano</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">19</span>
                  <span className="metric-label">Departamentos con envío</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">Confección de primera.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <img
                  src={bentoCuelloImg.src}
                  alt="Detalle del cuello redondo anatómico, costuras planas reforzadas y panel lateral microperforado"
                  referrerPolicy="no-referrer"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Cuello y Costuras</h3>
                  <p className="bento-sub">
                    Ribete anatómico en grafito y costuras planas antiroce
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <img
                  src={showcaseDryfitImg.src}
                  alt="Tejido técnico microperforado dry-fit en Celeste Clásico"
                  referrerPolicy="no-referrer"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Tela Dry-Fit</h3>
                  <p className="bento-sub">
                    Ventilación constante y secado ultrarrápido
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">165 g</h3>
                    <p className="bento-sub">Tejido técnico liviano</p>
                  </div>
                  <span className="spec-badge">Dry-Fit Pro</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Color & Size Configurator + Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <div className="order-plinth" aria-hidden="true" />
              <img
                src={activeJerseySrc}
                alt={`Vista previa de Camiseta Edición Oficial 2026 en ${FINISH_META[finish].name}`}
                referrerPolicy="no-referrer"
                className="order-flask-img jersey-order-img"
                id="order-flask-img"
                width={600}
                height={800}
                style={{ transform: `scale(${activeScale})` }}
              />
            </div>

            <div className="order-panel">
              <h2 className="section-title">Camiseta Edición Oficial 2026</h2>
              <p className="order-price" id="order-price">
                {formatUYU(price)}
              </p>

              <div className="config-group">
                <span className="config-label">Color</span>
                <div className="option-row" id="order-finish-row">
                  {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
                    const meta = FINISH_META[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`pill-option${
                          finish === key ? ' is-active' : ''
                        }`}
                        onClick={() => selectFinish(key)}
                      >
                        <span
                          className="dot"
                          style={{ background: meta.dot }}
                        />
                        {meta.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Talle</span>
                <div className="option-row" id="order-size-row">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.size}
                      type="button"
                      className={`pill-option${
                        size === opt.size ? ' is-active' : ''
                      }`}
                      onClick={() => {
                        selectSize(opt.size, opt.price);
                      }}
                    >
                      {opt.size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Tejido</span>
                  <span className="spec-val">
                    Dry-fit respirable microperforado
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Escudo</span>
                  <span className="spec-val">
                    Bordado HD con costuras reforzadas
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Envíos</span>
                  <span className="spec-val">
                    A los 19 departamentos de Uruguay
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full magnetic-btn"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                <span className="btn-label" id="add-to-bag-label">
                  Agregar a la bolsa — {formatUYU(price)}
                </span>
              </button>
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
    </>
  );
}
