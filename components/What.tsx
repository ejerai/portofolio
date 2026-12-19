import StackIcons from "./StackIcons";

export default function What() {
  return (
    <>
<section className="what"><div className="wrap">
<div className="head"><h2>What I do</h2><p>These are the disciplines I work in. Pick one and the projects below filter to match.</p></div>
<div className="cards">
<button className="card" data-f="JavaScript"><span className="ar">↗</span><small>01.</small><h3>FRONTEND WEB</h3><p>HTML, CSS, JavaScript. Halaman yang rapi dan responsif.</p></button>
<button className="card" data-f="Laravel"><span className="ar">↗</span><small>02.</small><h3>BACKEND LARAVEL</h3><p>PHP dan Laravel, dari database sampai deploy.</p></button>
<button className="card" data-f="Java"><span className="ar">↗</span><small>03.</small><h3>ANDROID</h3><p>Aplikasi Android dengan Java dan REST API.</p></button>
<button className="card" data-f=""><span className="ar">↗</span><small>04.</small><h3>UI/UX DESIGN</h3><p>Detail kecil yang jarang dilihat orang tetap dirapikan.</p></button>
<button className="card" data-f="MySQL"><span className="ar">↗</span><small>05.</small><h3>DATABASE</h3><p>MySQL dan Supabase untuk data yang tertata.</p></button>
</div>
<StackIcons />
</div></section>
    </>
  );
}
