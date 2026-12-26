import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  pieces,
  piece,
  price,
  rail,
  looks,
  groups,
  guide,
  sizes,
} from './pieces'
import ClothingRailHero from './Rail'

const titles = {
  home: 'Crosswind',
  rail: 'The rail',
  shop: 'Collection',
  runway: 'Runway',
  about: 'The house',
  commissions: 'Commissions',
  service: 'Client care',
  sizing: 'Size guide',
  privacy: 'Privacy & credits',
}
const path = () => location.hash.slice(1).split('/').filter(Boolean)
function route() {
  const [key, filter, extra] = path()
  if (!key)
    return location.pathname.endsWith('/') ||
      location.pathname.endsWith('/index.html')
      ? 'home'
      : 'missing'
  if (
    !(key in titles) ||
    !Object.hasOwn(titles, key) ||
    extra ||
    (filter &&
      (key !== 'shop' || !groups.some((x) => x.toLowerCase() === filter)))
  )
    return 'missing'
  return key
}
const lengths = {
  cape: ['Standard', 'Shorter hem (−5 cm)'],
  wide: ['Standard', 'Shorter hem (−5 cm)', 'Longer hem (+5 cm)'],
  plisse: ['Standard', 'Shorter hem (−5 cm)'],
}
const bagKey = 'orvene.bag.v1'
const readBag = () => {
  try {
    const list = JSON.parse(localStorage.getItem(bagKey) || '[]')
    if (!Array.isArray(list)) return []
    const seen = new Set()
    return list
      .filter((line) => {
        if (!line || typeof line !== 'object') return false
        const k = [line.id, line.size, line.hem].join('-')
        if (seen.has(k)) return false
        seen.add(k)
        return (
          piece(line.id)?.available.includes(line.size) &&
          (!line.hem || lengths[line.id]?.includes(line.hem)) &&
          Number.isInteger(line.qty) &&
          line.qty >= 1 &&
          line.qty <= 9
        )
      })
      .map(({ id, size, qty, hem }) => ({
        id,
        size,
        qty,
        hem: hem || lengths[id]?.[0],
      }))
  } catch {
    return []
  }
}
const total = (bag) => bag.reduce((v, l) => v + piece(l.id).amount * l.qty, 0)
const motion = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
const Zeros = ({ n }) => <>{String(n).padStart(2, '0')}</>
const Icon = ({ name }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.45"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {
      {
        bag: (
          <>
            <path d="M4 7h16l1 14H3L4 7Z" />
            <path d="M8.5 9V6a3.5 3.5 0 1 1 7 0v3" />
          </>
        ),
        close: <path d="m5 5 14 14M19 5 5 19" />,
        menu: <path d="M2 9h20M2 15h20" />,
        rail: (
          <path d="M10 6a2.4 2.4 0 1 1 3.3 2.25Q12 8.7 12 10v1L2 17v1h20v-1l-10-6" />
        ),
        plus: <path d="M4 12h16M12 4v16" />,
        minus: <path d="M4 12h16" />,
        expand: <path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6" />,
      }[name]
    }
  </svg>
)

