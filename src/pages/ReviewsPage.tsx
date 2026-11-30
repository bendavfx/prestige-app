import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import { generateGlobalReviews } from '../data/constants';
import { AtmosphericBackdrop, UserAvatar } from '../components/BrandAssets';

export default function ReviewsPage() {
  const reviews = useMemo(() => generateGlobalReviews(), []);

  return (
    <div className="relative min-h-screen bg-[#F3F6FC] dark:bg-[#070C18] text-slate-900 dark:text-slate-100 pb-16 transition-colors">
      <AtmosphericBackdrop />

      <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#0B1224]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-sm hover:text-blue-700 dark:hover:text-blue-300">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">Verified Client Perspectives</span>
        </div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
            Client Reviews
          </h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
            Feedback from private wealth, corporate treasury, and cross-border banking clients using Security Finance Bank of New York.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={`${rev.name}-${idx}`}
              className="bg-white/95 dark:bg-[#0D1528]/95 backdrop-blur-sm rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,23,42,0.18)] transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <UserAvatar name={rev.name} size={44} />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white text-sm">{rev.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                      {rev.flag} · {rev.country}
                    </p>
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className={`w-4 h-4 ${
                        starIdx < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700 fill-slate-200 dark:fill-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-4">{rev.text}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 text-right font-mono tabular-nums">{rev.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
