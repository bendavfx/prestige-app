import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import { generateGlobalReviews } from '../data/constants';

export default function ReviewsPage() {
  const reviews = useMemo(() => generateGlobalReviews(), []);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="bg-white border-b border-slate-200 px-4 py-4 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-blue-600 font-semibold text-sm hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <span className="text-xs font-mono text-slate-500">Verified Client Perspectives</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Client Reviews
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base">
            Feedback from private wealth, corporate treasury, and cross-border banking clients using Prestige Global Finance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={`${rev.name}-${idx}`}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-slate-800 rounded-full flex items-center justify-center text-white font-bold text-base shrink-0">
                    {rev.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{rev.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">
                      {rev.flag} · {rev.country}
                    </p>
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className={`w-4 h-4 ${
                        starIdx < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">{rev.text}</p>
              <p className="text-xs text-slate-400 text-right font-mono">{rev.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
