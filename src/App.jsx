import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import './App.css';

// Publishable key: safe to ship, but keep Row Level Security ON (public = read-only) for the student table.
const supabase = createClient('__SB_URL__', '__SB_KEY__');

const FONTS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Caveat:wght@600;700&display=swap';
const IMG = (id, w = 800) => `https://images.unsplash.com/${id}?q=75&w=${w}&auto=format&fit=crop`;
// Ask Unsplash for a smaller file when the card is small (faster on mobile data).
const sized = (u, w) => (u && u.includes('unsplash.com') ? u.replace(/([?&])w=\d+/, `$1w=${w}`) : u);
const hide = (e) => { e.currentTarget.style.display = 'none'; };

const siteData = {
  meta: {
    brand: 'The Chronicle',
    note: 'JNV Varanasi, 2025–26, with love',
    sticker: 'Edition 2025–26',
    headline: ['A year', 'worth', 'keeping.'],
    lede: 'A magazine of the people, places, and quiet spaces between the bells that made our school days ours.',
    cover: IMG('photo-1523050854058-8df90110c9f1', 1000), // replace with your best batch photo
    footerBye: 'The year ends.',
    footerSign: 'The memories don’t.',
    finePrint: 'Made with love by JNV Varanasi, Edition 2025–26.',
    submitUrl: '', // paste your Google Form URL here to enable direct submissions
  },
  contents: [
    { p: '02', t: 'A note from us', to: 'note' },
    { p: '04', t: 'The faces of the batch', to: 'people-preview' },
    { p: '08', t: 'Stories from between the bells', to: 'stories' },
    { p: '12', t: 'Moments we kept', to: 'photos' },
    { p: '16', t: 'Poems, essays and sketches', to: 'creative' },
  ],
  wallScribbles: [
    { text: 'stay in touch!!', color: '#E8384F', rotate: '-4deg', size: '2.1rem' },
    { text: 'mess menu says ‘special’', color: '#12A150', rotate: '3deg' },
    { text: 'last bench gang', color: '#8A4DFF', rotate: '-2deg' },
    { text: '5:30 AM PT whistle', color: '#E5780A', rotate: '4deg', size: '1.95rem' },
    { text: 'Page 47, open it silently', color: '#3B6CFF', rotate: '-3deg' },
    { text: 'second family', color: '#D6338A', rotate: '2deg' },
    { text: 'hostel charger = public property', color: '#0E8FA6', rotate: '-3deg', size: '1.9rem' },
    { text: 'don’t forget us', color: '#E8384F', rotate: '3deg' },
    { text: 'see you at the reunion', color: '#12A150', rotate: '-2deg' },
  ],
  intro: {
    greeting: 'Dear reader,',
    paragraphs: [
      'This wasn’t just another academic year. It was mornings that started too early, classrooms that got too loud, games that lasted longer than planned, and a hundred small moments nobody thought they’d remember.',
      'Twelve years of tiffin boxes, borrowed notebooks, and corridor laughter are turning into memories, and we didn’t want them to fade into a group chat that slowly goes quiet.',
      'So we made this: a small magazine of us. Our faces, our stories, our campus, and everything we created between the bells.',
    ],
    signOff: 'JNV Varanasi, with love',
  },
  // Shown only if the database is empty or offline. Initials cards, never stock photos of strangers.
  peopleFallback: [
    { id: 1, name: 'Aarav Sharma', role: 'School Captain', house: 'Aravali', roll_no: 1, quote: 'lead by example' },
    { id: 2, name: 'Neha Verma', role: 'Sports Secretary', house: 'Nilgiri', roll_no: 3, quote: 'leave it on the field' },
    { id: 3, name: 'Vikram R.', role: 'Cultural Secretary', house: 'Shivalik', roll_no: 4, quote: 'art speaks' },
    { id: 4, name: 'Ishita M.', role: 'Class XII', house: 'Udaigiri', roll_no: 5, quote: 'five more minutes' },
    { id: 5, name: 'Kabir S.', role: 'Class XII', house: 'Aravali', roll_no: 6, quote: 'mess duty survivor' },
    { id: 6, name: 'Saanvi G.', role: 'Class XII', house: 'Nilgiri', roll_no: 7, quote: 'page 47, silently' },
  ],
  stories: [
    {
      id: 1,
      title: 'The Quiet Before the Bell',
      category: 'Campus Life',
      author: 'Ananya S., Class XI',
      excerpt: 'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers.',
      body: [
        'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers. The assembly ground sits completely still, wet with dew, waiting for hundreds of footsteps to wake it up.',
        'If you step out of the hostel block five minutes early, you hear the neem trees rustling near the academic block and the faint clatter of steel vessels starting up in the mess kitchen.',
        'Those quiet ten minutes before the first bell were where half our plans for the day—and most of our best conversations—actually began.',
      ],
      image: IMG('photo-1503676260728-1c00da094a0b'),
      colorClass: 'c6',
    },
    {
      id: 2,
      title: 'Mess Duty Memoirs',
      category: 'Hostel Stories',
      author: 'Rahul M., Class XII',
      excerpt: 'Serving hundreds of students teaches you more about management than any textbook ever could.',
      body: [
        'Serving hundreds of students teaches you more about management than any textbook ever could. By 7:10 AM, the dining hall turns into an orchestra of steel plates, hurried footsteps, and negotiations for an extra spoon of halwa.',
        'When it is your house’s turn on mess duty, you learn quickly who takes two rotis, who asks for extra dal, and how to keep the line moving before the morning assembly bell rings.',
        'By the time you finally sit down to eat, the food is lukewarm—but somehow it always tasted better after surviving the rush together.',
      ],
      image: IMG('photo-1555939594-58d7cb561ad1'),
      colorClass: 'c5',
    },
    {
      id: 3,
      title: 'Beyond the Whiteboard',
      category: 'Academics',
      author: 'Priya V., Class X',
      excerpt: 'When the syllabus ends, the real learning begins. A look at our late-night study circles.',
      body: [
        'When the syllabus ends, the real learning begins. During night prep and exam weeks, small circles form around shared notebooks, half-finished diagrams, and one reliable desk lamp.',
        'Someone always has a shortcut for integration, someone else turns history dates into absurd mnemonics, and every doubt somehow turns into a debate that lasts until lights-out.',
        'Long after we forget the formulas, we will remember the people who stayed awake with us to help make sense of them.',
      ],
      image: IMG('photo-1497633762265-9d179a990aa6'),
      colorClass: 'c2',
    },
  ],
  photos: [
    { caption: 'the last assembly', note: 'Morning mist over the quadrangle before classes began.', image: IMG('photo-1497633762265-9d179a990aa6'), color: 'c6' },
    { caption: 'mess, 7:15 sharp', note: 'Breakfast rush before the morning bell.', image: IMG('photo-1555939594-58d7cb561ad1'), color: 'c5' },
    { caption: 'evening games', note: 'Drop your campus sports photo here.', color: 'c3' },
    { caption: 'hostel corridor', note: 'Drop a hostel corridor memory here.', color: 'c4' },
    { caption: 'the back bench', note: 'Drop a classroom snapshot here.', color: 'c2' },
  ],
  creativeWorks: [
    {
      category: 'Poem',
      title: 'The Last Bell',
      excerpt: '“The bell still rings inside my head, long after the corridors have emptied.”',
      body: [
        'The bell still rings inside my head,\nLong after the corridors have emptied,\nLong after the chalk dust settles\nOn benches carved with our initials.',
        'We counted days until the gate would open,\nNever knowing how heavy the key would feel,\nOr how a hundred ordinary mornings\nWould turn into the years we keep.',
      ],
      isPoem: true,
      author: 'JNV Student',
    },
    {
      category: 'Short story',
      title: 'The Missing Spoon',
      excerpt: '“In a hostel of five hundred residents, every steel spoon has a secret life of its own.”',
      body: [
        'In a hostel of five hundred residents, every steel spoon has a secret life of its own. Mine vanished on a Tuesday between lunch and evening tea, only to reappear three dorms away stirring instant coffee during pre-board week.',
        'By Friday, half the floor had joined the investigation—not because anyone needed the spoon, but because any excuse to delay revision was welcome.',
      ],
      author: 'JNV Student',
    },
    {
      category: 'Illustration',
      title: 'Courtyard at Dusk',
      excerpt: 'Pencil and watercolour, sketched between evening games and night prep.',
      body: [
        'Pencil and watercolour, sketched between evening games and night prep when the orange streetlight first flickers on near the main gate.',
      ],
      author: 'JNV Student',
      artColor: 'c5',
    },
    {
      category: 'Essay',
      title: 'On Sharing a Room with Fifty People',
      excerpt: '“You can live with five hundred people and somehow still lose your own toothpaste.”',
      body: [
        'You can live with five hundred people and somehow still lose your own toothpaste. Hostel life teaches you that privacy is mostly a state of mind—and that your trunk lock is only as strong as your memory of where you put the key.',
        'Yet in a room full of borrowed chargers, shared biscuits, and collective panic before inspection, you never once feel alone.',
      ],
      author: 'JNV Student',
    },
  ],
};

