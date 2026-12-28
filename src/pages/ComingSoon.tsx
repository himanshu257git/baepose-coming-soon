import { BrandLogo } from '../components/BrandLogo';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowLeft, Check, Mail, Pause, Play, Plus, ArrowUpRight, Camera } from 'lucide-react';
import { api, type Attribution } from '../services/api';
import './comingSoon.css';

const photos = [
  ['beach-friends','Friends walking together along the beach','Travel'],
  ['guests','Three friends in colourful sarees laughing together','Wedding guests'],
  ['birthday','A family gathered around a birthday cake','Birthdays'],
  ['concert','Confetti falling over a concert crowd','Live events']
];

const stories = [
  {
    photo: photos[1],
    secondAlt: 'Two friends in sarees sharing a laugh',
    title: 'All dressed up, together.',
    problem: 'The wedding photographer is busy with the couple. Your entire group is finally in one place, dressed up and ready for a photo.',
    solution: 'Book a BaePose creator for an hour. Get the group portrait, the dance floor candids and the laughs in between. Split the cost with your friends.',
  },
  {
    photo: photos[0],
    secondAlt: 'Friends strolling beside the water at dusk',
    title: 'A Goa trip beyond selfies.',
    problem: 'You want photos of your friends exploring Goa together. Bringing a photographer along would stretch the trip budget.',
    solution: 'Find a local freelancer or hobby photographer through BaePose. Book an hour at sunset or a few days, and skip the extra travel and hotel costs.',
  },
  {
    photo: photos[2],
    secondAlt: 'Children blowing out birthday candles together',
    title: 'This time, Dad’s in the photo.',
    problem: 'Every birthday, Dad picks up the phone to film the cake cutting. Every year, he’s missing from the family picture.',
    solution: 'Bring in a local creator just for the cake cutting and family photos. Everyone gets in the frame without paying for a full evening of coverage.',
  },
  {
    photo: ['graduation','A graduate in her cap and gown hugging her mother','Graduations'],
    secondAlt: 'A graduate raising his hands with his parents',
    title: 'One degree, three proud smiles.',
    problem: 'You have a photo of the handshake on stage. The one you really want is the moment your parents find you in the crowd.',
    solution: 'Book a creator outside the auditorium for an hour. Capture the hugs, take a family portrait and share the session with your classmates.',
  },
  {
    photo: ['proposal','A man kneeling to propose on a rocky beach','Proposals'],
    secondAlt: 'A man in a blue suit presenting an engagement ring',
    title: 'Keep the surprise a surprise.',
    problem: 'You’ve picked the spot and hidden the ring. Setting up a tripod just before you ask might give the whole thing away.',
    solution: 'Agree on a meeting point and a signal with a local creator. One short booking covers the question, the reaction and your first portraits together.',
  },
  {
    photo: ['race-day','A runner celebrating with his arms outstretched','Race days'],
    secondAlt: 'Two runners displaying their medals at the finish',
    title: 'Your first 10K together.',
    problem: 'You trained together for months. At the finish, everyone’s catching their breath and nobody thinks to take a photo.',
    solution: 'Have a creator meet your running group near the finish. Share the cost of an hour for candid celebrations, medal shots and a group reel.',
  },
  {
    photo: ['studio','A ceramic artist shaping clay on a pottery wheel','Small businesses'],
    secondAlt: 'A close-up of hands shaping a pot on the wheel',
    title: 'Show the hands behind the work.',
    problem: 'Customers love seeing how you make your pottery. Filming yourself at the wheel means stopping to clean your hands and move the phone.',
    solution: 'Book a local creator for one studio session. Get close-ups of the process, finished pieces and enough footage for several posts.',
  },
  {
    photo: ['moving-day','A couple showing the keys to their new home','Moving day'],
    secondAlt: 'A smiling couple sitting among moving boxes',
    title: 'The first photo in your new home.',
    problem: 'Your camera roll is full of empty rooms and furniture measurements. There’s hardly a picture of the two of you moving in.',
    solution: 'Book a local creator for an hour to catch the key handover, the first box through the door and a chai break on the living room floor.',
  },
  {
    photo: ['first-gig','A musician singing and playing acoustic guitar','Live performances'],
    secondAlt: 'A close-up of a musician playing acoustic guitar',
    title: 'Your first gig, from the front row.',
    problem: 'You’re all on stage. The only clip from your last show was filmed from the back of the room, behind a sea of heads.',
    solution: 'Split the cost of a creator with your band for one set. Get close-ups, crowd reactions and a short reel to send to the next venue.',
  },
];

