import { render } from 'preact';
import { IdbRepository } from './data/idb';
import { initStore, refreshToday } from './state/store';
import { App } from './ui/App';
import './ui/styles/tokens.css';
import './ui/styles/base.css';
import './ui/styles/components.css';

const root = document.getElementById('app');
if (!root) throw new Error('#app not found');

render(<App />, root);
void initStore(new IdbRepository());

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshToday();
});
