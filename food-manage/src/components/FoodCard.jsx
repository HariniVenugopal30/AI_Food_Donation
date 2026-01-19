import React from 'react';

const PRIORITY_STYLES = {
  High: 'bg-red-100 text-red-700 border-red-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Low: 'bg-green-100 text-green-700 border-green-200'
};

const STATUS_STEPS = ['uploaded', 'accepted', 'picked_up', 'delivered'];

const formatStatus = (status) => status.replace('_', ' ');

const FoodCard = ({
  foodName,
  quantity,
  category,
  createdAt,
  priorityLevel = 'Low',
  status = 'uploaded',
  actions = [],
  message
}) => {
  const priorityClass = PRIORITY_STYLES[priorityLevel] || PRIORITY_STYLES.Low;
  const progressIndex = Math.max(0, STATUS_STEPS.indexOf(status));
  const progressPercent = ((progressIndex + 1) / STATUS_STEPS.length) * 100;
  const formattedDate = createdAt ? new Date(createdAt).toLocaleDateString() : null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{foodName}</h3>
          <p className="text-sm text-slate-500">{category}</p>
          {formattedDate && (
            <p className="text-xs text-slate-400">Posted {formattedDate}</p>
          )}
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${priorityClass}`}>
          <span className="h-2 w-2 rounded-full bg-current" />
          {priorityLevel} priority
        </span>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span className="font-medium text-slate-800">Quantity:</span>
        <span>{quantity}</span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-800">Status</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
            {formatStatus(status)}
          </span>
        </div>
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-slate-600 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] uppercase tracking-wide text-slate-400">
          {STATUS_STEPS.map((step) => (
            <span key={step} className={status === step ? 'text-slate-600 font-semibold' : ''}>
              {formatStatus(step)}
            </span>
          ))}
        </div>
      </div>

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              disabled={action.disabled}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-300 disabled:cursor-not-allowed disabled:opacity-50 ${
                action.disabled ? 'bg-slate-200 text-slate-500' : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}

      {message && <p className="text-xs text-slate-600 pt-1">{message}</p>}
    </div>
  );
};

export default FoodCard;