function Photo({
  name,
  alt = '',
  className = '',
  eager = false,
  style,
  thumb = false,
}) {
  const [error, setError] = useState(false)
  useEffect(() => {
    setError(false)
  }, [name])
  return error ? (
    <span
      className={'missingphoto ' + className}
      role="img"
      aria-label={alt || 'Photograph unavailable'}
    >
      {thumb ? '—' : 'Photograph unavailable'}
    </span>
  ) : (
    <img
      className={className}
      src={'./media/' + name + (thumb ? '-mini' : '') + '.webp'}
      alt={alt}
      draggable={false}
      style={style}
      onError={() => setError(true)}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      loading={eager || thumb ? 'eager' : 'lazy'}
    />
  )
}
function Header({ count, open }) {
  return (
    <header className="topbar solid">
      <nav aria-label="Main">
        <div className="navside">
          <button
            onClick={() => open({ type: 'menu' })}
            className="menu-btn"
            aria-haspopup="dialog"
            aria-label="Open menu"
          >
            <Icon name="menu" />
            <span>Menu</span>
          </button>
          <a href="#/shop" className="desktop">
            Shop
          </a>
          <a className="desktop" href="#/runway">
            Runway
          </a>
        </div>
        <a href="#/" className="brand" aria-label="Orvène home">
          ORVÈNE
        </a>
        <div className="navside">
          <a className="desktop" href="#/commissions">
            Commissions
          </a>
          <button
            onClick={() => open({ type: 'bag' })}
            aria-haspopup="dialog"
            className="bag-btn"
            aria-label={'Shopping bag, ' + count + ' items'}
          >
            <Icon name="bag" />
            <span>Bag</span> ({count})
          </button>
        </div>
      </nav>
    </header>
  )
}
const stories = [
  [
    'wind',
    'Autumn / Winter 2026',
    'Crosswind',
    'Shop collection',
    'shop',
    'A windswept portrait on a black sand beach, wrapped in a crimson scarf and dark wool.',
  ],
  [
    'show',
    'Marseille · Autumn / Winter 2026',
    'The runway',
    'View the looks',
    'runway',
    looks[3].alt,
  ],
  [
    'salon',
    'Made to measure',
    'The atelier',
    'Explore commissions',
    'commissions',
    'Draping a silk toile on a dress form in the port studio.',
  ],
]
function Campaign() {
  const [current, set] = useState(0)
  const [photo, label, name, cta, link, alt] = stories[current]
  const x = useRef(0)
  return (
    <section
      className="campaign"
      aria-label="Campaign"
      aria-roledescription="carousel"
      onTouchStart={(e) => {
        x.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - x.current
        if (Math.abs(dx) > 65) set((current + (dx < 0 ? 1 : 2)) % 3)
      }}
    >
      <div className="stagephoto" key={photo}>
        <Photo name={photo} className={'full ' + photo} eager alt={alt} />
      </div>
      <div className="grad" />
      <div
        className="campaignwords"
        aria-live="polite"
        aria-atomic="true"
        key={name}
      >
        <div className="eyebrow linebefore">{label}</div>
        <h2>{name}</h2>
        <div className="ctas">
          <a className="button white" href={'#/' + link}>
            {cta}
          </a>
          {current === 0 && (
            <a className="rail-link" href="#/rail">
              <Icon name="rail" />
              <span>The rail</span>
            </a>
          )}
        </div>
      </div>
      <div
        className="filmstrip"
        role="group"
        aria-label="Select campaign image"
      >
        <span aria-hidden="true" className="counter">
          <Zeros n={current + 1} />
          <b />
          03
        </span>
        {stories.map(([picture, , title], i) => (
          <button
            type="button"
            key={title}
            aria-label={'Show ' + title}
            aria-pressed={current === i}
            onPointerEnter={() => {
              if (current !== i) {
                const image = new Image()
                image.src = './media/' + picture + '.webp'
              }
            }}
            onClick={() => set(i)}
          >
            <Photo name={picture} thumb />
          </button>
        ))}
      </div>
    </section>
  )
}

