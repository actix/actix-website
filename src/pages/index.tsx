import clsx from "clsx";
import React from "react";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import Layout from "@theme/Layout";
import CodeBlock from "@site/src/components/code_block";
import CodeTabs from "@site/src/components/code_tabs";
import Speedometer from "@site/src/components/speedometer";
import InstallCommand from "@site/src/components/install_command";
import vars from "@site/vars";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.scss";
import activity from "@site/src/data/project-activity.json";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faPause,
  faPlay,
  faShieldAlt,
  faTachometerAlt,
  faStar,
  faToolbox,
  faServer,
} from "@fortawesome/free-solid-svg-icons";

const HTTP_ARENA_URL =
  "https://http-arena.com/#sort=rps:-1&type=flagship&tuned=0&q=rust%2Cgo%2Cpython%2Cruby%2Cnode%2Celixir%2Cc%2B%2B%2Cc%23";

const Home = () => {
  const { siteConfig } = useDocusaurusContext();

  return (
    <Layout title="The Most Pragmatic Web Framework For Rust" description={siteConfig.tagline}>
      <Hero />
      <main className={styles.main}>
        <Highlights />
        <Examples />
      </main>
    </Layout>
  );
};

const activityDownloads = (value: number, locale: string) =>
  new Intl.NumberFormat(locale === "en" ? "en-US" : locale, {
    notation: "compact",
    compactDisplay: "long",
    maximumFractionDigits: 1,
  }).format(Math.floor(value / 1_000_000) * 1_000_000);

const getHighlights = (locale: string) => [
  {
    icon: faShieldAlt,
    title: <Translate id="home.highlights.typeSafety.title">Strong Type Safety</Translate>,
    description: (
      <Translate id="home.highlights.typeSafety.description">
        Typed requests and responses make handler contracts explicit.
      </Translate>
    ),
  },
  {
    icon: faToolbox,
    title: <Translate id="home.highlights.batteriesIncluded.title">Batteries Included</Translate>,
    description: (
      <Translate id="home.highlights.batteriesIncluded.description">
        Get started fast with an extensive first-party ecosystem.
      </Translate>
    ),
  },
  {
    icon: faServer,
    title: (
      <Translate id="home.highlights.trustedInProduction.title">Trusted in Production</Translate>
    ),
    description: (
      <Translate
        id="home.highlights.trustedInProduction.description"
        values={{
          downloads: (
            <a href="https://crates.io/crates/actix-web" target="_blank" rel="noopener noreferrer">
              <Translate
                id="home.highlights.trustedInProduction.downloads"
                values={{ count: activityDownloads(activity.downloads, locale) }}
              >
                {"{count} downloads"}
              </Translate>
            </a>
          ),
        }}
      >
        {"Over {downloads} and counting."}
      </Translate>
    ),
  },
  {
    icon: faTachometerAlt,
    title: <Translate id="home.highlights.performance.title">Built for Performance</Translate>,
    description: (
      <>
        <Translate id="home.highlights.performance.description">
          High throughput. Low latency. Tiny memory requirements.
        </Translate>
        <br />
        <a href={HTTP_ARENA_URL} target="_blank" rel="noopener noreferrer">
          <Translate id="home.highlights.performance.benchmarks">
            Verified by independent benchmarks.
          </Translate>
        </a>
      </>
    ),
  },
];

