import { Link } from 'react-router-dom';
import { Empty } from '../components/bits';
import Page from '../components/Page';

export default function NotFound() {
  return (
    <Page title="Page not found">
      <Empty art="crate" title="This crate is empty">
        <p>There is no page at this address.</p>
        <Link to="/home" className="btn-main mt-5">Go to the shop</Link>
      </Empty>
    </Page>
  );
}
