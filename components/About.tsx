/* eslint-disable @next/next/no-img-element */
import { about, socials } from "@/content/site";

export default function About() {
  return (
    <section className="dark about">
      <div className="wrap">
        <figure>
          <div className="ph"><img id="aimg" src={about.image} alt={about.alt} loading="lazy" decoding="async" /></div>
          <figcaption>{about.caption}</figcaption>
        </figure>
        <div className="txt">
          <h2>{about.title}</h2>
          <p>{about.text}</p>
          <div className="soc">
            {socials.filter((s) => s.name !== "Instagram").map((s) => (
              <a key={s.name} href={s.url}><img src={s.icon} alt={s.name} /></a>
            ))}
          </div>
          {about.quote && <blockquote>{about.quote}<cite>{about.cite}</cite></blockquote>}
        </div>
      </div>
    </section>
  );
}
