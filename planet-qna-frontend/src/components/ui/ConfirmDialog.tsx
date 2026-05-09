interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0" style={{ background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(8px)' }} onClick={onCancel} />
      <div
        className="relative w-full max-w-sm mx-4 p-6"
        style={{
          background: '#12121A',
          border: '1px solid rgba(0, 240, 255, 0.2)',
          borderRadius: '6px',
          boxShadow: '0 0 40px rgba(0, 240, 255, 0.1)',
        }}
      >
        <h3 className="font-semibold text-base mb-2" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>{title}</h3>
        <p className="text-sm mb-6" style={{ color: '#94A3B8' }}>{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm transition-all cursor-pointer"
            style={{
              background: '#161622',
              color: '#E2E8F0',
              border: '1px solid rgba(0, 240, 255, 0.15)',
              borderRadius: '4px',
            }}
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm transition-all cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #FF3366, #FF00E5)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '4px',
              boxShadow: '0 0 15px rgba(255, 51, 102, 0.3)',
            }}
          >
            确认
          </button>
        </div>
      </div>
    </div>
  )
}
