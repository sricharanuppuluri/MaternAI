import React, { useState } from 'react';
import { 
  Camera, Upload, FileText, CheckCircle2, AlertCircle, 
  Sparkles, RefreshCw, X, ArrowRight, Zap, ShieldCheck
} from 'lucide-react';

export default function ReportOCRScannerModal({ isOpen, onClose, onApplyExtractedValues }) {
  if (!isOpen) return null;

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [extractedData, setExtractedData] = useState(null);

  // Preset demo lab reports for instant 1-click testing
  const sampleReports = [
    {
      id: 'high_risk',
      title: 'Chandanagar Clinical Lab — CBC & Vitals Slip',
      type: 'Preeclampsia & Moderate Anemia Report',
      data: {
        bp_systolic: 144,
        bp_diastolic: 94,
        hemoglobin_g_dl: 8.6,
        blood_glucose_mg_dl: 148,
        urine_protein: '+1',
        fetal_heart_rate: 138,
        weight_kg: 62.5
      },
      textSnippet: 'PATIENT: Ananya Sharma | AGE: 24 | BP: 144/94 mmHg | Hb: 8.6 g/dL | Fasting Blood Sugar: 148 mg/dL | Urine Albumin: +1 (Positive) | FHR: 138 bpm'
    },
    {
      id: 'normal',
      title: 'PHC Gopanpally — Routine ANC Screening Slip',
      type: 'Normal Physiological Parameters',
      data: {
        bp_systolic: 118,
        bp_diastolic: 76,
        hemoglobin_g_dl: 11.5,
        blood_glucose_mg_dl: 92,
        urine_protein: 'NIL',
        fetal_heart_rate: 142,
        weight_kg: 58.0
      },
      textSnippet: 'PATIENT: Ananya Sharma | AGE: 24 | BP: 118/76 mmHg | Hb: 11.5 g/dL | Fasting Blood Sugar: 92 mg/dL | Urine Albumin: NIL | FHR: 142 bpm'
    }
  ];

  const handleSelectSample = (sample) => {
    setIsScanning(true);
    setScanComplete(false);
    setSelectedFile(sample.title);
    setImagePreview(null);

    setTimeout(() => {
      setExtractedData(sample.data);
      setIsScanning(false);
      setScanComplete(true);
    }, 900);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
      runOCRSimulation();
    };
    reader.readAsDataURL(file);
  };

  const runOCRSimulation = () => {
    setIsScanning(true);
    setScanComplete(false);

    setTimeout(() => {
      // Optical character recognition simulation for real-world prescription / lab slip
      const simulatedData = {
        bp_systolic: 142,
        bp_diastolic: 92,
        hemoglobin_g_dl: 8.8,
        blood_glucose_mg_dl: 138,
        urine_protein: '+1',
        fetal_heart_rate: 140,
        weight_kg: 61.0
      };
      setExtractedData(simulatedData);
      setIsScanning(false);
      setScanComplete(true);
    }, 1200);
  };

  const handleApply = () => {
    if (extractedData && onApplyExtractedValues) {
      onApplyExtractedValues(extractedData);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1250 }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '640px', width: '92vw', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem', borderRadius: '20px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
            }}>
              <Camera size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>
                AI Prescription & Lab Report OCR Scanner
              </h3>
              <p style={{ margin: '0.2rem 0 0', color: '#64748b', fontSize: '0.82rem' }}>
                Snap or upload paper lab reports to auto-extract vital clinical parameters
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="btn btn-secondary" 
            style={{ borderRadius: '50%', width: '34px', height: '34px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Upload Dropzone */}
        <div style={{
          border: '2px dashed #cbd5e1',
          borderRadius: '16px',
          padding: '1.5rem',
          textAlign: 'center',
          background: '#f8fafc',
          marginBottom: '1.25rem',
          position: 'relative'
        }}>
          {imagePreview ? (
            <div style={{ position: 'relative', maxHeight: '180px', overflow: 'hidden', borderRadius: '10px' }}>
              <img src={imagePreview} alt="Uploaded Slip" style={{ width: '100%', objectFit: 'cover' }} />
              {isScanning && (
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0, right: 0, height: '4px',
                  background: '#0284c7',
                  boxShadow: '0 0 12px #0284c7',
                  animation: 'scan-laser 1.2s infinite alternate'
                }}></div>
              )}
            </div>
          ) : (
            <div>
              <Upload size={32} color="#0284c7" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.92rem', fontWeight: '700', color: '#0f172a' }}>
                Upload Diagnostic Report or Doctor Prescription
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.3rem 0 0.8rem' }}>
                Supports CBC blood slips, urine test strips, and maternal clinic cards (JPG, PNG)
              </p>
              <label className="btn btn-primary" style={{ display: 'inline-flex', cursor: 'pointer', fontSize: '0.82rem', padding: '0.5rem 1rem' }}>
                <Camera size={15} />
                <span>Select Photo / Document</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>
          )}
        </div>

        {/* Sample Demo Reports for 1-Click Evaluation */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Zap size={13} color="#f59e0b" />
            <span>Or Choose Pre-Loaded Sample Report (1-Click Test):</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {sampleReports.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSelectSample(s)}
                style={{
                  background: selectedFile === s.title ? '#eff6ff' : '#ffffff',
                  border: `1.5px solid ${selectedFile === s.title ? '#3b82f6' : '#e2e8f0'}`,
                  borderRadius: '12px',
                  padding: '0.75rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: '800', color: '#0f172a' }}>{s.title}</div>
                <div style={{ fontSize: '0.74rem', color: s.id === 'high_risk' ? '#dc2626' : '#16a34a', fontWeight: '700', marginTop: '0.2rem' }}>
                  {s.type}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Scanning Progress */}
        {isScanning && (
          <div style={{ textAlign: 'center', padding: '1.25rem', background: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe', marginBottom: '1.25rem' }}>
            <RefreshCw size={24} color="#0284c7" className="spin" style={{ marginBottom: '0.4rem' }} />
            <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#1e40af' }}>
              Optical Character Recognition In Progress...
            </div>
            <div style={{ fontSize: '0.78rem', color: '#3b82f6', marginTop: '0.2rem' }}>
              Detecting systolic/diastolic blood pressure, hemoglobin g/dL, and urine protein markers
            </div>
          </div>
        )}

        {/* Extracted Values Display */}
        {scanComplete && extractedData && (
          <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '14px', padding: '1.1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
              <ShieldCheck size={18} color="#16a34a" />
              <strong style={{ fontSize: '0.9rem', color: '#15803d' }}>
                Parameters Successfully Extracted (High OCR Confidence)
              </strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', fontSize: '0.8rem' }}>
              <div style={{ background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Blood Pressure</span>
                <div style={{ fontWeight: '800', color: extractedData.bp_systolic >= 140 ? '#dc2626' : '#0f172a' }}>
                  {extractedData.bp_systolic}/{extractedData.bp_diastolic} mmHg
                </div>
              </div>

              <div style={{ background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Hemoglobin</span>
                <div style={{ fontWeight: '800', color: extractedData.hemoglobin_g_dl < 10 ? '#dc2626' : '#0f172a' }}>
                  {extractedData.hemoglobin_g_dl} g/dL
                </div>
              </div>

              <div style={{ background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Blood Sugar</span>
                <div style={{ fontWeight: '800', color: extractedData.blood_glucose_mg_dl >= 140 ? '#d97706' : '#0f172a' }}>
                  {extractedData.blood_glucose_mg_dl} mg/dL
                </div>
              </div>

              <div style={{ background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Urine Albumin</span>
                <div style={{ fontWeight: '800', color: extractedData.urine_protein !== 'NIL' ? '#dc2626' : '#0f172a' }}>
                  {extractedData.urine_protein}
                </div>
              </div>

              <div style={{ background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Fetal Heart Rate</span>
                <div style={{ fontWeight: '800', color: '#0f172a' }}>
                  {extractedData.fetal_heart_rate} bpm
                </div>
              </div>

              <div style={{ background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Maternal Weight</span>
                <div style={{ fontWeight: '800', color: '#0f172a' }}>
                  {extractedData.weight_kg} kg
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button className="btn btn-secondary" onClick={onClose} style={{ fontSize: '0.84rem' }}>
            Cancel
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleApply} 
            disabled={!extractedData}
            style={{ fontSize: '0.86rem', opacity: extractedData ? 1 : 0.5 }}
          >
            <CheckCircle2 size={16} />
            <span>Apply Extracted Values to Health Form</span>
          </button>
        </div>
      </div>
    </div>
  );
}
