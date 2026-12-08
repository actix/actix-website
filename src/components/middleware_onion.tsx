import clsx from "clsx";
import React, { useId, useState } from "react";
import styles from "./middleware_onion.module.scss";

type ScenarioId = "normal" | "early";
type LayerId = "outer" | "middle" | "inner" | "core";
type StepKind = "req" | "res" | "core" | "early";

type Step = {
  n: number;
  layer: LayerId;
  kind: StepKind;
  x: number;
  y: number;
  label: string;
  title: string;
  description: string;
};

type FlowArrow = {
  from: number;
  to: number;
  d: string;
  kind: "req" | "res" | "early";
};

type Scenario = {
  overview: React.ReactNode;
  steps: Step[];
  arrows: FlowArrow[];
  skippedLayers: LayerId[];
};

const scenarios: Record<ScenarioId, Scenario> = {
  normal: {
    overview: (
      <>
        Each <code>.wrap()</code> call adds an outer skin around everything registered before it.
        The request travels inward through the layers (1 → 4), and the response travels back out in
        reverse order (5 → 7). Select any numbered step to trace it.
      </>
    ),
    steps: [
      {
        n: 1,
        layer: "outer",
        kind: "req",
        x: 178,
        y: 168,
        label: "before next",
        title: "Step 1 · Logger (request)",
        description:
          "The last .wrap() is the outermost skin, so Logger runs first. It records the start time and calls next.call(req).await? to pass the request inward.",
      },
      {
        n: 2,
        layer: "middle",
        kind: "req",
        x: 306,
        y: 168,
        label: "before next",
        title: "Step 2 · Auth (request)",
        description:
          "Auth checks the request credentials. They are valid, so it calls next.call(req).await? to pass the request inward.",
      },
      {
        n: 3,
        layer: "inner",
        kind: "req",
        x: 434,
        y: 168,
        label: "before next",
        title: "Step 3 · Headers (request)",
        description:
          "Headers is the innermost middleware (1st .wrap()). It runs pre-processing and calls next.call(req).await? to invoke the route handler.",
      },
      {
        n: 4,
        layer: "core",
        kind: "core",
        x: 567,
        y: 156,
        label: "",
        title: "Step 4 · Handler (core)",
        description:
          "The route handler at the center of the onion handles GET / and builds the HTTP response.",
      },
      {
        n: 5,
        layer: "inner",
        kind: "res",
        x: 434,
        y: 226,
        label: "after next",
        title: "Step 5 · Headers (response)",
        description:
          "Execution resumes right after next.call(req).await? inside Headers. It adds response headers and returns Ok(res) outward.",
      },
      {
        n: 6,
        layer: "middle",
        kind: "res",
        x: 306,
        y: 226,
        label: "after next",
        title: "Step 6 · Auth (response)",
        description:
          "Execution resumes inside Auth after next.call(req).await?. It can inspect or modify the response before returning it outward.",
      },
      {
        n: 7,
        layer: "outer",
        kind: "res",
        x: 178,
        y: 226,
        label: "after next",
        title: "Step 7 · Logger (response)",
        description:
          "Logger runs last on the way out, recording the final status code and total elapsed time before the response reaches the client.",
      },
    ],
    arrows: [
      { from: 0, to: 1, d: "M 84 168 L 160 168", kind: "req" },
      { from: 1, to: 2, d: "M 194 168 L 288 168", kind: "req" },
      { from: 2, to: 3, d: "M 322 168 L 416 168", kind: "req" },
      { from: 3, to: 4, d: "M 450 168 L 494 168", kind: "req" },
      { from: 4, to: 5, d: "M 498 226 L 452 226", kind: "res" },
      { from: 5, to: 6, d: "M 418 226 L 324 226", kind: "res" },
      { from: 6, to: 7, d: "M 290 226 L 196 226", kind: "res" },
      { from: 7, to: 8, d: "M 162 226 L 86 226", kind: "res" },
    ],
    skippedLayers: [],
  },
  early: {
    overview: (
      <>
        A middleware can stop request processing and return a response early without calling{" "}
        <code>next.call(req)</code>. Inner layers (Headers and Handler) are skipped, while outer
        layers (Logger) still run on the way out.
      </>
    ),
    steps: [
      {
        n: 1,
        layer: "outer",
        kind: "req",
        x: 178,
        y: 168,
        label: "before next",
        title: "Step 1 · Logger (request)",
        description:
          "Logger runs first as the outermost skin, records the start time, and passes the request inward to Auth.",
      },
      {
        n: 2,
        layer: "middle",
        kind: "early",
        x: 306,
        y: 168,
        label: "returns 401!",
        title: "Step 2 · Auth (early return 401)",
        description:
          "Auth rejects the missing API key and returns a 401 Unauthorized response without calling next.call(req). Headers and Handler do not run.",
      },
      {
        n: 3,
        layer: "outer",
        kind: "early",
        x: 178,
        y: 226,
        label: "logs 401",
        title: "Step 3 · Logger (response)",
        description:
          "Because Logger wraps Auth, Logger still receives the 401 response on the way out and logs it before returning it to the client.",
      },
    ],
    arrows: [
      { from: 0, to: 1, d: "M 84 168 L 160 168", kind: "req" },
      { from: 1, to: 2, d: "M 194 168 L 288 168", kind: "req" },
      { from: 2, to: 3, d: "M 322 168 C 356 168 356 226 312 226 L 196 226", kind: "early" },
      { from: 3, to: 4, d: "M 162 226 L 86 226", kind: "early" },
    ],
    skippedLayers: ["inner", "core"],
  },
};