const requestPaths = [
  {
    path: "M-1800 -77.5 L-350 -77.5 C-80 -77.5 110 31.6 260 165 C410 26.2 600 -87.4 850 -87.4 L1800 -87.4",
    duration: 1.379,
    delay: -0.19,
    dash: "5 25 18 103 8 51 26 148 4 41 12 83",
  },
  {
    path: "M-1800 -6.6 L-350 -6.6 C-80 -6.6 110 70.6 260 165 C410 60.7 600 -24.7 850 -24.7 L1800 -24.7",
    duration: 2.109,
    delay: -0.507,
    dash: "22 129 4 20 7 67 15 167 5 43 9 92",
  },
  {
    path: "M-1800 66 L-350 66 C-80 66 110 110.6 260 165 C410 105.1 600 56.1 850 56.1 L1800 56.1",
    duration: 1.267,
    delay: -0.824,
    dash: "4 37 9 22 21 123 6 174 13 57 3 82",
  },
  {
    path: "M-1800 132 L-350 132 C-80 132 110 146.9 260 165 C410 142.3 600 123.8 850 123.8 L1800 123.8",
    duration: 1.655,
    delay: -1.141,
    dash: "12 75 3 150 24 47 8 27 5 113 17 65",
  },
  {
    path: "M-1800 191.4 L-350 191.4 C-80 191.4 110 179.5 260 165 C410 183.2 600 198 850 198 L1800 198",
    duration: 1.972,
    delay: -1.458,
    dash: "7 169 19 38 4 62 11 121 25 22 6 88",
  },
  {
    path: "M-1800 260.7 L-350 260.7 C-80 260.7 110 217.6 260 165 C410 214.9 600 255.8 850 255.8 L1800 255.8",
    duration: 1.439,
    delay: -1.775,
    dash: "28 58 5 134 9 33 3 96 16 158 7 43",
  },
  {
    path: "M-1800 310.2 L-350 310.2 C-80 310.2 110 244.9 260 165 C410 253.9 600 326.7 850 326.7 L1800 326.7",
    duration: 2.275,
    delay: -2.092,
    dash: "6 87 14 27 4 184 23 64 8 124 3 36",
  },
  {
    path: "M-1800 363 L-350 363 C-80 363 110 273.9 260 165 C410 275.7 600 366.3 850 366.3 L1800 366.3",
    duration: 1.282,
    delay: -2.409,
    dash: "9 47 4 139 18 85 6 24 27 172 5 60",
  },
  {
    path: "M-1800 402.6 L-350 402.6 C-80 402.6 110 295.7 260 165 C410 295.7 600 402.6 850 402.6 L1800 402.6",
    duration: 1.994,
    delay: -2.726,
    dash: "3 110 24 29 7 153 12 52 5 76 19 128",
  },
  {
    path: "M-1800 450 L-350 450 C-80 450 110 321.8 260 165 C410 327.3 600 460 850 460 L1800 460",
    duration: 1.628,
    delay: -3.043,
    dash: "17 160 5 50 11 25 4 118 22 66 8 100",
  },
];

const Hero = () => {
  const [motionPaused, setMotionPaused] = React.useState(false);

  return (
    <header id="hero" className={styles.requestHero}>
      <div className={styles.blueLayout}>
        <div className={styles.copy}>
          <div className={styles.compactLogo} aria-hidden="true" />
          <h1>
            <span className={styles.taglineContext}>
              <Translate
                id="home.hero.tagline"
                values={{
                  qualities: (
                    <span className={styles.taglineEmphasis}>
                      <Translate id="home.hero.qualities">
                        powerful, pragmatic, and extremely fast
                      </Translate>
                    </span>
                  ),
                }}
              >
                {"Actix Web is a {qualities} web framework for Rust"}
              </Translate>
            </span>
          </h1>
          <div className={styles.blueActions}>
            <Link className={styles.start} to={useBaseUrl("docs/getting-started")}>
              <Translate id="home.getStarted">Get Started</Translate>
            </Link>
            <a href={HTTP_ARENA_URL}>
              <Translate id="home.seeBenchmarks">See Benchmarks</Translate>
            </a>
          </div>
          <ProjectActivity />
        </div>
        <div className={clsx(styles.art, motionPaused && styles.paused)}>
          <svg
            viewBox="0 0 520 350"
            role="img"
            aria-label={translate({
              id: "home.hero.illustration",
              message: "Request Constellation with the Actix Web logo",
            })}
          >
            <defs>
              <linearGradient id="traffic-fade" gradientUnits="userSpaceOnUse" x1="-1200" x2="1100">
                <stop offset="0%" stopColor="white" stopOpacity="0" />
                <stop offset="24%" stopColor="white" stopOpacity="0.08" />
                <stop offset="41%" stopColor="white" stopOpacity="0.08" />
                <stop offset="52%" stopColor="white" stopOpacity="0.3" />
                <stop offset="60%" stopColor="white" />
                <stop offset="70%" stopColor="white" />
                <stop offset="79%" stopColor="white" stopOpacity="0.4" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask
                id="traffic-mask"
                maskUnits="userSpaceOnUse"
                x="-1800"
                y="-400"
                width="3600"
                height="1200"
              >
                <rect x="-1800" y="-400" width="3600" height="1200" fill="url(#traffic-fade)" />
              </mask>
            </defs>
            <g mask="url(#traffic-mask)">
              {requestPaths.map(({ path, duration, delay, dash }) => (
                <g key={path}>
                  <path d={path} className={styles.track} />
                  <path
                    d={path}
                    className={styles.pulse}
                    style={
                      {
                        "--pulse-distance": -dash
                          .split(" ")
                          .reduce((sum, value) => sum + Number(value), 0),
                        animationDuration: `${duration}s`,
                        animationDelay: `${delay}s`,
                        strokeDasharray: dash,
                      } as React.CSSProperties
                    }
                  />
                </g>
              ))}
            </g>
            <circle cx="260" cy="165" r="65" className={styles.disc} />
            <image
              href={useBaseUrl("img/logo.png")}
              x="210"
              y="115"
              width="100"
              height="100"
              className={styles.emblem}
            />
          </svg>
        </div>
      </div>
      <button
        className={styles.motion}
        onClick={() => setMotionPaused(!motionPaused)}
        type="button"
        aria-label={motionPaused ? resumeAnimationLabel : pauseAnimationLabel}
        title={motionPaused ? resumeAnimationLabel : pauseAnimationLabel}
        aria-pressed={motionPaused}
      >
        <FontAwesomeIcon icon={motionPaused ? faPlay : faPause} aria-hidden="true" />
      </button>
    </header>
  );
};

