import StackIcons from "./StackIcons";
import { disciplines } from "@/content/site";

export default function What() {
  return (
    <>
<section className="what"><div className="wrap">
<div className="head"><h2>What I do</h2><p>Berikut beberapa bidang yang saya pelajari, klik untuk lihat proyek yang selaras.</p></div>
<div className="cards">
{disciplines.map((d, k) => (<button className="card" data-c={d.cat} key={d.title}><span className="ar">↗</span><small>{String(k + 1).padStart(2, "0")}.</small><h3>{d.title}</h3><p>{d.text}</p></button>))}
</div>
<StackIcons />
</div></section>
    </>
  );
}
