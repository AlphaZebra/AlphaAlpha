/**
 * How each of this site's components looks in the page editor: the same elements and classes as
 * its Astro template in src/components/, so the site's own CSS (loaded into the editor, scoped as
 * Astro scopes it) styles it as it looks on the live page. Each view is a plain function of:
 *
 *   p       the component's props, with defaults filled in and expressions worked out
 *   Text    <Text name="title" />: a text prop, edited where it shows (read-only if it's code)
 *   ListText  <ListText name="items" index={i} field="title" />: text in one item of a list prop
 *   Slot    <Slot className="…" />: where the component's content (inner blocks) goes; `root` when
 *           it is the component's outer element, `contents` when the content sits straight among
 *           other elements, `tag` for an element other than a div
 *   has     has('kicker'): whether a prop is set
 *   data    what components read for themselves: site settings, author bios, booking times,
 *           and image(name) for an image file name
 *
 * The editor adds the component's scope attribute to every element a view draws, and the block's
 * own props (selection, toolbar) to its outer element. When a component's template changes, change
 * its view here to match. This folder may import only its own files, react and @wordpress/icons.
 */


const cx = (...parts) =>
  parts
    .flatMap((p) => (p && typeof p === 'object' ? Object.entries(p).filter(([, on]) => on).map(([k]) => k) : [p]))
    .filter(Boolean)
    .join(' ');

/** The editor shows links but doesn't follow them. */
const stay = (e) => e.preventDefault();

function Section({ p, Slot }) {
  return (
    <section className={cx('section', p.tone, { rounded: p.rounded }, p.align)} id={p.id || undefined}>
      <Slot className="container inner" />
    </section>
  );
}

function SectionHeader({ p, Text, Slot, has }) {
  const Heading = Number(p.level) === 1 ? 'h1' : 'h2';
  return (
    <header className={cx('section-header', p.size ?? 'lg')}>
      {has('kicker') && <p className="kicker"><Text name="kicker" placeholder="Small label" /></p>}
      {has('title') && <Heading className="heading"><Text name="title" placeholder="Heading" /></Heading>}
      <Slot className="intro" />
    </header>
  );
}

function Prose({ p, Slot }) {
  return <Slot className={cx('prose', { center: p.center })} root />;
}

function Card({ Slot }) {
  return <Slot className="card" root />;
}

function Columns({ p, Slot }) {
  return <Slot className={cx('columns', p.align ?? 'center')} root />;
}

function Faq({ Slot }) {
  return <Slot className="faq" root />;
}

/** Always shown open, so the answer can be edited; the icon shows how it starts on the page. */
function FaqItem({ p, Text, Slot }) {
  return (
    <details className="item" open>
      <summary onClick={stay}>
        <h3 className="question"><Text name="question" placeholder="Question" /></h3>
        <span className={cx('icon', { 'is-closed': !p.open })} aria-hidden="true" title={p.open ? 'Starts opened' : 'Starts closed'} />
      </summary>
      <div className="answer">
        <Slot />
      </div>
    </details>
  );
}

function Button({ p, Text }) {
  return (
    <a className={cx('button', p.variant ?? 'primary', p.size ?? 'md')} href={p.href} onClick={stay}>
      <Text name="label" placeholder="Button text" inline />
    </a>
  );
}

function ContactForm({ p }) {
  const field = (id, label, input) => (
    <div className="field">
      <label htmlFor={`contact-${id}`}>{label}</label>
      {input}
      <p className="field-error" />
    </div>
  );
  return (
    <form className="contact-form" onSubmit={stay}>
      {field('name', 'Name', <input id="contact-name" type="text" readOnly tabIndex={-1} />)}
      {field('email', 'Email', <input id="contact-email" type="email" readOnly tabIndex={-1} />)}
      {field('message', 'Message', <textarea id="contact-message" rows={6} readOnly tabIndex={-1} />)}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" type="text" readOnly tabIndex={-1} />
      </div>
      <button type="button">{p.button ?? 'Send message'}</button>
      <p className="status" />
    </form>
  );
}