const badgeColors = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const links = [['Home', '#top', 'home'], ['People', '#people', 'people'], ['Stories', '#stories'], ['Photos', '#photos'], ['Creative', '#creative']];

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};
const getRollNumber = (p) => {
  const r = p?.roll_no ?? p?.roll ?? p?.rollNo ?? p?.roll_number ?? p?.rollnumber;
  return r === null || r === undefined || String(r).trim() === '' ? null : String(r).trim();
};
const sortStudents = (list) =>
  [...list].sort((a, b) => {
    const pa = getPhotoUrl(a) ? 1 : 0;
    const pb = getPhotoUrl(b) ? 1 : 0;
    if (pa !== pb) return pb - pa; // photos first
    return (a?.name || '').trim().localeCompare((b?.name || '').trim(), undefined, { sensitivity: 'base' });
  });
const tagline = (p) => p.quote || p.favourite_quote || 'batch of 2025–26';

function Photo({ person, w }) {
  const [bad, setBad] = useState(false);
  const url = bad ? null : getPhotoUrl(person);
  return url ? (
    <img src={sized(url, w)} alt={person.name} loading="lazy" decoding="async" onError={() => setBad(true)} />
  ) : (
    <b>{(person.name || '?').charAt(0).toUpperCase()}</b>
  );
}

