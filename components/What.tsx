import StackIcons from "./StackIcons";

export default function What() {
  return (
    <>
<section className="what"><div className="wrap">
<div className="head"><h2>What I do</h2><p>Berikut beberapa bidang yang saya pelajari, klik untuk lihat proyek yang selaras.</p></div>
<div className="cards">
<button className="card" data-f="MySQL"><span className="ar">↗</span><small>01.</small><h3>AI/ML</h3><p>Mengolah data menjadi insight dan menghadirkan fitur AI dalam aplikasi.</p></button>
<button className="card" data-f="JavaScript"><span className="ar">↗</span><small>02.</small><h3>FRONTEND WEB</h3><p>Membangun tampilan web yang responsif dan nyaman digunakan.</p></button>
<button className="card" data-f="Laravel"><span className="ar">↗</span><small>03.</small><h3>BACKEND</h3><p>Integrasi database menggunakan PHP, Laravel, Supabase, dan Neon</p></button>
<button className="card" data-f=""><span className="ar">↗</span><small>04.</small><h3>UI/UX DESIGN</h3><p>Merancang tampilan yang sederhana, jelas, dan mudah digunakan.</p></button>
<button className="card" data-f="Java"><span className="ar">↗</span><small>05.</small><h3>ANDROID</h3><p>Aplikasi Android dengan Java dan REST API.</p></button>
</div>
<StackIcons />
</div></section>
    </>
  );
}