function ContactDetails({ data }) {
  const site = data.site ?? {};
  const a = site.address?.street ? site.address : null;
  return (
    <dl className="contact">
      {site.phone && <div><dt>Phone</dt><dd><a href={`tel:${site.phone}`} onClick={stay}>{site.phone}</a></dd></div>}
      {site.email && <div><dt>Email</dt><dd><a href={`mailto:${site.email}`} onClick={stay}>{site.email}</a></dd></div>}
      {a && (
        <div>
          <dt>Address</dt>
          <dd>
            <address>{a.street}<br />{a.town}, {a.region} {a.postcode}</address>
            <a href="#" onClick={stay}>Get directions</a>
          </dd>
        </div>
      )}
    </dl>
  );
}

/** An SVG icon file drawn inline, as Astro draws an imported SVG. */
const Svg = ({ icon, size }) => (
  <span
    style={{ display: 'contents' }}
    dangerouslySetInnerHTML={{ __html: icon.svg.replace(/<svg\b/, `<svg width="${size}" height="${size}"`) }}
  />
);

function FeatureCards({ p, ListText }) {
  const items = Array.isArray(p.items) ? p.items : [];
  return (
    <ul className={cx('cards', p.variant ?? 'cards')}>
      {items.map((it, i) => (
        <li className="card" key={i}>
          {it.icon && <span className="icon" aria-hidden="true">{it.icon.svg ? <Svg icon={it.icon} size={20} /> : String(it.icon)}</span>}
          <p className="title"><ListText name="items" index={i} field="title" placeholder="Title" /></p>
          {it.text !== undefined && <p className="text"><ListText name="items" index={i} field="text" placeholder="Text" /></p>}
        </li>
      ))}
    </ul>
  );
}

function PhotoPanel({ p, Slot }) {
  return (
    <section className="panel" style={{ '--focus': p.focus ?? 'center' }}>
      {p.image?.src && <img src={p.image.src} alt={p.alt ?? ''} className="photo" />}
      <div className="container inner">
        <Slot className="card" />
      </div>
    </section>
  );
}

function AuthorBio({ p, Text, data, has }) {
  const author = data.authors?.[p.author];
  return (
    <>
      {has('heading') && <h2><Text name="heading" placeholder="Heading" /></h2>}
      {author ? <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: author.html }} /> : <p>No author file “{p.author}”.</p>}
    </>
  );
}

function Hero({ p, Text, Slot, has }) {
  const Heading = Number(p.level ?? 1) === 1 ? 'h1' : 'h2';
  return (
    <section className={cx('hero', p.variant ?? 'gradient', { square: p.rounded === false })}>
      {p.image?.src && <img className="bg" src={p.image.src} alt="" />}
      <div className="container inner">
        {has('kicker') && <p className="kicker"><Text name="kicker" placeholder="Label" inline /></p>}
        {has('title') && <Heading className="title"><Text name="title" placeholder="Headline" /></Heading>}
        {has('text') && <p className="text"><Text name="text" placeholder="Text" /></p>}
        {(p.primary || p.secondary) && (
          <div className="actions">
            {p.primary && <a className="button primary md" data-s-button="" href={p.primary.href} onClick={stay}>{p.primary.label}</a>}
            {p.secondary && <a className="secondary" href={p.secondary.href} onClick={stay}>{p.secondary.label}</a>}
          </div>
        )}
        <Slot contents />
      </div>
    </section>
  );
}

function PriceCards({ Slot }) {
  return <Slot className="price-cards" root />;
}

function PriceCard({ p, Text, Slot, has }) {
  return (
    <article className={cx('price-card', { featured: p.featured })}>
      {has('kicker') && <p className="kicker"><Text name="kicker" placeholder="Label" /></p>}
      <h3 className="title"><Text name="title" placeholder="Title" /></h3>
      <p className="price">
        {has('prefix') && <span className="prefix"><Text name="prefix" inline /></span>}
        <span className="amount"><Text name="price" placeholder="$0" inline /></span>
        {has('unit') && <span className="unit"><Text name="unit" inline /></span>}
      </p>
      <Slot className="details" />
    </article>
  );
}

const stopwatch = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="14" r="8" />
    <path d="M12 14V10M10 2h4M12 2v4M19 6l-1.5 1.5" />
  </svg>
);

