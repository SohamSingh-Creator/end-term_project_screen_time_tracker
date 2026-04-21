// LoadingSpinner — used for Suspense fallback and data loading states

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-label={message}>
      <div className="spinner" />
      <p className="text-muted" style={{ fontSize: '0.875rem' }}>{message}</p>
    </div>
  );
}
