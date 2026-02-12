const styles = {
  error: 'bg-red-50 border-red-200 text-red-800',
  success: 'bg-green-50 border-green-200 text-green-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

export default function Alert({ type = 'info', message, onDismiss }) {
  return (
    <div className={`border rounded p-4 flex justify-between items-center ${styles[type] || styles.info}`}>
      <span>{message}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="font-medium hover:opacity-80">
          ×
        </button>
      )}
    </div>
  );
}
