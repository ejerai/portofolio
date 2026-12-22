import Logo from "./Logo";
import HeroCard from "./HeroCard";

export default function Home() {
  return (
    <>
      <canvas id="grid"></canvas>
      <a className="logo hl" href="#" aria-label="jra"><Logo /></a>
      <header className="top">
        <div className="clocks">
          <div className="nmx" aria-label="Ezra Rahmaditya"><span id="tname" aria-hidden="true"></span><i className="tcur" aria-hidden="true"></i></div>
          <div className="ckx"><b>Indonesia</b><span data-tz="Asia/Jakarta"></span></div>
        </div>
      </header>

      <section className="hero jm-hero">
        <HeroCard />
      </section>
    </>
  );
}
