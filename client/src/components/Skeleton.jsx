export default function CardSkeleton() {
  return (
    <div className="card skel" aria-hidden="true">
      <div className="card-img skel-block" />
      <div className="card-body">
        <div className="skel-line w40" />
        <div className="skel-line w80" />
        <div className="skel-line w60" />
        <div className="skel-line btn-s" />
      </div>
    </div>
  );
}
