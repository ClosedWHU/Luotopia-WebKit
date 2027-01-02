import { getBuildInfo } from '../lib/build-info';
import { GuideView } from './guide-view';

export default function Page() {
  const build = getBuildInfo();
  return <GuideView build={build} />;
}