function StudentCard({ person, index, onSelect }) {
  const roll = getRollNumber(person);
  const colorClass = badgeColors[index % badgeColors.length];
  const sub =
    [person.role || (person.class ? `Class ${person.class}` : ''), roll ? `Roll ${roll}` : ''].filter(Boolean).join(', ') ||
    'JNV Varanasi';
  return (
    <a
      className="id"
      href="#people"
      onClick={(e) => {
        e.preventDefault();
        onSelect({ ...person, sub, colorClass });
      }}
    >
      <i className="slot" />
      <div className={`ph ${colorClass}`}><Photo person={person} w={400} /></div>
      <strong>{person.name}</strong>
      <small>{sub}</small>
      <em>{tagline(person)}</em>
    </a>
  );
}

const Skeletons = ({ n }) =>
  Array.from({ length: n }, (_, i) => (
    <div className="id sk" key={i} aria-hidden="true">
      <i className="slot" /><div className="blk" /><i className="l" /><i className="l s" />
    </div>
  ));

function ModalShell({ label, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div className="grip" />
        <button className="x" onClick={onClose} aria-label="Close" autoFocus>×</button>
        {children}
      </div>
    </>
  );
}

function SheetNav({ onPrev, onNext, current, total }) {
  if (total <= 1) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '22px' }}>
      <button type="button" className="btn small" onClick={onPrev}>← Previous</button>
      <small style={{ color: 'var(--muted)' }}>{current + 1} / {total}</small>
      <button type="button" className="btn small" onClick={onNext}>Next →</button>
    </div>
  );
}

