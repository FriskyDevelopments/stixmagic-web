import Link from 'next/link';
import Image from 'next/image';
import ReactionPress from './ReactionPress';
import { loadPipelineManifest } from './integrations/manifest';
import './press.css';

export default async function HomePage() {
  const { packs } = await loadPipelineManifest();
  const featured = packs.filter(pack => pack.previewUrl?.endsWith('.gif')).slice(0, 3);
  return <div className="stix-home">
    <section className="press-intro">
      <div className="press-copy">
        <p className="micro"><i aria-hidden="true" /> Telegram reaction engine</p>
        <h1>Make every<br />sticker <em>do</em><br /><em>something.</em></h1>
        <p className="lede">Give your group a secret handshake. Map a sticker or emoji to a reply, a loop, or a button in Telegram.</p>
        <div className="actions"><Link className="primary" href="/dashboard">Open Control Center</Link><a href="#editions">Explore packs</a></div>
      </div>
      <ReactionPress />
    </section>
    <section id="editions" className="editions"><div className="section-head"><h2>In the sticker drawer.</h2><Link href="/packs">All packs</Link></div>
      <div className="edition-grid">{featured.map(pack => <Link className="edition" href={`/packs/${pack.id}`} key={pack.id}>
        <div className="edition-art"><Image src={pack.previewUrl!} width={144} height={144} alt="" unoptimized /></div>
        <div><small>{pack.assetCount} {pack.assetCount === 1 ? 'sticker' : 'stickers'}</small><h3>{pack.name}</h3></div>
      </Link>)}</div>
    </section>
    <section className="studio"><div><p className="micro">The creator studio</p><h2>Make one yours.</h2><p>Start with an image, choose a mask, then give the sticker a response in your group.</p></div>
      <div className="studio-links"><Link href="/generator">Open generator</Link><Link href="/masks">Explore masks</Link><Link href="/gallery">Visit gallery</Link></div>
    </section>
    <p className="build-note">The public Control Center uses demo data until a production API is connected. <a href="https://github.com/FriskyDevelopments/stixmagic-web">Follow the build</a></p>
  </div>;
}
