/* eslint-disable @next/next/no-img-element */
export default function Projects() {
  return (
    <>
<section className="dark proj" id="projects"><div className="wrap">
<div className="ptop"><div className="ctl"><button id="sort" className="circ" type="button" data-s="0" title="Urutan asli" aria-label="Urutan asli"><svg width="12" height="17" viewBox="0 0 12 17"><path className="u" d="M6 1l5 6.5H1z"/><path className="d" d="M6 16l5-6.5H1z"/></svg></button>
<div className="dd" id="plat"><button className="pill" type="button"></button><ul></ul></div>
<div className="dd" id="stk"><button className="pill" type="button"></button><ul></ul></div></div>
<h2>Projects<sup id="cnt"></sup></h2></div>
<div className="pmain"><div className="pinfo"><h3 id="pname"></h3><div id="pdate"></div><div id="ptags"></div><p id="pdesc"></p><a id="pgo" className="btn" href="#">Visit</a></div>
<figure><div className="pw"><div className="ph p"><img id="pimg" alt="" /></div>
<div className="nav" id="pnav">
<button className="nb prev" id="pprev" type="button" aria-label="Project sebelumnya"><svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>
<button className="tg" type="button" aria-label="Navigasi project" aria-expanded="false"><svg viewBox="0 0 24 24"><g className="ic-a"><path d="M9 6 3.5 12 9 18"/><path d="M15 6l5.5 6L15 18"/></g><g className="ic-x"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></g></svg></button>
<button className="nb next" id="pnext" type="button" aria-label="Project berikutnya"><svg viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>
</div></div><figcaption id="pcap"></figcaption></figure></div>
<div className="dots" id="pdots"></div></div></section>
    </>
  );
}