/** Shown as the live page shows it with JavaScript on: first slide, arrows and dots. */
function StatSlides({ p }) {
  const slides = Array.isArray(p.slides) ? p.slides : [];
  return (
    <div className="stat-slides">
      <ul className="track">
        {slides.map((slide, i) => {
          const v = slide.visual ?? {};
          const max = v.discriminant === 'bars' ? v.value.max || Math.max(...v.value.bars.map((b) => b.value), 1) : 1;
          return (
            <li key={i} className={cx('slide', slide.tone ?? 'dark')}>
              <h2 className="title">{slide.title}</h2>
              <div className={cx('body', `with-${v.discriminant}`)}>
                <div className="visual">
                  {v.discriminant === 'donut' && (
                    <figure className="donut">
                      <svg viewBox="0 0 42 42" aria-hidden="true">
                        <circle className="rest" cx="21" cy="21" r="15.9" pathLength="100" />
                        <circle className="part" cx="21" cy="21" r="15.9" pathLength="100" strokeDasharray={`${v.value.percent} ${100 - v.value.percent}`} />
                      </svg>
                      <span className="donut-figure">{v.value.percent}%</span>
                    </figure>
                  )}
                  {v.discriminant === 'stopwatch' && <div className="icon-circle" aria-hidden="true">{stopwatch}</div>}
                  {v.discriminant === 'bars' && (
                    <figure className="bars">
                      {v.value.title && <figcaption className="bars-title">{v.value.title}</figcaption>}
                      <div className="bars-plot">
                        {v.value.bars.map((bar, j) => {
                          const h = Math.min(100, (bar.value / max) * 100);
                          return (
                            <div className="bar" key={j}>
                              <div className="bar-column">
                                <svg className="bar-fill" viewBox="0 0 1 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y={100 - h} width="1" height={h} /></svg>
                                <span className="bar-value">{bar.value}{v.value.unit}</span>
                              </div>
                              <span className="bar-label">{bar.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </figure>
                  )}
                </div>
                <div className="words">
                  <p className={cx('stat', { long: String(slide.stat).length > 6 })}>{slide.stat}</p>
                  {slide.text && <p className="text">{slide.text}</p>}
                  {slide.note && <p className="note">{slide.note}</p>}
                </div>
              </div>
              <p className="source">Source: <a href={slide.source?.href} onClick={stay}>{slide.source?.label}</a></p>
            </li>
          );
        })}
      </ul>
      <div className="controls">
        <button type="button" className="arrow" disabled>‹</button>
        <div className="dots">
          {slides.map((_, i) => <button type="button" key={i} className="dot" aria-current={String(i === 0)} />)}
        </div>
        <button type="button" className="arrow">›</button>
      </div>
    </div>
  );
}

/** The times from booking.json, all in one block (the live form groups them by week and day). */
function BookingForm({ p, data }) {
  const b = data.booking ?? { days: [], times: [] };
  const dayLabel = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const timeLabel = (t) => {
    const [h, m] = t.split(':').map(Number);
    return `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
  };
  const days = [...new Set(b.days)].sort().filter((d) => d >= new Date().toISOString().slice(0, 10));
  const field = (id, label, input) => (
    <div className="field">
      <label htmlFor={`booking-${id}`}>{label}</label>
      {input}
    </div>
  );
  return (
    <form className="booking-form" onSubmit={stay}>
      <fieldset className="times">
        <legend>Choose a time</legend>
        <div className="week">
          <p className="week-label">{days.length ? `From ${dayLabel(days[0])}` : 'No upcoming days in Booking times'}</p>
          <div className="days">
            {days.map((d) => (
              <div className="day" key={d}>
                {[...new Set(b.times)].sort().map((t) => (
                  <label className="slot" key={t}>
                    <span className="slot-day">{dayLabel(d)}</span>
                    <span className="slot-time">{timeLabel(t)}</span>
                  </label>
                ))}
              </div>
            ))}
          </div>
        </div>
      </fieldset>
      <div className="details">
        {field('name', 'Name', <input id="booking-name" type="text" readOnly tabIndex={-1} />)}
        {field('email', 'Email', <input id="booking-email" type="email" readOnly tabIndex={-1} />)}
        {field('phone', 'Phone', <input id="booking-phone" type="tel" readOnly tabIndex={-1} />)}
        {field('comments', <>Comments <span className="optional">(optional)</span></>, <textarea id="booking-comments" rows={4} readOnly tabIndex={-1} />)}
      </div>
      <button type="button">{p.button ?? 'Request a Zoom call'}</button>
    </form>
  );
}

export const views = {
  Section, SectionHeader, Prose, Card, Columns, Faq, FaqItem, Button, ContactForm, ContactDetails,
  FeatureCards, PhotoPanel, AuthorBio, Hero, PriceCards, PriceCard, StatSlides, BookingForm,
};
