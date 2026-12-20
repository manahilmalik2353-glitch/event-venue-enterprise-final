import Topbar from './Topbar';

export default function ComingSoon({ title }) {
  return (
    <>
      <Topbar title={title} subtitle="This page will be built in the next part" />
      <div className="card coming">
        <h3>{title}</h3>
        <p>Coming soon ✨</p>
      </div>
    </>
  );
}