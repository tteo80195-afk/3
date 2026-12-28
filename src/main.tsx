import '@fontsource-variable/sofia-sans';
import '@fontsource-variable/sofia-sans-condensed';
import './stilius.css';
import { render } from 'preact';
import { App } from './App';

render(<App />, document.getElementById('app')!);

// Kitą kartą programa atsidarys ir be interneto. Įrašoma tik kai puslapis jau matomas.
if (__SW__ && import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => undefined); });
