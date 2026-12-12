import { goBack } from '../router';
import { Tutorial } from './Tutorial';

export function HowTo() {
  return <Tutorial onDone={() => goBack('/mais')} />;
}