function StoryPhotos({photo, secondAlt}: Pick<typeof stories[number], 'photo' | 'secondAlt'>) {
  const [image, alt, label] = photo;
  const rail = useRef<HTMLDivElement>(null);
  const [second, setSecond] = useState(false);
  function switchPhoto() {
    const track = rail.current;
    if (track) track.scrollTo({left: second ? 0 : track.clientWidth});
  }
  return <div className="story-photos">
    <div className="story-pair" ref={rail} onScroll={({currentTarget})=>
      setSecond(currentTarget.scrollLeft > currentTarget.clientWidth / 2)}>
      <img src={'/editorial/'+image+'.webp'} alt={alt} loading="lazy"/>
      <img src={'/editorial/'+image+'-2.webp'} alt={secondAlt} loading="lazy"/>
    </div>
    <button onClick={switchPhoto} aria-label={label + ': show photo ' + (second ? 1 : 2) + ' of 2'}>
      {second && <ArrowLeft size={16}/>}
      {second ? '2 / 2' : '1 / 2'}
      {!second && <ArrowRight size={16}/>}
    </button>
  </div>;
}

function UseCases() {
  return <section id="use-cases" aria-labelledby="stories-heading">
    <p className="eyebrow">When to use BaePose</p>
    <h2 id="stories-heading">Who takes the photo when everyone’s in it?</h2>
    <div className="story-grid">
      {stories.map(({photo,secondAlt,title,problem,solution})=>
        <article key={photo[0]}>
          <StoryPhotos photo={photo} secondAlt={secondAlt}/>
          <p className="eyebrow">{photo[2]}</p>
          <h3>{title}</h3>
          <p>{problem}</p>
          <p>{solution}</p>
        </article>
      )}
    </div>
  </section>;
}

function attribution(): Attribution {
  const params = new URLSearchParams(location.search);
  const tag = (key:string) => (params.get('utm_'+key) ?? '').trim()
    .replace(/[^\p{L}\p{N} ._+~-]/gu,'').slice(0,80);
  let referrer = '';
  if (document.referrer) {
    const host = new URL(document.referrer).hostname;
    if (host !== location.hostname && /^[a-z0-9.-]{1,200}$/.test(host)) referrer = host;
  }
  return { source: tag('source'), medium: tag('medium'), campaign: tag('campaign'), referrer };
}

