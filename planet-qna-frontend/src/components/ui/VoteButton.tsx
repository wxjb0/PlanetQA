interface VoteButtonProps {
  votes: number
  voted: boolean
  onVote: () => void
  loading?: boolean
}

export default function VoteButton({ votes, voted, onVote, loading }: VoteButtonProps) {
  return (
    <button
      onClick={onVote}
      disabled={loading}
      className="flex items-center gap-1 text-xs px-2 py-1 transition-all disabled:opacity-50 cursor-pointer"
      style={{
        background: voted ? 'rgba(0, 240, 255, 0.1)' : 'rgba(30, 41, 59, 0.5)',
        color: voted ? '#00F0FF' : '#94A3B8',
        border: voted ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid transparent',
        borderRadius: '4px',
        boxShadow: voted ? '0 0 10px rgba(0, 240, 255, 0.2)' : 'none',
      }}
    >
      <i className={`${voted ? 'fa-solid' : 'fa-regular'} fa-thumbs-up`} style={{ fontSize: '20px', transition: 'all 0.2s' }}></i>
      <span className="font-medium">{votes}</span>
    </button>
  )
}
