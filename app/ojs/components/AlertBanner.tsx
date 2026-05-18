'use client';

import { AlertTriangle, Info, XCircle, CheckCircle } from 'lucide-react';

type AlertType = 'critical' | 'warning' | 'info' | 'success';

interface AlertBannerProps {
  type: AlertType;
  title: string;
  message?: string;
  action?: { label: string; onClick: () => void };
}

const config: Record<AlertType, {
  bg: string;
  border: string;
  titleColor: string;
  msgColor: string;
  Icon: React.ElementType;
  iconColor: string;
}> = {
  critical: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    titleColor: 'text-red-800',
    msgColor: 'text-red-700',
    Icon: XCircle,
    iconColor: 'text-red-600',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    titleColor: 'text-amber-800',
    msgColor: 'text-amber-700',
    Icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    titleColor: 'text-blue-800',
    msgColor: 'text-blue-700',
    Icon: Info,
    iconColor: 'text-blue-600',
  },
  success: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    titleColor: 'text-emerald-800',
    msgColor: 'text-emerald-700',
    Icon: CheckCircle,
    iconColor: 'text-emerald-600',
  },
};

export function AlertBanner({ type, title, message, action }: AlertBannerProps) {
  const { bg, border, titleColor, msgColor, Icon, iconColor } = config[type];

  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-lg border ${bg} ${border}`}>
      <Icon size={18} className={`${iconColor} mt-0.5 shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${titleColor}`}>{title}</p>
        {message && <p className={`text-sm mt-0.5 ${msgColor}`}>{message}</p>}
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className={`text-xs font-semibold shrink-0 ${titleColor} underline underline-offset-2`}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