function Home({ inspect }) {
  return (
    <>
      <section className="rail-section rail-hero" id="rail" aria-label="Crosswind collection">
        <div className="spread-title gutter">
          <div>
            <p className="eyebrow">Autumn / Winter 2026 · Ready to wear</p>
            <h1>Cross<em>wind</em></h1>
          </div>
          <p className="explain">
            <span className="for-touch">
              Swipe to browse. Tap the front piece to lift.
            </span>
            <span className="for-mouse">
              Brush along the rail, slide a hanger or select a piece to lift it.
            </span>
          </p>
          <a href="#/shop" className="under">
            Shop all pieces
          </a>
        </div>
        <ClothingRailHero items={rail} inspect={inspect} />
      </section>
      <Campaign />
      <section className="showcase">
        <a href="#/runway" className="viewpic">
          <Photo name="show" className="full" alt={looks[3].alt} />
          <span className="viewcaption">
            <span className="eyebrow">Marseille · AW26</span>
            <span className="display">
              On the <em>runway</em>
            </span>
            <span className="under">View the looks</span>
          </span>
        </a>
      </section>
      <section className="craft gutter">
        <a href="#/commissions" className="craftpic">
          <Photo
            name="salon"
            className="full"
            alt="A draper pins folds of ivory silk to a form in the atelier."
          />
        </a>
        <div>
          <p className="eyebrow">Inside Orvène</p>
          <h2>
            Cut <em>for you</em>
          </h2>
          <p>
            It starts with a conversation. Bring a sketch, a date, or the memory
            of a piece you once wore. We’ll shape a pattern around it.
          </p>
          <a className="under" href="#/commissions">
            Custom commissions
          </a>
        </div>
      </section>
    </>
  )
}
function Shop({ inspect }) {
  const active = groups.find((g) => g.toLowerCase() === path()[1]) || 'All'
  const [sort, setSort] = useState('edit'),
    [size, setSize] = useState(''),
    [view, setView] = useState('pieces')
  const filtered = pieces.filter(
    (p) =>
      (active === 'All' || active === p.category) &&
      (!size || p.available.includes(size)),
  )
  if (sort !== 'edit')
    filtered.sort((a, b) => (a.amount - b.amount) * (sort === 'high' ? -1 : 1))
  return (
    <div className="shop gutter">
      <div className="shophead">
        <div>
          <p className="eyebrow">Crosswind · AW26</p>
          <h1>Collection</h1>
        </div>
        <a href="#/rail" className="rail-link">
          <Icon name="rail" />
          <span>The rail</span>
        </a>
      </div>
      <div className="bar">
        <div className="categories" role="group" aria-label="Category">
          {groups.map((g) => (
            <a
              key={g}
              href={'#/shop/' + g.toLowerCase()}
              aria-current={active === g ? 'page' : undefined}
            >
              {g}
            </a>
          ))}
        </div>
        <div className="filters">
          <label className="select">
            <select
              value={size}
              aria-label="Available size"
              onChange={(e) => setSize(e.target.value)}
            >
              <option value="">All sizes</option>
              {[...sizes, 'One size'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="select">
            <select
              value={sort}
              aria-label="Sort collection"
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="edit">Featured</option>
              <option value="low">Price, low to high</option>
              <option value="high">Price, high to low</option>
            </select>
          </label>
        </div>
      </div>
      <div className="bar subbar">
        <span aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
        </span>
        <div className="toggle" role="group" aria-label="Image view">
          <button
            aria-pressed={view === 'pieces'}
            onClick={() => setView('pieces')}
          >
            Pieces
          </button>
          <button
            aria-pressed={view === 'looks'}
            onClick={() => setView('looks')}
          >
            On model
          </button>
        </div>
      </div>
      <div className="grid">
        {filtered.map((p) => (
          <button
            className="productlink"
            key={p.id}
            onClick={() => inspect(p, size)}
            aria-haspopup="dialog"
          >
            <span className={'productpic ' + view}>
              <Photo
                name={view === 'pieces' ? p.id : p.look}
                className={'pfront ' + p.look}
                alt=""
              />
              <Photo
                name={view === 'pieces' ? p.id + '-back' : p.id}
                className="pback"
              />
            </span>
            <span className="productinfo">
              <span>{p.name}</span>
              <span>{price(p.amount)}</span>
            </span>
            <span className="colour">{p.colour}</span>
          </button>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty">
          <h2>No pieces in this size</h2>
          <p>Try another size or category.</p>
          <button className="under" onClick={() => setSize('')}>
            Reset size
          </button>
        </div>
      )}
    </div>
  )
}
function Runway({ inspect, open }) {
  return (
    <div className="runway">
      <div className="page-intro gutter">
        <div>
          <p className="eyebrow">Marseille · AW26</p>
          <h1>
            The <em>runway</em>
          </h1>
        </div>
        <p>
          At the water’s edge, four silhouettes cross an empty hangar. A
          trailing scarf marks the direction of the wind.
        </p>
      </div>
      <div className="looks gutter">
        {looks.map((l, i) => (
          <article key={l.image}>
            <button
              className="frame"
              onClick={() => open({ type: 'light', i })}
              aria-haspopup="dialog"
              aria-label={'Enlarge ' + l.title}
            >
              <Photo
                name={l.image}
                alt={l.alt}
                className={'full ' + l.image}
                eager={i < 2}
              />
              <Icon name="expand" />
            </button>
            <h2>{l.title}</h2>
            <div>
              {l.ids.map((id) => (
                <button
                  className="under"
                  key={id}
                  onClick={() => inspect(piece(id))}
                >
                  {piece(id).name}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
      <div className="center">
        <a href="#/shop" className="button">
          Shop the collection
        </a>
      </div>
    </div>
  )
}
function Lightbox({ initial, inspect }) {
  const [i, set] = useState(initial),
    l = looks[i]
  function shift(n) {
    set((i) => (i + looks.length + n) % looks.length)
  }
  useEffect(() => {
    function arrow(e) {
      if (e.key === 'ArrowRight') shift(1)
      if (e.key === 'ArrowLeft') shift(-1)
    }
    window.addEventListener('keydown', arrow)
    return () => window.removeEventListener('keydown', arrow)
  }, [])
  const start = useRef(0)
  return (
    <div className="viewer">
      <div
        className="biglook"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = e.changedTouches[0].clientX - start.current
          if (Math.abs(d) > 60) shift(d < 0 ? 1 : -1)
        }}
      >
        <Photo key={i} name={l.image} alt={l.alt} eager />
      </div>
      <div className="viewfoot">
        <button
          aria-label="Previous look"
          onClick={() => shift(-1)}
          className="circle"
        >
          <i className="chev prev" />
        </button>
        <div aria-live="polite">
          <h2>{l.title}</h2>
          {l.ids.map((id) => (
            <button
              className="under"
              key={id}
              onClick={() => inspect(piece(id))}
            >
              {piece(id).name}
            </button>
          ))}
        </div>
        <button
          aria-label="Next look"
          onClick={() => shift(1)}
          className="circle"
        >
          <i className="chev" />
        </button>
      </div>
    </div>
  )
}
function About() {
  return (
    <div className="about">
      <div className="page-intro gutter">
        <div>
          <p className="eyebrow">About Orvène</p>
          <h1>
            The <em>house</em>
          </h1>
        </div>
        <p>
          Orvène is a small design house imagined on the docks of Marseille. We
          make clothes for the wind.
        </p>
      </div>
      <Photo name="salon" eager className="portrait-wide" alt={stories[2][5]} />
      <div className="story gutter">
        <h2>
          Weight <em>and air</em>
        </h2>
        <div>
          <p>
            On the harbour wall, a coat is a shelter. At the end of the street,
            the same gust sends a silk scarf halfway across the road. Crosswind
            grew out of that small argument between two fabrics.
          </p>
          <p>
            In the workroom, we start with unbleached cotton on a form. We pin
            the cloth, walk in it, and bring it back to the table. A collar
            becomes a hood. A fold under the arm becomes a sleeve.
          </p>
          <p>
            We carry those patterns into a small ready-to-wear collection and
            open the table to individual commissions.
          </p>
          <a className="under" href="#/commissions">
            Visit the atelier
          </a>
        </div>
      </div>
    </div>
  )
}

function Measurement() {
  const [inch, set] = useState(false)
  return (
    <div className="measure">
      <div className="units">
        <p>Body measurements</p>
        <div className="toggle">
          <button aria-pressed={!inch} onClick={() => set(false)}>
            cm
          </button>
          <button aria-pressed={inch} onClick={() => set(true)}>
            in
          </button>
        </div>
      </div>
      <table>
        <caption className="sr">
          Body measurements in {inch ? 'inches' : 'centimetres'}
        </caption>
        <thead>
          <tr>
            {['Size', 'Bust', 'Waist', 'Hip'].map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {guide.map(([s, ...values]) => (
            <tr key={s}>
              <th scope="row">{s}</th>
              {values.map((v, i) => (
                <td key={i}>{inch ? (v / 2.54).toFixed(1) : v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Measure around the fullest part of the bust and hips, and the narrowest
        part of the waist. If between sizes, take the larger one.
      </p>
    </div>
  )
}
function Product({
  item: p,
  initial = '',
  length,
  add,
  lift = false,
  edit = false,
  qty = 1,
}) {
  const one = p.available[0] === 'One size'
  const [hem, chooseHem] = useState(length || lengths[p.id]?.[0])
  const [size, selectSize] = useState(initial || (one ? 'One size' : '')),
    [error, setError] = useState('')
  const [photo, setPhoto] = useState(0),
    [zoom, setZoom] = useState(false)
  const sizeArea = useRef(null)
  const images = [p.id, p.id + '-back', p.look],
    views = ['Front', 'Back', 'On model']
  const start = useRef(null)
  function choose(i) {
    setPhoto(i)
    setZoom(false)
  }
  function save() {
    if (!size) {
      setError('Choose a size to continue.')
      sizeArea.current.querySelector('button:not([disabled])')?.focus()
      return
    }
    const result = add({ id: p.id, size, qty, hem })
    if (result) setError(result)
  }
  return (
    <div className={'detail ' + (lift ? 'lift' : '')}>
      <div className="images">
        <button
          className={
            'product-stage ' +
            (photo === 2 ? 'model ' : '') +
            (zoom ? ' zoomed' : '')
          }
          aria-label={zoom ? 'Zoom out' : 'Zoom in'}
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - start.current
            if (Math.abs(d) > 50) choose((photo + (d < 0 ? 1 : 2)) % 3)
          }}
        >
          <Photo
            name={images[photo]}
            key={photo}
            className={images[photo]}
            eager
            alt={p.name + ', ' + views[photo].toLowerCase()}
          />
          <Icon name={zoom ? 'minus' : 'plus'} />
        </button>
        <div role="group" aria-label="Product views" className="toggle views">
          {views.map((v, i) => (
            <button
              key={v}
              onClick={() => choose(i)}
              aria-pressed={photo === i}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="ptext">
        <div className="eyebrow">{p.category} · AW26</div>
        <h2>{p.name}</h2>
        <p>{price(p.amount)}</p>
        <div className="cshade">
          <i style={{ background: p.swatch }} />
          {p.colour}
        </div>
        <p className="blurb">{p.description}</p>
        {lengths[p.id] && (
          <label className="hem">
            Length
            <span className="select">
              <select
                aria-label="Length"
                value={hem}
                onChange={(e) => chooseHem(e.target.value)}
              >
                {lengths[p.id].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </span>
          </label>
        )}
        <div
          ref={sizeArea}
          className="sizes"
          role="group"
          aria-label="Select size"
        >
          {(one ? p.available : sizes).map((s) => (
            <button
              key={s}
              disabled={!p.available.includes(s)}
              aria-pressed={size === s}
              aria-label={p.available.includes(s) ? s : s + ', sold out'}
              onClick={() => {
                selectSize(s)
                setError('')
              }}
            >
              {s}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="button wide" onClick={save}>
          {edit ? 'Update bag' : 'Add to bag'}
        </button>
        {!one && (
          <details>
            <summary>Size guide</summary>
            <Measurement />
          </details>
        )}
        <details>
          <summary>Fit &amp; dimensions</summary>
          <p>{p.fit}</p>
        </details>
        <details>
          <summary>Composition &amp; care</summary>
          <p>{p.care}</p>
        </details>
      </div>
    </div>
  )
}
function Bag({ bag, update, open, storage }) {
  return (
    <div className="panelbody">
      <h2>
        Bag <em>({bag.reduce((sum, l) => sum + l.qty, 0)})</em>
      </h2>
      {!bag.length ? (
        <div className="emptymessage">
          <Icon name="bag" />
          <p>Your bag is empty.</p>
          <a href="#/shop" className="button">
            Shop collection
          </a>
        </div>
      ) : (
        <>
          {bag.map((l, i) => {
            const p = piece(l.id)
            return (
              <article className="lineitem" key={l.id + l.size + (l.hem || '')}>
                <div className="smallpic">
                  <Photo name={l.id} alt="" />
                </div>
                <div>
                  <div className="between">
                    <strong>{p.name}</strong>
                    <span>{price(p.amount * l.qty)}</span>
                  </div>
                  <p>
                    {p.colour} · {l.size}
                    {l.hem ? ' · ' + l.hem : ''}
                  </p>
                  <div className="qty">
                    <button
                      aria-label={'Decrease ' + p.name}
                      disabled={l.qty === 1}
                      onClick={() => update(i, -1)}
                    >
                      <Icon name="minus" />
                    </button>
                    <span aria-live="polite">{l.qty}</span>
                    <button
                      aria-label={'Increase ' + p.name}
                      disabled={l.qty === 9}
                      onClick={() => update(i, 1)}
                    >
                      <Icon name="plus" />
                    </button>
                  </div>
                  <div className="lineactions">
                    {l.size !== 'One size' && (
                      <button
                        className="under"
                        onClick={() =>
                          open({
                            type: 'product',
                            p,
                            index: i,
                            size: l.size,
                            qty: l.qty,
                            hem: l.hem,
                          })
                        }
                      >
                        Edit size
                      </button>
                    )}
                    <button className="under" onClick={() => update(i, 0)}>
                      Remove
                    </button>
                  </div>
                  {l.qty === 9 && (
                    <p role="status">Maximum of nine per size.</p>
                  )}
                </div>
              </article>
            )
          })}
          <div className="bagsum">
            <div className="between">
              <strong>Subtotal</strong>
              <strong>{price(total(bag))}</strong>
            </div>
            <p>Demo only. No charges or deliveries.</p>
            {!storage && (
              <p role="status">
                Storage is unavailable. This bag lasts until reload.
              </p>
            )}
            <button
              className="button wide"
              onClick={() => open({ type: 'checkout' })}
            >
              Demo checkout
            </button>
            <a className="under" href="#/shop">
              Continue shopping
            </a>
          </div>
        </>
      )}
    </div>
  )
}
function Checkout({ bag, open, complete }) {
  const [ship, change] = useState('studio')
  const delivery = ship === 'studio' ? 0 : 24
  return (
    <div className="panelbody checkout">
      <h2>Demo checkout</h2>
      <p>
        Try the checkout with sample details. No order will be sent and no money
        will be taken.
      </p>
      <h3>Order summary</h3>
      {bag.map(({ id, size, qty, hem }) => (
        <div key={id + size + (hem || '')} className="between checkline">
          <span>
            {qty} × {piece(id).name} · {size}
            {hem ? ' · ' + hem : ''}
          </span>
          <span>{price(qty * piece(id).amount)}</span>
        </div>
      ))}
      <fieldset>
        <legend>Delivery method</legend>
        <label>
          <input
            type="radio"
            checked={ship === 'studio'}
            onChange={() => change('studio')}
            name="delivery"
          />
          Atelier pickup · Free
        </label>
        <label>
          <input
            type="radio"
            checked={ship === 'ship'}
            onChange={() => change('ship')}
            name="delivery"
          />
          Courier · €24
        </label>
      </fieldset>
      <p className="sample">
        {ship === 'studio'
          ? 'Sample pickup at the Marseille atelier.'
          : 'Sample destination — Marseille, France.'}
      </p>
      <div className="bagsum">
        <div className="between">
          <strong>Total</strong>
          <strong>{price(total(bag) + delivery)}</strong>
        </div>
        <button
          className="button wide"
          onClick={() => complete(total(bag) + delivery)}
        >
          Complete demo order
        </button>
        <button className="under" onClick={() => open({ type: 'bag' })}>
          Return to bag
        </button>
      </div>
    </div>
  )
}
const blank = { name: '', email: '', kind: '', vision: '' }
function Commission() {
  const [data, set] = useState(blank),
    [err, show] = useState({}),
    [step, advance] = useState(1)
  const area = useRef(null)
  function edit(e) {
    const { name, value } = e.target
    set({ ...data, [name]: value })
    show({ ...err, [name]: '' })
  }
  function jump(n) {
    advance(n)
    requestAnimationFrame(() => {
      area.current?.focus({ preventScroll: true })
      area.current?.scrollIntoView({ block: 'start' })
    })
  }
  function review(e) {
    e.preventDefault()
    const problems = {}
    if (data.name.trim().length < 2)
      problems.name = 'Enter a name of at least two characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
      problems.email = 'Use an email address such as muse@example.com.'
    if (!data.kind) problems.kind = 'Choose the type of piece.'
    if (data.vision.trim().length < 15)
      problems.vision = 'Describe your piece in at least 15 characters.'
    show(problems)
    if (Object.keys(problems).length)
      e.currentTarget.elements.namedItem(Object.keys(problems)[0]).focus()
    else jump(2)
  }
  function field(name) {
    return {
      name,
      value: data[name],
      onChange: edit,
      required: true,
      'aria-invalid': Boolean(err[name]),
      'aria-describedby': err[name] ? name + '-err' : undefined,
    }
  }
  function error(name) {
    return err[name] ? (
      <span role="alert" className="error" id={name + '-err'}>
        {err[name]}
      </span>
    ) : null
  }
  return (
    <div className="commission">
      <div className="comimage">
        <Photo name="salon" eager alt={stories[2][5]} className="full" />
      </div>
      <div className="comwords">
        <p className="eyebrow">Made to measure</p>
        <h1>Commissions</h1>
        <p>
          For a single piece or a complete look, the atelier begins with a
          sketch and a conversation. Allow eight to twelve weeks for a first
          fitting.
        </p>
        <div className="formblock" ref={area} tabIndex="-1">
          {step === 1 ? (
            <form onSubmit={review} noValidate autoComplete="off">
              <p className="notice">
                <strong>Demo inquiry.</strong> Use sample details. Nothing is
                saved or sent.
              </p>
              <label>
                Name
                <input
                  {...field('name')}
                  placeholder="Camille"
                  maxLength={70}
                />
                {error('name')}
              </label>
              <label>
                Email
                <input
                  type="email"
                  {...field('email')}
                  maxLength={150}
                  placeholder="muse@example.com"
                />
                {error('email')}
              </label>
              <label>
                Piece
                <span className="select">
                  <select {...field('kind')}>
                    <option value="">Choose a piece</option>
                    {[
                      'Tailoring',
                      'Knitwear',
                      'Draped evening wear',
                      'Accessories',
                      'Complete look',
                      'Other',
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </span>
                {error('kind')}
              </label>
              <label>
                Your idea
                <textarea
                  {...field('vision')}
                  placeholder="Tell us about the shape, fabric or occasion…"
                  maxLength={800}
                  rows={4}
                />
                {error('vision')}
              </label>
              <button className="button wide">Review inquiry</button>
            </form>
          ) : step === 2 ? (
            <div className="review">
              <h2>Review your inquiry</h2>
              <p>
                {data.name}
                <br />
                {data.email}
              </p>
              <h3>{data.kind}</h3>
              <p className="recipe">{data.vision}</p>
              <p className="notice">
                This is a simulation. No email will be sent.
              </p>
              <button
                className="button wide"
                onClick={() => {
                  set(blank)
                  jump(3)
                }}
              >
                Complete demo inquiry
              </button>
              <button className="under" onClick={() => jump(1)}>
                Edit details
              </button>
            </div>
          ) : (
            <div className="review" role="status">
              <h2>Demo complete</h2>
              <p>
                Your inquiry was simulated. Nothing was sent to the atelier or
                stored on this device.
              </p>
              <button className="under" onClick={() => jump(1)}>
                Start a new inquiry
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Info({ page }) {
  return (
    <div className="support gutter">
      <p className="eyebrow">Orvène</p>
      <h1>{titles[page]}</h1>
      {page === 'sizing' ? (
        <>
          <Measurement />
          <p>
            Check the fit notes for each garment. Accessories are made in one
            size.
          </p>
          <a href="#/shop" className="under">
            Shop collection
          </a>
        </>
      ) : page === 'privacy' ? (
        <>
          <h3>About this demonstration</h3>
          <p>
            Orvène is a fictional fashion house created as an independent design
            study by Yantrr Studio. The fashion photographs are AI-generated.
            Products and services are illustrative.
          </p>
          <h3>What stays on your device</h3>
          <p>
            The storefront saves product identifiers, sizes, length preferences
            and quantities in your browser so the bag survives a refresh. Remove
            the items or complete the demo checkout to clear them. If storage is
            blocked, the bag resets on reload.
          </p>
          <p>
            The inquiry form uses temporary page memory. It clears after
            completion or when you leave the page. This store sends no form
            data, collects no payment details and uses no third-party trackers.
          </p>
          <a
            href="./licenses.txt"
            className="under"
            target="_blank"
            rel="noopener"
          >
            Software and font notices
          </a>
        </>
      ) : (
        <>
          <p>
            This is a concept store. No purchase, delivery, return or
            appointment is made here.
          </p>
          <details open>
            <summary>Sizing &amp; adjustments</summary>
            <p>
              Use our{' '}
              <a href="#/sizing" className="under">
                size guide
              </a>{' '}
              with the fit notes on each piece. For a different length or a new
              pattern, explore{' '}
              <a href="#/commissions" className="under">
                custom work
              </a>
              .
            </p>
          </details>
          <details>
            <summary>Delivery &amp; returns</summary>
            <p>
              The sample checkout offers free atelier pickup or a €24 courier
              option. No parcel is created. To change your selection, edit your
              bag or begin a new demo order.
            </p>
          </details>
          <details>
            <summary>Looking after a piece</summary>
            <p>
              Air wool between wears. Fold knitwear flat and hang silk away from
              direct sunlight. See the composition and care notes on each
              product for cleaning instructions.
            </p>
          </details>
          <details>
            <summary>Commission process</summary>
            <p>
              Choose a piece and sketch out your idea in the{' '}
              <a href="#/commissions" className="under">
                inquiry form
              </a>
              . Review the brief, then complete the simulation to see
              confirmation. Nothing leaves this page.
            </p>
          </details>
        </>
      )}
    </div>
  )
}
const destinations = [
  ['shop', 'Shop all'],
  ['rail', 'The rail'],
  ['runway', 'Runway'],
  ['commissions', 'Commissions'],
  ['about', 'About the house'],
]
function Menu() {
  return (
    <nav className="drawerlinks" aria-label="All pages">
      <a className="brand" href="#/">
        ORVÈNE
      </a>
      <div>
        {destinations.map(([r, n]) => (
          <a key={r} href={'#/' + r}>
            {n}
          </a>
        ))}
      </div>
      <div className="secondary">
        {groups.slice(1).map((n) => (
          <a key={n} href={'#/shop/' + n.toLowerCase()}>
            {n}
          </a>
        ))}
      </div>
      <div className="secondary">
        <a href="#/service">Client care</a>
        <a href="#/sizing">Size guide</a>
      </div>
    </nav>
  )
}
function Footer() {
  return (
    <footer className="gutter">
      <div className="footupper">
        <a href="#/" className="brand">
          ORVÈNE
        </a>
        <nav aria-label="Explore">
          {destinations.map(([r, n]) => (
            <a key={r} href={'#/' + r}>
              {n}
            </a>
          ))}
        </nav>
        <nav aria-label="Information">
          <a href="#/service">Client care</a>
          <a href="#/sizing">Size guide</a>
          <a href="#/privacy">Privacy &amp; credits</a>
        </nav>
        <button
          className="under"
          onClick={() => {
            document.querySelector('main').focus({ preventScroll: true })
            scrollTo({ top: 0, behavior: motion() ? 'smooth' : 'instant' })
          }}
        >
          Back to top
        </button>
      </div>
      <div className="footnote">
        <span>© Orvène 2026</span>
        <span>Concept store · EUR</span>
      </div>
    </footer>
  )
}
const labels = {
  bag: 'Shopping bag',
  product: 'Product details',
  menu: 'Menu',
  light: 'Runway gallery',
  checkout: 'Checkout',
  success: 'Confirmation',
}
function Dialog({ type, label, close, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const d = ref.current,
      previous = document.activeElement
    const lock = document.documentElement.style.overflow
    d.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      d.close()
      document.documentElement.style.overflow = lock
      previous?.focus?.({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => {
    ref.current.scrollTop = 0
    ref.current.querySelector('.dismiss').focus({ preventScroll: true })
  }, [type])
  return (
    <dialog
      ref={ref}
      className={'modal ' + type}
      aria-label={label || labels[type]}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const b = ref.current.getBoundingClientRect()
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close()
        }
      }}
    >
      <div className="modalbar">
        <button className="dismiss" aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
function App() {
  const [view, go] = useState(location.hash),
    [modal, open] = useState(null)
  const [bag, setBag] = useState(readBag),
    [storage, canStore] = useState(true)
  const page = route(),
    home = page === 'home' || page === 'rail'
  const main = useRef(null)
  function close() {
    open(null)
  }
  function inspect(p, size = '', lift = false) {
    open({ type: 'product', p, size, lift })
  }
  function railProduct(p) {
    inspect(p, '', true)
  }
  function saveBag(next) {
    setBag(next)
    try {
      if (next.length) localStorage.setItem(bagKey, JSON.stringify(next))
      else localStorage.removeItem(bagKey)
      canStore(true)
    } catch {
      canStore(false)
    }
  }
  function update(i, delta) {
    let next = bag.slice()
    if (!delta) next.splice(i, 1)
    else
      next[i] = { ...bag[i], qty: Math.min(9, Math.max(1, bag[i].qty + delta)) }
    saveBag(next)
  }
  function add(line) {
    const next = bag.filter((_, i) => i !== modal?.index)
    const match = next.findIndex(
      (l) => l.id === line.id && l.size === line.size && l.hem === line.hem,
    )
    if (match >= 0) {
      const qty = next[match].qty + line.qty
      if (qty > 9)
        return 'Up to nine of each size. Adjust the quantity in your bag.'
      next[match] = { ...line, qty }
    } else next.splice(modal?.index ?? next.length, 0, line)
    saveBag(next)
    open({ type: 'bag' })
  }
  function complete(amount) {
    saveBag([])
    open({ type: 'success', amount })
  }
  useEffect(() => {
    function change() {
      close()
      go(location.hash)
    }
    function follow(e) {
      const a = e.target.closest?.('a')
      if (
        !a ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.shiftKey ||
        e.metaKey ||
        e.altKey ||
        !a.hash.startsWith('#/')
      )
        return
      if (a.hash === location.hash) {
        e.preventDefault()
        close()
        requestAnimationFrame(() => {
          main.current.focus({ preventScroll: true })
          scrollTo(
            0,
            page === 'rail'
              ? 0
              : 0,
          )
        })
      }
    }
    addEventListener('hashchange', change)
    document.addEventListener('click', follow)
    return () => {
      removeEventListener('hashchange', change)
      document.removeEventListener('click', follow)
    }
  }, [page])
  const lastPage = useRef(null)
  useLayoutEffect(() => {
    document.title = (titles[page] || 'Page unavailable') + ' — Orvène'
    const from = lastPage.current
    if (page !== 'shop' || from !== 'shop') {
      if (from) main.current.focus({ preventScroll: true })
      if (page === 'rail')
        document
          .getElementById('rail')
          .scrollIntoView({
            behavior: motion() && from === 'home' ? 'smooth' : 'instant',
          })
      else scrollTo({ top: 0, behavior: 'instant' })
    }
    lastPage.current = page
  }, [view])
  return (
    <>
      <button
        className="skip"
        onClick={() => {
          main.current.focus()
          main.current.scrollIntoView()
        }}
      >
        Skip to content
      </button>
      <Header
        count={bag.reduce((v, l) => v + l.qty, 0)}
        open={open}
      />
      <main ref={main} tabIndex={-1} className={home ? 'landing' : 'inner'}>
        {home ? (
          <Home inspect={railProduct} />
        ) : page === 'shop' ? (
          <Shop inspect={inspect} />
        ) : page === 'runway' ? (
          <Runway open={open} inspect={inspect} />
        ) : page === 'about' ? (
          <About />
        ) : page === 'commissions' ? (
          <Commission />
        ) : page === 'missing' ? (
          <div className="empty">
            <h1>Page unavailable</h1>
            <p>There’s no collection at this address.</p>
            <a className="button" href="#/">
              Back to Orvène
            </a>
          </div>
        ) : (
          <Info page={page} />
        )}
      </main>
      <Footer />
      {modal && (
        <Dialog type={modal.type} label={modal.p?.name} close={close}>
          {modal.type === 'menu' ? (
            <Menu />
          ) : modal.type === 'bag' ? (
            <Bag bag={bag} update={update} open={open} storage={storage} />
          ) : modal.type === 'product' ? (
            <Product
              item={modal.p}
              initial={modal.size}
              length={modal.hem}
              lift={modal.lift}
              add={add}
              edit={modal.index != null}
              qty={modal.qty}
            />
          ) : modal.type === 'checkout' ? (
            <Checkout bag={bag} open={open} complete={complete} />
          ) : modal.type === 'light' ? (
            <Lightbox initial={modal.i} inspect={inspect} />
          ) : (
            <div className="panelbody successcopy">
              <p className="eyebrow">Simulated total · {price(modal.amount)}</p>
              <h2>Demo complete</h2>
              <p>
                Your bag has been cleared. No order was placed and you haven’t
                been charged.
              </p>
              <a href="#/shop" className="button">
                Return to collection
              </a>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
class StoreBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <main className="empty">
        <h1>Something went wrong</h1>
        <p>The store could not open this view.</p>
        <button
          className="button"
          onClick={() => {
            location.hash = '#/'
            location.reload()
          }}
        >
          Reload the store
        </button>
      </main>
    ) : (
      this.props.children
    )
  }
}
createRoot(document.getElementById('app')).render(
  <StoreBoundary>
    <App />
  </StoreBoundary>,
)
