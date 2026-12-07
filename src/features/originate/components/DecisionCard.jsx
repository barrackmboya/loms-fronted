import { PDGauge } from './PDGauge'

export function DecisionCard({ decision, grade, pd_12m }) {
  const stampSrc =
    decision === 'APPROVE' ? '/assets/stamps/approved.svg' : '/assets/stamps/declined.svg'
  const decisionColor = decision === 'APPROVE' ? '#16a34a' : '#dc2626'

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e0e0e0',
        borderRadius: 8,
        padding: 20,
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', gap: 0 }}>
        {/* Column 1: Decision */}
        <div
          style={{
            flex: 1,
            paddingRight: 12,
            borderRight: '1px solid #eee',
            textAlign: 'center',
            paddingLeft: 12,
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#666',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              // borderBottom: '2px solid #333',,
              paddingBottom: 6,
              marginBottom: 12,
            }}
          >
           <p className="eyebrow band"> Decision</p>
          </div>
          {/* {(decision === 'APPROVE' || decision === 'DECLINE') && (
            <img
              src={stampSrc}
              alt={decision}
              style={{ width: 56, height: 56, objectFit: 'contain' }}
            />
          )} */}

          {/* ===================== */}

           <div
            style={{
              fontFamily: "'Special Elite', cursive",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#dc2626',
              border: '3px solid #dc2626',
              borderRadius: 2,
              padding: '6px 16px',
              transform: 'rotate(-2deg)',
              textShadow: '0 0 1px rgba(220,38,38,0.4)',
              boxShadow: 'inset 0 0 4px rgba(220,38,38,0.15)',
              display: 'inline-block',
            }}
          >
        {/* ============== */}
            {decision}
          </div>
        </div>

        {/* Column 2: Grade */}
        <div
          style={{
            flex: 1,
            paddingRight: 12,
            borderRight: '1px solid #eee',
            textAlign: 'center',
            paddingLeft: 12,
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#666',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              // borderBottom: '2px solid #333',,
              paddingBottom: 6,
              marginBottom: 12,
            }}
          >
            <p className="eyebrow band">Grade</p>
          </div>
          {/* <div
            style={{
              fontFamily: "'Special Elite', cursive",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#dc2626',
              border: '3px solid #dc2626',
              borderRadius: 2,
              padding: '6px 16px',
              transform: 'rotate(-2deg)',
              textShadow: '0 0 1px rgba(220,38,38,0.4)',
              boxShadow: 'inset 0 0 4px rgba(220,38,38,0.15)',
              display: 'inline-block',
            }}
          > */}
            <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: decisionColor,
              textTransform: 'uppercase',
              
              marginTop: 8,
            }}
          >
            {grade}
          </div>
          
        </div>
        

        {/* Column 3: 12 Month PD */}
        <div style={{ flex: 0.8, textAlign: 'center', paddingLeft: 12 }}>
          <PDGauge score={pd_12m == null ? null : pd_12m * 100} label="12-Month PD" />
        </div>
      </div>
    </div>
  )
}
