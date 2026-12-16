import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';

import RenderSlideshow from '@site/src/components/RenderSlideshow';
import slides from '@site/src/components/RenderSlideshow/slides';

import styles from './index.module.css';

const CARDS = [
  {
    icon: '🚀',
    title: 'Starboost',
    desc: 'Reusable Earth–Moon transfer bus. Delivers any Starboost Module to lunar approach and free-returns to Earth, then aerobrakes to LEO.',
    to: '/docs/starboost',
  },
  {
    icon: '📦',
    title: 'Starboost Modules',
    desc: 'Stage 3 deployable payloads: anchor foundations, habitats, solar arrays, crater mirrors, mass driver track, and more.',
    to: '/docs/modules/',
  },
  {
    icon: '🗼',
    title: 'Startower',
    desc: 'Self-anchoring gondola tower. Lands autonomously, drills into regolith, and deploys the cable sheave.',
    to: '/docs/modules/startower',
  },
  {
    icon: '🚡',
    title: 'Transit System',
    desc: 'Circulating gondola, funicular, and future tram network around the Shackleton Crater rim.',
    to: '/docs/transit',
  },
];

export default function Home() {
  const { siteConfig } = useDocusaurusContext();

  return (
    <Layout title={siteConfig.title} description={siteConfig.tagline}>
      <main>
        <div className={styles.heroBanner}>
          <div className={styles.moonGlow} />
          <h1 className={styles.heroTitle}>Luna Base Alpha</h1>
          <p className={styles.heroTagline}>{siteConfig.tagline}</p>
          <p className={styles.heroSub}>
            Shackleton Crater rim · 89.67 °S · Lunar South Pole
          </p>
          <Link className={`button button--primary button--lg ${styles.ctaButton}`} to="/docs/intro">
            Read the Docs
          </Link>
        </div>

        <div className={styles.slideshowSection}>
          <RenderSlideshow slides={slides} />
        </div>

        <section className={styles.cardsSection}>
          <p className={styles.summary}>
            Luna Base Alpha is a concept design for a modular base on the rim of Shackleton Crater,
            near the lunar south pole. Each module is a self-contained unit sized to fit inside, or
            attach to, a Starship, so the base grows one flight at a time. The catalogue covers
            habitats, power, resource extraction, construction and transport, with a spec page and 3D
            model for every module.
          </p>
          <div className={styles.cardsGrid}>
            {CARDS.map(({ icon, title, desc, to }) => (
              <Link key={title} to={to} className={styles.card}>
                <div className={styles.cardIcon}>{icon}</div>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p className={styles.cardDesc}>{desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