function ActiveModal({ modal, setModal, onClose }) {
  if (!modal) return null;

  if (modal.type === 'person') {
    const { person } = modal;
    const house = person.house || person.house_name;
    const memory = person.favourite_memory || person.memory;
    const next = person.ambition || person.plan;
    return (
      <ModalShell label={person.name} onClose={onClose}>
        <div className={`ph big ${person.colorClass || 'c1'}`}><Photo person={person} w={800} /></div>
        <h3>{person.name}</h3>
        <p className="sub">{[person.sub, house ? `${house} House` : ''].filter(Boolean).join(' · ')}</p>
        <p className="q">{tagline(person)}</p>
        {memory && <p><b>Favourite memory</b><br />{memory}</p>}
        {next && <p><b>Next up</b><br />{next}</p>}
      </ModalShell>
    );
  }

  if (modal.type === 'story') {
    const stories = siteData.stories;
    const idx = modal.index;
    const story = stories[idx];
    const paragraphs = story.body?.length ? story.body : [story.excerpt];
    return (
      <ModalShell label={story.title} onClose={onClose}>
        <div className={`ph ${story.colorClass || 'c1'}`} style={{ borderRadius: '10px', aspectRatio: '16 / 9', marginBottom: '16px' }}>
          {story.image && <img src={sized(story.image, 1000)} alt={story.title} onError={hide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        </div>
        <span className="chip">{story.category}</span>
        <h3 style={{ marginTop: '8px' }}>{story.title}</h3>
        <p className="sub">{story.author}</p>
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        <SheetNav
          current={idx}
          total={stories.length}
          onPrev={() => setModal({ type: 'story', index: (idx - 1 + stories.length) % stories.length })}
          onNext={() => setModal({ type: 'story', index: (idx + 1) % stories.length })}
        />
      </ModalShell>
    );
  }

  if (modal.type === 'photo') {
    const photos = siteData.photos;
    const idx = modal.index;
    const photo = photos[idx];
    return (
      <ModalShell label={photo.caption} onClose={onClose}>
        <div className={`ph ${photo.color || 'c1'}`} style={{ borderRadius: '10px', aspectRatio: '4 / 3', marginBottom: '16px' }}>
          {photo.image && <img src={sized(photo.image, 1200)} alt={photo.caption} onError={hide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        </div>
        <h3>{photo.caption}</h3>
        {photo.note && <p className="sub">{photo.note}</p>}
        <SheetNav
          current={idx}
          total={photos.length}
          onPrev={() => setModal({ type: 'photo', index: (idx - 1 + photos.length) % photos.length })}
          onNext={() => setModal({ type: 'photo', index: (idx + 1) % photos.length })}
        />
      </ModalShell>
    );
  }

  if (modal.type === 'creative') {
    const works = siteData.creativeWorks;
    const idx = modal.index;
    const work = works[idx];
    const blocks = work.body?.length ? work.body : [work.excerpt];
    return (
      <ModalShell label={work.title} onClose={onClose}>
        <span className="chip">{work.category}</span>
        <h3 style={{ marginTop: '8px' }}>{work.title}</h3>
        <p className="sub">by {work.author}</p>
        {(work.artImage || work.artColor) && (
          <div className={`ph art ${work.artColor || 'c5'}`} style={{ marginBottom: '18px' }}>
            {work.artImage && <img src={sized(work.artImage, 1000)} alt={work.title} onError={hide} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
          </div>
        )}
        <div className="paper" style={{ marginTop: '12px' }}>
          {blocks.map((block, i) => (
            <p key={i} style={work.isPoem ? { whiteSpace: 'pre-line' } : undefined}>{block}</p>
          ))}
          <p className="hand">— {work.author}</p>
        </div>
        <SheetNav
          current={idx}
          total={works.length}
          onPrev={() => setModal({ type: 'creative', index: (idx - 1 + works.length) % works.length })}
          onNext={() => setModal({ type: 'creative', index: (idx + 1) % works.length })}
        />
      </ModalShell>
    );
  }

  return null;
}

export default function App() {
  const m = siteData.meta;
  const submitUrl = (m.submitUrl || '').trim();
  const [peopleData, setPeopleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const wallRef = useRef(null);

  // One theme system instead of a separate /light/ copy of the site.
  const [theme, setTheme] = useState(() => {
    try { const s = localStorage.getItem('theme'); if (s) return s; } catch {}
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }, [theme]);

  // Tiny hash router: #people is a page, any other hash scrolls to a section on Home.
  const readHash = () => window.location.hash.replace(/^#\/?/, '');
  const [hash, setHash] = useState(readHash);
  useEffect(() => {
    const f = () => setHash(readHash());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const page = hash === 'people' ? 'people' : 'home';
  useEffect(() => {
    if (page === 'people' || !hash || hash === 'top') { window.scrollTo({ top: 0 }); return undefined; }
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 30);
    return () => clearTimeout(t);
  }, [hash, page]);

  useEffect(() => {
    document.title = `${m.brand}: JNV Varanasi, Edition 2025–26`;
    if (!document.querySelector(`link[href="${FONTS}"]`)) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONTS;
      document.head.appendChild(l);
    }
  }, [m.brand]);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.from('student').select('*');
        if (error) throw error;
        setPeopleData(data && data.length ? data : siteData.peopleFallback);
      } catch (err) {
        console.error('Could not load students:', err);
        setPeopleData(siteData.peopleFallback);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // The scribbles write themselves in once, when the wall scrolls into view.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [page]);

  useEffect(() => {
    if (!toastOn) return undefined;
    const t = setTimeout(() => setToastOn(false), 2400);
    return () => clearTimeout(t);
  }, [toastOn, toast]);
  const say = (msg) => { setToast(msg); setToastOn(true); };
  const closeModal = useCallback(() => setModal(null), []);
  const openPerson = useCallback((person) => setModal({ type: 'person', person }), []);

  const people = useMemo(() => sortStudents(peopleData), [peopleData]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) =>
      [
        p.name,
        p.role,
        p.class,
        getRollNumber(p),
        p.house,
        p.house_name,
        p.quote,
        p.favourite_quote,
        p.favourite_memory,
        p.memory,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [people, query]);

  const [feature, ...minis] = siteData.stories;
  const navLink = ([label, href, pg]) => (
    <a key={label} href={href} className={pg && pg === page ? 'on' : ''}>{label}</a>
  );

  return (
    <div id="top" className="app">
      <header className="bar">
        <div className="wrap">
          <a className="brand" href="#top">{m.brand}</a>
          <nav aria-label="Main">{links.slice(1).map(navLink)}</nav>
          <button
            className="theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>

      {page === 'people' ? (
        <main className="wrap page">
          <a href="#top" className="btn small">← Back to magazine</a>
          <p className="note">{loading ? 'the whole batch' : `${people.length} faces, A to Z`}</p>
          <h2>People</h2>
          <p className="sub">Everyone who made these years. Tap a card to meet them.</p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search by name, roll no., class, house, or quote…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search students"
          />
          {loading ? (
            <div className="people"><Skeletons n={6} /></div>
          ) : filtered.length === 0 ? (
            <p className="sub">No one matched “{query}”. Try a name, roll number, house, or quote.</p>
          ) : (
            <div className="people">
              {filtered.map((p, i) => (
                <StudentCard key={p.id || `${p.name}-${i}`} person={p} index={i} onSelect={openPerson} />
              ))}
            </div>
          )}
        </main>
      ) : (
        <main>
          <section className="wrap hero">
            <div className="cover ph c1">
              {m.cover && <img src={sized(m.cover, 1000)} alt="" onError={hide} />}
              <span className="sticker">{m.sticker}</span>
              <div className="in">
                <p className="note">{m.note}</p>
                <h1>
                  {m.headline.map((line, i) => (
                    <React.Fragment key={line}>{line}{i < m.headline.length - 1 && <br />}</React.Fragment>
                  ))}
                </h1>
              </div>
            </div>
            <p className="lede">{m.lede}</p>
            <div className="cta">
              <a className="btn solid" href="#people">Meet the batch</a>
              <a className="btn" href="#note">Read our note</a>
            </div>
            <ul className="toc" aria-label="Inside this issue">
              {siteData.contents.map((c) => (
                <li key={c.to}><a href={`#${c.to}`}><b>{c.p}</b>{c.t}</a></li>
              ))}
            </ul>
            <div className="wall" ref={wallRef} aria-label="Last-day messages and Navodayan memories">
              {siteData.wallScribbles.map((s, i) => (
                <span key={s.text} style={{ '--c': s.color, '--r': s.rotate, '--i': i, ...(s.size ? { fontSize: s.size } : {}) }}>
                  {s.text}
                </span>
              ))}
            </div>
          </section>

          <section id="note" className="band">
            <div className="wrap">
              <h2>A note from us</h2>
              <p className="sub">Written by all of us, on the last page of the year.</p>
              <article className="paper">
                <p className="hand">{siteData.intro.greeting}</p>
                {siteData.intro.paragraphs.map((t) => <p key={t}>{t}</p>)}
                <p className="hand">{siteData.intro.signOff}</p>
              </article>
            </div>
          </section>

          <section id="people-preview" className="sec">
            <div className="wrap">
              <h2>People</h2>
              <p className="sub">The faces behind the batch. Swipe, then tap to meet them.</p>
              <div className="row">
                {loading ? (
                  <Skeletons n={4} />
                ) : (
                  people.slice(0, 8).map((p, i) => (
                    <StudentCard key={p.id || `${p.name}-${i}`} person={p} index={i} onSelect={openPerson} />
                  ))
                )}
              </div>
              <div className="more">
                <a className="btn" href="#people">View all people{loading ? '' : ` (${people.length})`}</a>
              </div>
            </div>
          </section>

          <section id="stories" className="sec">
            <div className="wrap">
              <h2>Stories</h2>
              <p className="sub">Moments from between the bells, told by us.</p>
              <a
                className="feature"
                href="#stories"
                onClick={(e) => {
                  e.preventDefault();
                  setModal({ type: 'story', index: 0 });
                }}
              >
                <div className={`ph ${feature.colorClass}`}>
                  <img src={sized(feature.image, 800)} alt="" loading="lazy" onError={hide} />
                </div>
                <div className="fb">
                  <span className="chip">{feature.category}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.excerpt}</p>
                  <span className="by">{feature.author}</span>
                </div>
              </a>
              <div className="minis">
                {minis.map((s, i) => (
                  <a
                    className="mini"
                    key={s.id}
                    href="#stories"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: 'story', index: i + 1 });
                    }}
                  >
                    <div className={`ph ${s.colorClass}`}>
                      <img src={sized(s.image, 300)} alt="" loading="lazy" onError={hide} />
                    </div>
                    <div>
                      <span className="chip">{s.category}</span>
                      <h3>{s.title}</h3>
                      <span className="by">{s.author}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section id="photos" className="sec">
            <div className="wrap">
              <h2>Photos</h2>
              <p className="sub">Campus corners and small moments we want to keep.</p>
              <div className="snaps">
                {siteData.photos.map((p, i) => (
                  <a
                    className="snap"
                    key={p.caption}
                    href="#photos"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: 'photo', index: i });
                    }}
                  >
                    <div className={`ph ${p.color}`}>
                      {p.image && <img src={sized(p.image, 600)} alt={p.caption} loading="lazy" onError={hide} />}
                    </div>
                    <span>{p.caption}</span>
                  </a>
                ))}
              </div>
              <div className="more">
                <a
                  className="btn"
                  href="#photos"
                  onClick={(e) => {
                    e.preventDefault();
                    setModal({ type: 'photo', index: 0 });
                  }}
                >
                  View all photos ({siteData.photos.length})
                </a>
              </div>
            </div>
          </section>

          <section id="creative" className="sec">
            <div className="wrap">
              <h2>Creative work</h2>
              <p className="sub">Poems, stories and sketches from the margins of our notebooks.</p>
              <div className="works">
                {siteData.creativeWorks.map((w, i) => (
                  <a
                    className="paper work"
                    key={w.title}
                    href="#creative"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: 'creative', index: i });
                    }}
                  >
                    <span className="tab">{w.category}</span>
                    {w.artColor && <div className={`ph art ${w.artColor}`} />}
                    <h3>{w.title}</h3>
                    <p>{w.excerpt}</p>
                    <p className="hand">by {w.author}</p>
                  </a>
                ))}
                <div className="submit">
                  <b>Wrote, drew or made something?</b>
                  <span>Send it in and it could be in the next issue.</span>
                  {submitUrl ? (
                    <a className="btn solid small" href={submitUrl} target="_blank" rel="noopener noreferrer">Send your piece</a>
                  ) : (
                    <a
                      className="btn solid small"
                      href="#creative"
                      onClick={(e) => {
                        e.preventDefault();
                        say('Submissions open soon — ask the editorial team for the form link');
                      }}
                    >
                      Send your piece
                    </a>
                  )}
                </div>
              </div>
              <div className="more">
                <a
                  className="btn"
                  href="#creative"
                  onClick={(e) => {
                    e.preventDefault();
                    setModal({ type: 'creative', index: 0 });
                  }}
                >
                  View all work ({siteData.creativeWorks.length})
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="foot">
        <div className="wrap">
          <p className="bye">{m.footerBye}</p>
          <p className="sign">{m.footerSign}</p>
          <nav aria-label="Footer">{links.slice(1).map(navLink)}</nav>
          <p className="fine">{m.finePrint}</p>
        </div>
      </footer>

      <nav className="dock" aria-label="Quick navigation">{links.map(navLink)}</nav>
      <ActiveModal modal={modal} setModal={setModal} onClose={closeModal} />
      <div className={`toast ${toastOn ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
