import { useEffect } from 'preact/hooks';
import { initStore } from '../../lib/store';
import { ModeSwitch } from './ui';

export default function MenuModeSwitch() {
  useEffect(() => initStore(), []);
  return <ModeSwitch />;
}
