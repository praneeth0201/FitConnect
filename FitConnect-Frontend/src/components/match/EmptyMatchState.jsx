import { Link } from "react-router-dom";

const EmptyMatchState = ({ hasMatches = false, hasFilters = false, onClearFilters }) => {
  // State B: filters hiding results
  if (hasMatches && hasFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-fade-in bg-fcsurface2">
        <h3 className="text-3xl font-black text-fctext mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
          No matches found
        </h3>
        <p className="text-fcmuted font-medium text-base mb-8 max-w-sm leading-relaxed">
          Try widening your search — great fitness buddies might be just one filter away.
        </p>
        <button
          onClick={onClearFilters}
          className="btn-secondary"
        >
          Clear Filters
        </button>
      </div>
    );
  }

  // State A: no matches at all
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-fade-in bg-fcsurface2">
      <h3 className="text-3xl font-black text-fctext mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
        No Buddies Found Yet
      </h3>
      <p className="text-fcmuted font-medium text-base mb-8 max-w-md leading-relaxed">
        Complete your profile so our AI can find your perfect workout partners. The more details you add, the better your matches.
      </p>
      <Link
        to="/profile"
        className="btn-primary"
      >
        Update Profile
      </Link>
    </div>
  );
};

export default EmptyMatchState;