const resumeAnimationLabel = translate({
  id: "home.animation.resume",
  message: "Resume Animation",
});
const pauseAnimationLabel = translate({ id: "home.animation.pause", message: "Pause Animation" });

const activityStars = (value: number, locale: string) =>
  new Intl.NumberFormat(locale === "en" ? "en-US" : locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

const activityDate = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-US" : locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));

const ProjectActivity = () => {
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext();

  return (
    <ul
      className={styles.activity}
      aria-label={translate({ id: "home.activity.label", message: "Actix Web project activity" })}
    >
      <li>
        <a href="https://github.com/actix/actix-web">
          <FontAwesomeIcon icon={faStar} aria-hidden="true" />
          <span>
            <Translate
              id="home.activity.stars"
              values={{
                count: <strong>{activityStars(activity.stars, currentLocale)}</strong>,
              }}
            >
              {"{count} GitHub stars"}
            </Translate>
          </span>
        </a>
      </li>
      <li>
        <a href={`https://github.com/actix/actix-web/releases/tag/${activity.release.tag}`}>
          <strong>{activity.release.tag.replace("actix-web-", "")}</strong>
          <span className={styles.releaseDate}>
            <Translate
              id="home.activity.released"
              values={{
                date: (
                  <time dateTime={activity.release.date}>
                    {activityDate(activity.release.date, currentLocale)}
                  </time>
                ),
              }}
            >
              {"Released {date}"}
            </Translate>
          </span>
        </a>
      </li>
    </ul>
  );
};

const Highlights = () => {
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext();

  const highlights = getHighlights(currentLocale);

  return (
    <>
      <section id="highlights" className={styles.highlights}>
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="row">
                {highlights.map((highlight, idx) => (
                  <div className={clsx("col col--6", styles.highlight)} key={idx}>
                    <div className="item">
                      <div className={styles.header}>
                        <div className={styles.icon}>
                          <FontAwesomeIcon icon={highlight.icon} size="lg" />
                        </div>
                        <h2 className={styles.title}>{highlight.title}</h2>
                      </div>
                      <p>{highlight.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

const Examples = () => {
  return (
    <div className={styles.examples}>
      <div className={styles.example}>
        <div className={styles.exampleContent}>
          <div className={styles.featureText}>
            <h3 className={styles.featureTitle}>Hello, World!</h3>
            <p>
              Start with a route and a handler. Actix Web matches incoming requests to your routes
              by path and method, then calls the right handler to build a response.
            </p>
            <InstallCommand command={`cargo add actix-web@${vars.actixWebMajorVersion}`} />
          </div>
          <div className={styles.example__code}>
            <CodeTabs label="How do you feel about macros?">
              <CodeTabs.Tab
                id="macros"
                label={
                  <>
                    <span aria-hidden="true">❤️</span> I love macros
                  </>
                }
              >
                <CodeBlock example="request-routing" file="main.rs" section="request-routing" />
              </CodeTabs.Tab>
              <CodeTabs.Tab
                id="manual"
                label={
                  <>
                    <span aria-hidden="true">😈</span> Macros are evil
                  </>
                }
              >
                <CodeBlock example="request-routing" file="manual.rs" section="request-routing" />
              </CodeTabs.Tab>
            </CodeTabs>
          </div>
        </div>
      </div>
      <div className={styles.example}>
        <div className={styles.exampleContent}>
          <div className={styles.featureText}>
            <h3 className={styles.featureTitle}>Powerful Extractors</h3>
            <p>
              Just ask for what you need. <Link to="/docs/extractors">Extractors</Link> turn request
              data into ready-to-use types, just by adding a function parameter.
            </p>
            <p>
              From JSON and query parameters to typed headers and file uploads, the parsing is
              handled for you. Less boilerplate. Cleaner handlers.
            </p>
          </div>
          <div className={styles.example__code}>
            <CodeTabs label="Extractor examples">
              <CodeTabs.Tab id="json" label="JSON">
                <CodeBlock example="powerful-extractors" section="powerful-extractors" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="json-or-form" label="JSON or Form">
                <CodeBlock example="easy-form-handling" section="easy-form-handling" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="query" label="Query">
                <CodeBlock example="powerful-extractors" file="query.rs" section="query" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="headers" label="Headers">
                <CodeBlock example="powerful-extractors" file="headers.rs" section="headers" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="auth" label="Auth">
                <CodeBlock example="powerful-extractors" file="auth.rs" section="auth" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="multipart" label="Multipart">
                <CodeBlock example="powerful-extractors" file="multipart.rs" section="multipart" />
              </CodeTabs.Tab>
            </CodeTabs>
          </div>
        </div>
      </div>
      <div className={styles.example}>
        <div className={styles.exampleContent}>
          <div className={styles.featureText}>
            <h3 className={styles.featureTitle}>Batteries Included</h3>
            <p>
              The Actix Web team maintains a whole ecosystem of flexible and high quality crates for
              building real apps. Get off the ground without reinventing the things you expect to be
              there.
            </p>
            <p>
              Add the crates your application needs, with documentation and examples to get you
              started.
            </p>
          </div>
          <div className={styles.example__code}>
            <CodeTabs label="Batteries included examples">
              <CodeTabs.Tab id="tls" label="TLS">
                <CodeBlock example="server" file="rustls.rs" section="battery" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="websockets" label="WebSockets">
                <CodeBlock example="websockets" file="battery.rs" section="battery" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="sse" label="SSE">
                <CodeBlock example="server-sent-events" file="battery.rs" section="battery" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="cors" label="CORS">
                <CodeBlock example="batteries-included" file="cors.rs" section="cors" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="sessions" label="Sessions">
                <CodeBlock example="middleware" file="user_sessions.rs" section="battery" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="files" label="Static Files">
                <CodeBlock example="static-files" file="precompressed.rs" section="battery" />
              </CodeTabs.Tab>
              <CodeTabs.Tab id="observability" label="Observability">
                <CodeBlock
                  example="batteries-included"
                  file="observability.rs"
                  section="observability"
                />
              </CodeTabs.Tab>
            </CodeTabs>
          </div>
        </div>
      </div>
      <section className={styles.example} aria-labelledby="performance-title">
        <div className={styles.exampleContent}>
          <div className={styles.featureText}>
            <h3
              id="performance-title"
              className={clsx(styles.featureTitle, styles.performanceTitle)}
            >
              It's Fast <span className={styles.performanceAside}>(Blazing Fast)</span>
            </h3>
            <p>Actix Web tops benchmarks on high- and low-resource machines.</p>
            <p>
              The unique architecture keeps tail latencies low while providing massive throughput on
              your workloads.
            </p>
          </div>
          <figure className={styles.performanceDetails}>
            <a
              className={styles.benchmarkLink}
              href={HTTP_ARENA_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Explore HTTP Arena benchmarks (opens in a new tab)"
              title="Explore HTTP Arena benchmarks"
            >
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" />
            </a>
            <Speedometer />
            <div className={styles.memoryResult}>
              <p className={styles.memoryMetric}>
                <strong>10 MiB</strong>
                <span>tiny memory overhead</span>
              </p>
            </div>
          </figure>
        </div>
      </section>
    </div>
  );
};

export default Home;
