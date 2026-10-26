import React, { useState } from 'react';
import { 
  Coins, TrendingUp, CheckCircle2, Clock, Landmark, 
  FileText, Plus, ShieldCheck, Download, ChevronRight, Award
} from 'lucide-react';

export default function AshaIncentivesTab({ lang = 'en', ashaWorker }) {
  const [filterStatus, setFilterStatus] = useState('ALL');

  const claimsLedger = [
    {
      id: 'CLM-01',
      motherName: 'Ananya Sharma',
      scheme: 'Janani Suraksha Yojana (JSY)',
      activity: 'Institutional Delivery Escort & Birth Plan Mapped',
      amount: 600,
      date: '2026-10-18',
      status: 'APPROVED',
      dbtRef: 'DBT-NHM-889123'
    },
    {
      id: 'CLM-02',
      motherName: 'Kavita Patel',
      scheme: 'PMSMA High-Risk Triage',
      activity: 'Severe Preeclampsia Escort to FRU / District Hospital',
      amount: 200,
      date: '2026-10-16',
      status: 'APPROVED',
      dbtRef: 'DBT-NHM-889045'
    },
    {
      id: 'CLM-03',
      motherName: 'Pooja Verma',
      scheme: 'Complete Antenatal Care',
      activity: 'Facilitation of 4 Full Quality ANC Visits & Td-2',
      amount: 300,
      date: '2026-10-14',
      status: 'CREDITED',
      dbtRef: 'DBT-NHM-887412'
    },
    {
      id: 'CLM-04',
      motherName: 'Meera Bai',
      scheme: 'Universal Immunization Programme',
      activity: 'Full Routine Infant Immunization Completed at 1 Year',
      amount: 250,
      date: '2026-10-11',
      status: 'CREDITED',
      dbtRef: 'DBT-NHM-886910'
    },
    {
      id: 'CLM-05',
      motherName: 'Sunita Devi (Self)',
      scheme: 'NHM Monthly Base Honorarium',
      activity: 'Ward Caseload Health Survey & MCP Card Registrations',
      amount: 2000,
      date: '2026-10-01',
      status: 'CREDITED',
      dbtRef: 'DBT-NHM-885001'
    },
    {
      id: 'CLM-06',
      motherName: 'Ananya Sharma',
      scheme: 'PMMVY Scheme Enrollment',
      activity: 'Form 1A First Installment Registration at Anganwadi',
      amount: 150,
      date: '2026-10-20',
      status: 'PENDING',
      dbtRef: 'Awaiting MO Verification'
    }
  ];

  const filteredClaims = claimsLedger.filter(c => {
    if (filterStatus === 'ALL') return true;
    return c.status === filterStatus;
  });

  const totalEarned = claimsLedger.reduce((sum, c) => sum + c.amount, 0);
  const creditedAmount = claimsLedger.filter(c => c.status === 'CREDITED').reduce((sum, c) => sum + c.amount, 0);
  const approvedAmount = claimsLedger.filter(c => c.status === 'APPROVED').reduce((sum, c) => sum + c.amount, 0);
  const pendingAmount = claimsLedger.filter(c => c.status === 'PENDING').reduce((sum, c) => sum + c.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Incentive Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <div style={{ background: '#f0fdf4', padding: '1.25rem', borderRadius: '16px', border: '1.5px solid #bbf7d0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: '700', textTransform: 'uppercase' }}>Total Earned</span>
            <Coins size={20} color="#16a34a" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#166534', marginTop: '0.35rem' }}>
            ₹{totalEarned.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#15803d', marginTop: '0.2rem' }}>
            Active Quarter (Oct - Dec 2026)
          </div>
        </div>

        <div style={{ background: '#eff6ff', padding: '1.25rem', borderRadius: '16px', border: '1.5px solid #bfdbfe' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#1d4ed8', fontWeight: '700', textTransform: 'uppercase' }}>Directly Credited (DBT)</span>
            <Landmark size={20} color="#2563eb" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#1e40af', marginTop: '0.35rem' }}>
            ₹{creditedAmount.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#1d4ed8', marginTop: '0.2rem' }}>
            Credited to SBI A/C ******4819
          </div>
        </div>

        <div style={{ background: '#faf5ff', padding: '1.25rem', borderRadius: '16px', border: '1.5px solid #e9d5ff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#7e22ce', fontWeight: '700', textTransform: 'uppercase' }}>Approved by Medical Officer</span>
            <CheckCircle2 size={20} color="#9333ea" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#6b21a8', marginTop: '0.35rem' }}>
            ₹{approvedAmount.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#7e22ce', marginTop: '0.2rem' }}>
            Disbursement in next Friday cycle
          </div>
        </div>

        <div style={{ background: '#fffbeb', padding: '1.25rem', borderRadius: '16px', border: '1.5px solid #fde68a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#b45309', fontWeight: '700', textTransform: 'uppercase' }}>Pending Verification</span>
            <Clock size={20} color="#d97706" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: '900', color: '#92400e', marginTop: '0.35rem' }}>
            ₹{pendingAmount.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.74rem', color: '#b45309', marginTop: '0.2rem' }}>
            1 claim under PHC review
          </div>
        </div>
      </div>

      {/* Scheme Rates Banner */}
      <div className="modern-section-card" style={{ padding: '1.5rem' }}>
        <div className="modern-card-header">
          <div className="modern-card-title">
            <Award size={20} color="#059669" />
            <span>National Health Mission (NHM) ASHA Incentive Tariffs</span>
          </div>
          <span className="subtle-badge emerald">MoHFW Official Guidelines</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.82rem' }}>
          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: '800', color: '#0f172a' }}>JSY Institutional Delivery</div>
            <div style={{ color: '#059669', fontWeight: '800', fontSize: '1rem', marginTop: '0.2rem' }}>₹600 / case</div>
            <div style={{ color: '#64748b', fontSize: '0.72rem' }}>Rural escort to accredited health center</div>
          </div>

          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: '800', color: '#0f172a' }}>PMSMA High-Risk Triage</div>
            <div style={{ color: '#059669', fontWeight: '800', fontSize: '1rem', marginTop: '0.2rem' }}>₹200 / referral</div>
            <div style={{ color: '#64748b', fontSize: '0.72rem' }}>Accompaniment of high-risk mother to FRU</div>
          </div>

          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: '800', color: '#0f172a' }}>Complete 4 ANC Visits</div>
            <div style={{ color: '#059669', fontWeight: '800', fontSize: '1rem', marginTop: '0.2rem' }}>₹300 / mother</div>
            <div style={{ color: '#64748b', fontSize: '0.72rem' }}>4 checkups, Td, Hb, and IFA compliance</div>
          </div>

          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: '800', color: '#0f172a' }}>Complete UIP Immunization</div>
            <div style={{ color: '#059669', fontWeight: '800', fontSize: '1rem', marginTop: '0.2rem' }}>₹250 / infant</div>
            <div style={{ color: '#64748b', fontSize: '0.72rem' }}>All birth, 6, 10, 14 wk & 9-month vaccines</div>
          </div>
        </div>
      </div>

      {/* Claims Ledger Table */}
      <div className="modern-section-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#0f172a' }}>
              Claims Ledger & Direct Benefit Transfer (DBT) Audit
            </h4>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>
              Bank Account: State Bank of India • A/C No: ******4819 • IFSC: SBIN0004921
            </div>
          </div>

          {/* Filter Chips */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {['ALL', 'CREDITED', 'APPROVED', 'PENDING'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{
                  background: filterStatus === st ? '#0f172a' : '#f1f5f9',
                  color: filterStatus === st ? 'white' : '#475569',
                  border: 'none',
                  padding: '0.35rem 0.8rem',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="table-container">
          <table className="custom-table" style={{ fontSize: '0.82rem' }}>
            <thead>
              <tr>
                <th>Claim ID</th>
                <th>Mother / Beneficiary</th>
                <th>Government Scheme</th>
                <th>Activity Description</th>
                <th>Amount</th>
                <th>Date Logged</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredClaims.map((claim) => (
                <tr key={claim.id}>
                  <td><strong>{claim.id}</strong></td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{claim.motherName}</strong>
                  </td>
                  <td>
                    <span className="subtle-badge blue" style={{ fontSize: '0.72rem' }}>
                      {claim.scheme}
                    </span>
                  </td>
                  <td style={{ color: '#475569', maxWidth: '240px' }}>{claim.activity}</td>
                  <td>
                    <strong style={{ color: '#15803d', fontSize: '0.92rem' }}>₹{claim.amount}</strong>
                  </td>
                  <td style={{ color: '#64748b' }}>{claim.date}</td>
                  <td>
                    <span style={{
                      background: claim.status === 'CREDITED' ? '#dcfce7' : (claim.status === 'APPROVED' ? '#f3e8ff' : '#fef3c7'),
                      color: claim.status === 'CREDITED' ? '#15803d' : (claim.status === 'APPROVED' ? '#7e22ce' : '#b45309'),
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      padding: '3px 8px',
                      borderRadius: '6px'
                    }}>
                      {claim.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
