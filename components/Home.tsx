import Logo from "./Logo";
export default function Home() {
  return (
    <>
<canvas id="grid"></canvas>
<a className="logo hl" href="#" aria-label="jra"><Logo /></a>
<header className="top">
<div className="clocks"><div><b>Indonesia</b><span data-tz="Asia/Jakarta"></span></div></div></header>

<section className="hero">
<svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><filter id="chalk"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></svg>
<div className="chalk">
<h1 className="w w1">Hi, I'm <span className="nm">ezra</span></h1>
<div className="sw"><p className="sub w w2">Informatics Engineering Student</p><svg className="arr" viewBox="0 0 60 70" fill="none" stroke="#1a7f37" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength="1" d="M8 66C10 40 30 20 50 10M50 10L30 8M50 10L46 30"/></svg></div>
</div>
</section>
    </>
  );
}