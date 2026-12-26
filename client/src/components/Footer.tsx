import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';

const social = [
  { name: 'Instagram', url: 'https://www.instagram.com/saurabh_shisode_?igsh=MWZ3cHRwNmM0NTJxNA==', Icon: Instagram },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/saurabh-shisode-686476248/', Icon: Linkedin },
  { name: 'X', url: 'https://x.com/NotSaurabh_?t=9cnJ8PnEbgz4XIixYymSeA&s=09', Icon: Twitter },
  { name: 'GitHub', url: 'https://github.com/SaurabhShisode', Icon: Github },
];

export default function Footer() {
  return (
    <footer className="mt-20 bg-field text-white sm:mt-24">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-8">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 font-medium [&_a:hover]:underline [&_a]:underline-offset-4 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
            <li><Link to="/home">Shop</Link></li>
            <li><Link to="/farmer-login">For farmers</Link></li>
            <li><Link to="/#questions">Questions</Link></li>
            <li><Link to="/#contact-us">Contact</Link></li>
            <li><a href="https://www.termsfeed.com/live/3cdb6ed6-7926-4bb1-b2ac-10926a21316f">Privacy</a></li>
          </ul>
        </nav>
        <ul className="-mx-2.5 flex">
          {social.map(({ name, url, Icon }) => (
            <li key={name}><a href={url} aria-label={name} className="btn-icon text-white hover:bg-white/15"><Icon size={20} aria-hidden="true" /></a></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