function fillForKind(kind: StepKind): string {
  switch (kind) {
    case "req":
      return "var(--onion-req-fill)";
    case "early":
      return "var(--onion-early-fill)";
    case "core":
      return "var(--onion-res-fill)";
    case "res":
      return "var(--onion-res-fill)";
  }
}

/** Interactive onion-skin diagram explaining Actix Web middleware execution order. */
const MiddlewareOnion = () => {
  const uid = useId();
  const [mode, setMode] = useState<ScenarioId>("normal");
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const scenario = scenarios[mode];
  const current = activeStep ? (scenario.steps.find((step) => step.n === activeStep) ?? null) : null;

  const reqMarkerId = `${uid}-arrow-req`;
  const resMarkerId = `${uid}-arrow-res`;
  const earlyMarkerId = `${uid}-arrow-early`;

  const switchMode = (nextMode: ScenarioId) => {
    setMode(nextMode);
    setActiveStep(null);
  };

  const stepPrev = () => {
    const count = scenario.steps.length;
    setActiveStep((prev) => (prev === null ? count : prev > 1 ? prev - 1 : count));
  };

  const stepNext = () => {
    const count = scenario.steps.length;
    setActiveStep((prev) => (prev === null ? 1 : prev < count ? prev + 1 : 1));
  };

  const isLayerSkipped = (layer: LayerId) => scenario.skippedLayers.includes(layer);
  const isLayerActive = (layer: LayerId) => current?.layer === layer;
  const isLayerDimmed = (layer: LayerId) =>
    isLayerSkipped(layer) || (current !== null && current.layer !== layer);

  return (
    <figure className={styles.root} aria-label="Middleware onion-skin execution order diagram">
      <div className={styles.controls}>
        <div className={styles.tablist} role="tablist" aria-label="Middleware flow scenario">
          <button
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={mode === "normal"}
            onClick={() => switchMode("normal")}
          >
            Normal request
          </button>
          <button
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={mode === "early"}
            onClick={() => switchMode("early")}
          >
            Early return (401)
          </button>
        </div>

        <div className={styles.stepControls} aria-label="Step through execution">
          <button
            type="button"
            className={styles.stepButton}
            onClick={stepPrev}
            aria-label="Previous step"
          >
            ← Prev
          </button>
          <button
            type="button"
            className={clsx(styles.stepButton, { [styles.stepButtonActive]: activeStep === null })}
            onClick={() => setActiveStep(null)}
          >
            All steps
          </button>
          <button
            type="button"
            className={styles.stepButton}
            onClick={stepNext}
            aria-label="Next step"
          >
            Next →
          </button>
        </div>
      </div>

      <div className={styles.codePanel} aria-label="Middleware registration order">
        <div className={styles.codeLine}>
          <span className={clsx(styles.dot, styles.dotNone)} aria-hidden="true" />
          <span>App::new()</span>
        </div>

        <div
          className={clsx(styles.codeLine, {
            [styles.codeLineHighlighted]: isLayerActive("inner"),
            [styles.codeLineDimmed]: isLayerDimmed("inner"),
          })}
        >
          <span className={clsx(styles.dot, styles.dotInner)} aria-hidden="true" />
          <span>{"    .wrap(from_fn(headers))  "}</span>
          <span className={styles.comment}>{"// 1st .wrap() → innermost layer (wraps Handler)"}</span>
        </div>

        <div
          className={clsx(styles.codeLine, {
            [styles.codeLineHighlighted]: isLayerActive("middle"),
            [styles.codeLineDimmed]: isLayerDimmed("middle"),
          })}
        >
          <span className={clsx(styles.dot, styles.dotMiddle)} aria-hidden="true" />
          <span>{"    .wrap(from_fn(auth))     "}</span>
          <span className={styles.comment}>{"// 2nd .wrap() → middle layer (wraps Headers)"}</span>
        </div>

        <div
          className={clsx(styles.codeLine, {
            [styles.codeLineHighlighted]: isLayerActive("outer"),
            [styles.codeLineDimmed]: isLayerDimmed("outer"),
          })}
        >
          <span className={clsx(styles.dot, styles.dotOuter)} aria-hidden="true" />
          <span>{"    .wrap(from_fn(logger))   "}</span>
          <span className={styles.comment}>{"// 3rd .wrap() → outermost layer (runs first!)"}</span>
        </div>

        <div
          className={clsx(styles.codeLine, {
            [styles.codeLineHighlighted]: isLayerActive("core"),
            [styles.codeLineDimmed]: isLayerDimmed("core"),
          })}
        >
          <span className={clsx(styles.dot, styles.dotCore)} aria-hidden="true" />
          <span>{'    .route("/", web::get().to(handler))'}</span>
        </div>
      </div>

      <div className={styles.diagramBox}>
        <svg
          className={styles.svg}
          viewBox="0 0 700 326"
          role="img"
          aria-label="Concentric onion layers showing Logger wrapping Auth wrapping Headers wrapping Handler"
        >
          <defs>
            <marker
              id={reqMarkerId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--onion-req)" />
            </marker>
            <marker
              id={resMarkerId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--onion-res)" />
            </marker>
            <marker
              id={earlyMarkerId}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--onion-early)" />
            </marker>
          </defs>

          <g>
            <rect
              x="6"
              y="130"
              width="76"
              height="132"
              rx="12"
              fill="var(--ifm-color-emphasis-100)"
              stroke="var(--onion-border)"
              strokeWidth="1.5"
            />
            <text
              x="44"
              y="189"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="var(--ifm-font-color-base)"
            >
              Client
            </text>
            <text
              x="44"
              y="206"
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--onion-muted)"
            >
              HTTP
            </text>
          </g>

          <text
            x="98"
            y="156"
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="var(--onion-req)"
          >
            REQ
          </text>
          <text
            x="98"
            y="246"
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill={mode === "early" ? "var(--onion-early)" : "var(--onion-res)"}
          >
            RES
          </text>

          <g
            className={clsx(styles.shell, {
              [styles.shellDimmed]: isLayerDimmed("outer"),
              [styles.shellActive]: isLayerActive("outer"),
            })}
          >
            <rect
              x="114"
              y="14"
              width="576"
              height="298"
              rx="24"
              fill="var(--onion-outer-bg)"
              stroke="var(--onion-outer-border)"
              strokeWidth="1.75"
              strokeDasharray={isLayerSkipped("outer") ? "5 4" : undefined}
            />
            <circle cx="133" cy="34" r="5" fill="var(--onion-outer)" />
            <text x="145" y="38.5" fontSize="13" fontWeight="700" fill="var(--ifm-font-color-base)">
              Logger
            </text>
            <rect x="198" y="24" width="132" height="19" rx="9.5" fill="var(--onion-outer-pill)" />
            <text
              x="264"
              y="37"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill="var(--onion-outer)"
            >
              3rd .wrap() · outermost
            </text>
          </g>

          <g
            className={clsx(styles.shell, {
              [styles.shellDimmed]: isLayerDimmed("middle"),
              [styles.shellActive]: isLayerActive("middle"),
            })}
          >
            <rect
              x="242"
              y="52"
              width="430"
              height="244"
              rx="18"
              fill="var(--onion-middle-bg)"
              stroke="var(--onion-middle-border)"
              strokeWidth="1.75"
              strokeDasharray={isLayerSkipped("middle") ? "5 4" : undefined}
            />
            <circle cx="261" cy="72" r="5" fill="var(--onion-middle)" />
            <text x="273" y="76.5" fontSize="13" fontWeight="700" fill="var(--ifm-font-color-base)">
              Auth
            </text>
            <rect x="312" y="62" width="114" height="19" rx="9.5" fill="var(--onion-middle-pill)" />
            <text
              x="369"
              y="75"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill="var(--onion-middle)"
            >
              2nd .wrap() · middle
            </text>
          </g>

          <g
            className={clsx(styles.shell, {
              [styles.shellDimmed]: isLayerDimmed("inner"),
              [styles.shellActive]: isLayerActive("inner"),
            })}
          >
            <rect
              x="370"
              y="90"
              width="284"
              height="190"
              rx="14"
              fill="var(--onion-inner-bg)"
              stroke="var(--onion-inner-border)"
              strokeWidth="1.75"
              strokeDasharray={isLayerSkipped("inner") ? "5 4" : undefined}
            />
            <circle cx="389" cy="110" r="5" fill="var(--onion-inner)" />
            <text
              x="401"
              y="114.5"
              fontSize="13"
              fontWeight="700"
              fill="var(--ifm-font-color-base)"
            >
              Headers
            </text>
            <rect x="462" y="100" width="128" height="19" rx="9.5" fill="var(--onion-inner-pill)" />
            <text
              x="526"
              y="113"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill="var(--onion-inner)"
            >
              1st .wrap() · innermost
            </text>
          </g>

          <g
            className={clsx(styles.shell, {
              [styles.shellDimmed]: isLayerDimmed("core"),
              [styles.shellActive]: isLayerActive("core"),
            })}
          >
            <rect
              x="498"
              y="130"
              width="138"
              height="132"
              rx="11"
              fill="var(--onion-core-bg)"
              stroke="var(--onion-core-border)"
              strokeWidth="2"
              strokeDasharray={isLayerSkipped("core") ? "5 4" : undefined}
            />
            <text
              x="567"
              y="186"
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="var(--ifm-font-color-base)"
            >
              Handler
            </text>
            <text
              x="567"
              y="205"
              textAnchor="middle"
              fontFamily="var(--ifm-font-family-monospace)"
              fontSize="11.5"
              fill="var(--onion-core)"
            >
              GET /
            </text>
            <text
              x="567"
              y="224"
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--onion-muted)"
            >
              {mode === "early" ? "not reached" : "builds response"}
            </text>
          </g>

          <g>
            {scenario.arrows.map((arrow) => {
              const stroke =
                arrow.kind === "req"
                  ? "var(--onion-req)"
                  : arrow.kind === "early"
                    ? "var(--onion-early)"
                    : "var(--onion-res)";
              const markerEnd =
                arrow.kind === "req"
                  ? `url(#${reqMarkerId})`
                  : arrow.kind === "early"
                    ? `url(#${earlyMarkerId})`
                    : `url(#${resMarkerId})`;
              const highlighted =
                current === null ||
                arrow.to === current.n ||
                (arrow.from === current.n && current.n === scenario.steps.length);

              return (
                <path
                  key={`${mode}-${arrow.from}-${arrow.to}`}
                  d={arrow.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={highlighted && current !== null ? 2.8 : 2.2}
                  strokeLinecap="round"
                  markerEnd={markerEnd}
                  className={clsx(styles.arrow, { [styles.arrowDimmed]: !highlighted })}
                />
              );
            })}

            {mode === "early" && (
              <g opacity="0.9">
                <rect
                  x="396"
                  y="184"
                  width="76"
                  height="22"
                  rx="11"
                  fill="var(--onion-surface)"
                  stroke="var(--onion-border)"
                  strokeWidth="1"
                />
                <text
                  x="434"
                  y="199"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="var(--onion-muted)"
                >
                  skipped
                </text>
              </g>
            )}
          </g>

          <g>
            {scenario.steps.map((step) => {
              const isHighlighted = current === null || current.n === step.n;
              const fill = fillForKind(step.kind);

              return (
                <g
                  key={`${mode}-step-${step.n}`}
                  className={clsx(styles.stepNode, { [styles.stepNodeDimmed]: !isHighlighted })}
                  role="button"
                  tabIndex={0}
                  aria-label={step.title}
                  aria-pressed={current?.n === step.n}
                  onClick={() => setActiveStep((prev) => (prev === step.n ? null : step.n))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActiveStep((prev) => (prev === step.n ? null : step.n));
                    }
                  }}
                >
                  {current?.n === step.n && (
                    <circle
                      cx={step.x}
                      cy={step.y}
                      r="19"
                      fill="none"
                      stroke={fill}
                      strokeWidth="2"
                      opacity="0.35"
                    />
                  )}
                  <circle
                    cx={step.x}
                    cy={step.y}
                    r="14"
                    fill={fill}
                    stroke="var(--onion-surface)"
                    strokeWidth="2"
                  />
                  <text
                    x={step.x}
                    y={step.y + 4.5}
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    {step.n}
                  </text>
                  {step.label && (
                    <text
                      x={step.x}
                      y={step.y + 27}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={step.kind === "early" ? "600" : "500"}
                      fill={step.kind === "early" ? "var(--onion-early)" : "var(--onion-muted)"}
                    >
                      {step.label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <figcaption className={styles.caption} aria-live="polite">
        {current ? (
          <div>
            <div className={styles.stepBadgeRow}>
              <span className={styles.stepPill} style={{ background: fillForKind(current.kind) }}>
                {current.title}
              </span>
            </div>
            <p>{current.description}</p>
          </div>
        ) : (
          <p>{scenario.overview}</p>
        )}

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendSwatch} style={{ background: "var(--onion-req)" }} />
            Incoming request (before <code>next.call</code>)
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendSwatch} style={{ background: "var(--onion-res)" }} />
            Outgoing response (after <code>next.call</code>)
          </span>
          {mode === "early" && (
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: "var(--onion-early)" }} />
              Early return (skips inner layers)
            </span>
          )}
        </div>
      </figcaption>
    </figure>
  );
};

export default MiddlewareOnion;
