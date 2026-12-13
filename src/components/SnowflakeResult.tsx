'use client';

import {useEffect, useState} from 'react';
import styles from './SnowflakeResult.module.css';
import {optimized} from '../images';

const profiles = [
  {name:'Sensitive & Subtle', label:'Mist-Pink Feathered Snowflake', image:'/snowflakes/01-sensitive-soft-pink-feathery.webp', description:'You are highly attuned to emotions, change, and subtle details, often noticing what others miss. Your inner world is rich, empathetic, and easily moved by small moments.'},
  {name:'Rational & Calm', label:'Ice-Blue Geometric Snowflake', image:'/snowflakes/02-rational-cool-ice-blue-geometric.webp', description:'You tend to analyze before you act, valuing logic, order, and sound judgment. You are less likely to be led by emotion and more inclined to find a clear, effective solution.'},
  {name:'Free Explorer', label:'Blue-Violet Spreading Snowflake', image:'/snowflakes/03-free-exploration-blue-violet-spreading.webp', description:'You are curious, resistant to fixed rules, and eager to try new directions. The discoveries made along the way often matter more to you than a single definite answer.'},
  {name:'Stable & Ordered', label:'Silver-Gray Plate Crystal Snowflake', image:'/snowflakes/04-stable-order-silver-gray-plate.webp', description:'You value rhythm, structure, and a sense of control, and prefer things to be clear and well organized. Stability helps you feel grounded, and others often see you as dependable.'},
  {name:'Gentle Empath', label:'Pearl-White Frost Snowflake', image:'/snowflakes/05-gentle-empath-pearl-white-frost.webp', description:'You easily understand how others feel and naturally care for the emotions around you. More than competition, you value ease, understanding, and acceptance in relationships.'},
  {name:'Independent & Reserved', label:'Smoke-Blue Minimal Snowflake', image:'/snowflakes/06-independent-introverted-smoke-blue.webp', description:'You prefer to think and act at your own pace without relying heavily on outside attention or approval. You may be quiet, but your boundaries and judgments are usually clear.'},
  {name:'Passionate Actor', label:'Cyan-Blue Burst Snowflake', image:'/snowflakes/07-passionate-action-cyan-blue-burst.webp', description:'You would rather begin and discover the answer through action. You bring momentum and energy to new situations and are often willing to take the first step.'},
  {name:'Curious Perceiver', label:'Cyan-Violet Starburst Snowflake', image:'/snowflakes/08-curious-perceptive-cyan-violet-starburst.webp', description:'You are sensitive to details, change, and the unknown, and you naturally observe and ask questions. A small detail can quickly open many new possibilities in your mind.'},
  {name:'Connected & Symbiotic', label:'Ice-Cyan Network Snowflake', image:'/snowflakes/09-connected-symbiotic-ice-cyan-network.webp', description:'Relationships matter deeply to you, and you are skilled at finding links between people and ideas. You trust cooperation, exchange, and mutual influence more than complete isolation.'},
  {name:'Steadfast & Self-Possessed', label:'Silver-Blue Thick-Branched Snowflake', image:'/snowflakes/10-steadfast-silver-blue-thick-branch.webp', description:'You have a stable inner core, clear principles, and judgments that are not easily shaken. Under pressure, you tend to persist, take responsibility, and keep your own rhythm.'},
  {name:'Imaginative & Intuitive', label:'Lavender Floating Snowflake', image:'/snowflakes/11-fantasy-intuitive-lavender-floating.webp', description:'You trust feeling, imagination, and intuition, often seeing possibilities beyond immediate reality. You welcome open, ambiguous, and uncertain answers.'},
  {name:'Deep Thinker', label:'Deep Gray-Blue Layered-Core Snowflake', image:'/snowflakes/12-deep-thinker-gray-blue-layered-core.webp', description:'You keep asking deeper questions and are rarely satisfied with surface explanations. You may need time to organize your thoughts, but you often uncover the more complex relationships beneath them.'},
];
import {readProgress,score} from '../progress';

export default function SnowflakeResult() {
  const [typeIndex, setTypeIndex] = useState<number | null>(null);

  useEffect(() => {
    const {answers,completed} = readProgress();
    if (completed.length === 6) setTypeIndex(score(answers));
  }, []);

  const profile = typeIndex === null ? null : profiles[typeIndex];

  return <main className={styles.page}>
    {profile ? <section className={styles.result} aria-labelledby="profile-title">
      <figure className={styles.flake}>
        <img src={optimized(profile.image)} fetchPriority="high" onError={e=>{if(e.currentTarget.src.endsWith('.avif')) e.currentTarget.src=profile.image}} alt={`${profile.name}, ${profile.label}`} />
      </figure>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>YOUR SNOWFLAKE · {String(typeIndex + 1).padStart(2, '0')} / 12</p>
        <h1 id="profile-title">{profile.name}</h1>
        <p className={styles.label}>{profile.label}</p>
        <p className={styles.description}>{profile.description}</p>
        <p className={styles.ending}>This snowflake is the shape left by your journey.</p>
      </div>
    </section> : <section className={styles.empty}>
      <p className={styles.eyebrow}>THE JOURNEY IS NOT FINISHED</p>
      <h1>COMPLETE THE SIX EXPLORATIONS FIRST</h1>
      <p>Complete all six observation chapters to generate the snowflake that corresponds to your answers.</p>
      <a href="/?chapter=observations&index=0#observations">RETURN TO THE SIX EXPLORATIONS</a>
    </section>}
  </main>;
}
