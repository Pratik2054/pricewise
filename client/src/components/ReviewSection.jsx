import { useState, useEffect, useCallback } from 'react';
import { getReviews, addReview, makeProductKey } from '../services/api';
import StarRating from './StarRating';

const AVATAR_COLORS = ['#4f46e5','#7c3aed','#0ea5e9','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6'];

function avatarColor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          className="text-3xl leading-none transition-transform hover:scale-110 focus:outline-none"
          aria-label={`${n} star`}
        >
          <span style={{ color: n <= (hovered || value) ? '#FBBF24' : '#D1D5DB' }}>★</span>
        </button>
      ))}
    </div>
  );
}

function RatingBar({ reviews, total, n }) {
  const count = reviews.filter((r) => r.rating === n).length;
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500 w-4 shrink-0">{n}★</span>
      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-slate-400 w-7 text-right shrink-0">{count}</span>
    </div>
  );
}

function ReviewCard({ review }) {
  const initials = (review.reviewer_name || 'A').slice(0, 2).toUpperCase();
  const color = avatarColor(review.reviewer_name || 'A');
  const date = new Date(review.created_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <div className="flex gap-3.5 py-4 border-b border-slate-50 last:border-0 group">
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm"
        style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <span className="font-semibold text-slate-800 text-sm">{review.reviewer_name}</span>
            <span className="ml-2 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
              Verified
            </span>
          </div>
          <span className="text-xs text-slate-400 shrink-0">{date}</span>
        </div>
        <StarRating rating={review.rating} reviews={null} />
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{review.comment}</p>
      </div>
    </div>
  );
}

export default function ReviewSection({ productName }) {
  const [open, setOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', rating: 0, comment: '' });
  const [formError, setFormError] = useState('');

  const productKey = makeProductKey(productName);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getReviews(productKey);
      setReviews(data.reviews || []);
      setTotal(data.total || 0);
      setAvgRating(parseFloat(data.avg_rating || 0));
      setFetched(true);
    } catch {
      setFetched(true);
    } finally {
      setLoading(false);
    }
  }, [productKey]);

  useEffect(() => {
    if (open && !fetched) fetchReviews();
  }, [open, fetched, fetchReviews]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!form.rating) { setFormError('Please select a rating.'); return; }
    if (!form.comment.trim()) { setFormError('Please write a comment.'); return; }

    setSubmitting(true);
    try {
      await addReview({
        product_name: productName,
        reviewer_name: form.name.trim() || 'Anonymous',
        rating: form.rating,
        comment: form.comment.trim(),
      });
      setSubmitted(true);
      setForm({ name: '', rating: 0, comment: '' });
      setFetched(false); // re-fetch to show new review
      fetchReviews();
    } catch {
      setFormError('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="border-t border-slate-100">
      {/* ── Toggle Header ── */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50/80 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-sm font-bold text-slate-800">Community Reviews</span>
          </div>
          {total > 0 ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-900">{avgRating}</span>
              <div className="flex">
                {[1,2,3,4,5].map((n) => (
                  <svg key={n} className={`w-3 h-3 ${n <= Math.round(avgRating) ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {total} review{total !== 1 ? 's' : ''}
              </span>
            </div>
          ) : (
            <span className="text-xs text-indigo-500 font-semibold bg-indigo-50 px-2.5 py-0.5 rounded-full">
              Be the first to review ✨
            </span>
          )}
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* ── Expanded Body ── */}
      {open && (
        <div className="px-5 pb-6 space-y-5">

          {/* Skeleton */}
          {loading && (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-3">
                  <div className="skeleton w-9 h-9 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="skeleton h-3 w-28 rounded" />
                    <div className="skeleton h-3 w-full rounded" />
                    <div className="skeleton h-3 w-3/4 rounded" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Aggregate + reviews */}
          {!loading && reviews.length > 0 && (
            <div>
              {/* Summary card */}
              <div className="flex gap-5 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100 mb-5">
                <div className="text-center shrink-0">
                  <p className="text-4xl font-black text-slate-900 leading-none">{avgRating}</p>
                  <div className="flex justify-center mt-1 mb-0.5">
                    {[1,2,3,4,5].map((n) => (
                      <svg key={n} className={`w-3.5 h-3.5 ${n <= Math.round(avgRating) ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">{total} ratings</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <RatingBar key={n} reviews={reviews} total={total} n={n} />
                  ))}
                </div>
              </div>

              {/* Review list */}
              <div className="divide-y divide-slate-50">
                {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
              </div>
            </div>
          )}

          {!loading && reviews.length === 0 && (
            <div className="text-center py-6">
              <p className="text-4xl mb-2">💬</p>
              <p className="text-sm font-semibold text-slate-600">No reviews yet</p>
              <p className="text-xs text-slate-400 mt-1">Share your experience and help others!</p>
            </div>
          )}

          {/* ── Review Form ── */}
          {!submitted ? (
            <form onSubmit={handleSubmit} className="bg-slate-50 rounded-2xl p-5 space-y-4 border border-slate-100">
              <div className="flex items-center gap-2 mb-1">
                <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <p className="text-sm font-bold text-slate-800">Write a Review</p>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="Anonymous"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
                  Rating
                </label>
                <StarPicker value={form.rating} onChange={(r) => setForm((f) => ({ ...f, rating: r }))} />
                {form.rating > 0 && (
                  <p className="text-xs text-slate-500 mt-1">
                    {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'][form.rating]}
                  </p>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                  Your Review
                </label>
                <textarea
                  placeholder="Share your experience — quality, price, delivery..."
                  value={form.comment}
                  onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all resize-none"
                  rows={3}
                  maxLength={2000}
                />
                <p className="text-[11px] text-slate-400 text-right mt-0.5">{form.comment.length}/2000</p>
              </div>

              {formError && (
                <p className="text-xs text-red-500 font-semibold flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-gradient w-full py-3 rounded-xl text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>Submit Review</>
                )}
              </button>
            </form>
          ) : (
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 text-center border border-emerald-100">
              <p className="text-3xl mb-2">🎉</p>
              <p className="text-emerald-700 font-bold">Thanks for your review!</p>
              <p className="text-emerald-600 text-xs mt-1">Your feedback helps others make better decisions.</p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-xs text-indigo-600 mt-3 hover:underline font-semibold"
              >
                Write another review →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
