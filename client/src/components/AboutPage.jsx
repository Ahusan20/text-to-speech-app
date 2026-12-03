import { AudioLines, Languages, ShieldCheck } from 'lucide-react';

const features = [
  {
    Icon: Languages,
    title: 'Made for many languages',
    description: 'Choose from supported languages and voices to make your text easier to listen to.',
  },
  {
    Icon: AudioLines,
    title: 'Flexible speech generation',
    description: 'Use browser speech or available server providers, then play and download your audio.',
  },
  {
    Icon: ShieldCheck,
    title: 'Privacy-conscious by design',
    description: 'Use browser speech on your device, with provider credentials kept on the server.',
  },
];

export default function AboutPage() {
  return (
    <section className="workspace info-page" aria-labelledby="about-title">
      <div className="page-heading-row">
        <div>
          <p className="eyebrow">ABOUT VOX STUDIO</p>
          <h1 id="about-title">A voice for your words.</h1>
          <p className="page-description">
            Vox Studio turns written text into speech in a simple, accessible workspace.
          </p>
        </div>
      </div>

      <article className="info-panel">
        <h2>Listen to what you read</h2>
        <p>
          Paste or write text, choose a language and voice, and generate speech for
          listening in your browser. Depending on the deployment, Vox Studio can use
          browser speech or a server-side text-to-speech provider.
        </p>
        <p>
          Import documents, adjust playback, and keep useful texts in your local
          history or favorites. Optional account features can sync your library.
        </p>
      </article>

      <div className="info-feature-grid">
        {features.map(({ Icon, title, description }) => (
          <article className="info-feature" key={title}>
            <span className="info-feature-icon"><Icon size={18} /></span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
