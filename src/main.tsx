import '@fontsource-variable/sofia-sans';
import '@fontsource-variable/sofia-sans-condensed';
import './stilius.css';
import { render } from 'preact';
import { App } from './App';

render(<App />, document.getElementById('app')!);
