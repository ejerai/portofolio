import Logo from "./Logo";
import { profile, socials } from "@/content/site";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="fl">
          <a className="logo" href="#" aria-label="jra"><Logo color /></a>
          <small>© 2026 {profile.name}.<br />All rights reserved</small>
        </div>
        <div className="fr">
          <div>
            <h4>Say hi</h4>
            <a href={`mailto:${profile.email}`}>Email</a>
            <a href={profile.linkedin}>LinkedIn</a>
          </div>
          <div>
            <h4>Social</h4>
            {["Instagram", "LinkedIn", "GitHub"].map((n) => (
              <a key={n} href={socials.find((x) => x.name === n)!.url}>{n}</a>
            ))}
          </div>
          <div>
            <h4>Downloads</h4>
            <a href={profile.resume}>Resume</a>
          </div>
        </div>
      </div>
    </footer>
  );
}