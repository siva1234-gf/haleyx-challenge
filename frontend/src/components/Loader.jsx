export default function Loader({ text = 'Loading…' }) {
  return (
    <div className="loader">
      <div className="spinner" />
      <p className="loader-txt">{text}</p>
    </div>
  );
}
