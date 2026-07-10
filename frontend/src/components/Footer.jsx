export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-fog bg-paper py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 text-center">
        <span className="font-display text-sm font-semibold text-ink">
          Velocity<span className="text-signal">.AI</span>
        </span>
        <p className="font-body text-xs text-ink-400">
          Detection powered by YOLOv11 &middot; Tracking by ByteTrack &middot; Runs on your own footage.
        </p>
        <p className="font-body text-xs text-ink-600">
          &copy; {year} Ashvin Varghese. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