export default function ComingSoon() {
  const [origin] = useState(attribution);
  const counted = useRef(false);
  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [touching, setTouching] = useState(false);
  useEffect(() => {
    if (paused || touching) return;
    const timer = window.setTimeout(() => setPosition((position + 1) % photos.length), 4000);
    return () => window.clearTimeout(timer);
  }, [position, paused, touching]);
  const swipeStart = useRef<{x:number,y:number} | null>(null);
  const [status,setStatus] = useState<'idle'|'pending'|'joined'>('idle');
  const [error,setError] = useState('');
  useEffect(()=>{
    if (counted.current) return;
    counted.current = true;
    void api.launch.view(origin).catch(()=>{ /* Signup works independently of reporting. */ });
  },[origin]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== 'idle') return;
    const form = new FormData(event.currentTarget);
    setStatus('pending');
    setError('');
    try {
      await api.launch.join({...origin,email:String(form.get('email')).trim(),website:String(form.get('website'))});
      setStatus('joined');
    } catch(e) {
      setError(e instanceof Error && e.name === 'Error' ? e.message : 'We could not confirm your signup. Please try again.');
      setStatus('idle');
    }
  }

  return <div className="soon">
    <header>
      <div className="soon-brand"><BrandLogo /></div>
      <nav><a href="#use-cases">When to use BaePose</a><a href="#creators">For creators</a></nav>
      <a className="join-link" href={status==="joined"?"#waitlist":"#signup"}>Join waitlist <ArrowUpRight size={17}/></a>
    </header>
    <main>
      <div className="soon-hero">
        <section className="soon-intro">
          <p className="launch-callout">
            <strong>India, say cheese!</strong>
            <span className="eyebrow">Launching soon</span>
          </p>
          <h1>You live it.<br/><em>We capture it.</em></h1>
          <p className="soon-copy">Book a local creator for candid photos and reels. Whether you’re at a friend’s wedding or away for the weekend, you can put your phone down and be in the picture.</p>
          <div id="waitlist">
        {status === 'joined' ? <div role="status" className="soon-done"><Check size={26}/>
          <div><strong>You&rsquo;re on the list!</strong><p>We&rsquo;ll email you when BaePose launches.</p></div>
        </div> : <form onSubmit={submit}>
          <div className="soon-entry">
            <label><Mail size={20} aria-hidden="true"/><input id="signup" autoComplete="email" type="email" required name="email" maxLength={254}
              aria-label="Email address" placeholder="Your email address" disabled={status==='pending'} onChange={()=>setError('')}/></label>
            <input hidden tabIndex={-1} name="website" autoComplete="off"/>
            <button disabled={status==='pending'}>{status==='pending'?'Joining...':'Join waitlist'} <ArrowRight size={18}/></button>
          </div>
          {error && <p role="alert">{error}</p>}
          <p className="soon-note">Get an email when we launch. No spam.</p>
        </form>}
          </div>
        </section>
        <div className="soon-gallery" role="region" aria-label="Photography samples">
        <div className="soon-prints" onTouchStart={({touches})=>{
            setTouching(true);
            swipeStart.current = touches.length === 1 ? {x:touches[0].clientX,y:touches[0].clientY} : null;
          }}
          onTouchCancel={()=>setTouching(false)}
          onTouchEnd={({changedTouches})=>{
            setTouching(false);
            const start = swipeStart.current;
            swipeStart.current = null;
            if (!start) return;
            const dx = start.x - changedTouches[0].clientX;
            const dy = start.y - changedTouches[0].clientY;
            if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
              setPosition(i => (i + Math.sign(dx) + photos.length) % photos.length);
            }
          }}>
          {photos.map(([image,alt],i) => <img key={image} className={position===i?'current':''}
            src={'/editorial/'+image+'.webp'} alt={alt} aria-hidden={position!==i} fetchPriority={i===0?'high':'auto'}/>)}
          <div className="photo-label"><Camera size={18}/> {photos[position][2]}</div>
        </div>
        <div className="soon-controls">
          <button aria-label="Previous photo" onClick={()=>setPosition((position+photos.length-1)%photos.length)}><ArrowLeft size={18}/></button>
          <span aria-live={paused ? 'polite' : 'off'} className="font-mono-tech">0{position+1} / 0{photos.length}</span>
          <button aria-label="Next photo" onClick={()=>setPosition((position+1)%photos.length)}><ArrowRight size={18}/></button>
          <button aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={()=>setPaused(p=>!p)}>
            {paused ? <Play size={16}/> : <Pause size={16}/>}
          </button>
        </div>
        </div>
      </div>
      <UseCases />
      <section id="creators">
        <div>
          <p className="eyebrow">Creator Program</p>
          <h2>Earn as a <span>local creator
            <svg aria-hidden="true" viewBox="0 0 300 18" preserveAspectRatio="none">
              <path d="M2 13Q104 -2 298 5Q152 3 23 15M12 15Q118 4 284 9M63 15Q140 9 247 12"/>
            </svg>
          </span></h2>
        </div>
        <div><p>Turn your photography and reel-making skills into paid work. Take on freelance shoots in your city or join BaePose as a creator partner.</p>
        <a href={status==="joined"?"#waitlist":"#signup"}>Get launch updates <ArrowUpRight size={18}/></a></div>
      </section>
      <section className="questions">
        <h2>Common questions</h2>
        <div>{[
          ['Can I book a shoot now?', 'Bookings will open after launch. Join the waitlist for a launch email.'],
          ['Can I book a photographer while travelling?', 'You will be able to hire a local photographer for an hour, a full day or several days without paying for their travel or accommodation.'],
          ['How will event matching work?', 'Choose your event type and BaePose will automatically assign a local creator with relevant experience.'],
          ['What equipment will creators use?', 'Creators will shoot candid photos and short reels on a smartphone, using your phone or theirs.'],
          ['How do I join the Creator Program?', 'Join the launch waitlist above. You will be able to explore freelance gigs and creator partnerships when the program opens.']
        ].map(([q,a])=><details key={q}><summary>{q}<Plus size={19}/></summary><p>{a}</p></details>)}</div>
      </section>
    </main>
    <footer><span>&copy; {new Date().getFullYear()} BaePose</span><span>Made with ❤️ in India</span></footer>
  </div>;
}
