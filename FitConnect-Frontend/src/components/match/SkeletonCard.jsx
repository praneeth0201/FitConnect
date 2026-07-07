const SkeletonCard = ({ index = 0 }) => (
  <div
    className="card p-5 flex items-start gap-6 skeleton"
    style={{ animationDelay: `${index * 0.1}s` }}
  >
    {/* Avatar */}
    <div className="flex-shrink-0">
      <div className="w-16 h-16 rounded-full bg-black/5" />
    </div>

    {/* Middle content */}
    <div className="flex-1 min-w-0 space-y-4 pt-1">
      {/* Name + badges row */}
      <div className="flex items-center gap-3">
        <div className="h-6 w-32 rounded-full bg-black/5" />
        <div className="h-5 w-20 rounded-full bg-black/5" />
      </div>

      {/* Location */}
      <div className="h-3 w-28 rounded-full bg-black/5" />

      {/* Day chips row */}
      <div className="flex gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="w-8 h-8 rounded-full bg-black/5" />
        ))}
      </div>

      {/* Workout type chips */}
      <div className="flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-6 w-16 rounded-md bg-black/5" />
        ))}
      </div>
    </div>

    {/* Right: score ring + button */}
    <div className="flex-shrink-0 flex flex-col items-center gap-4 w-28">
      <div className="w-[98px] h-[98px] rounded-full bg-black/5" />
      <div className="w-full h-10 rounded-2xl bg-black/5" />
    </div>
  </div>
);

export default SkeletonCard;
