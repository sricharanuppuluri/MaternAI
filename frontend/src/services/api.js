const API_BASE = "http://127.0.0.1:8000/api";

export async function loginMother(phone) {
  const res = await fetch(`${API_BASE}/mothers/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Mother login failed");
  }
  return res.json();
}

export async function loginAsha(phone) {
  const res = await fetch(`${API_BASE}/asha/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "ASHA login failed");
  }
  return res.json();
}

export async function fetchMothers(filters = {}) {
  const params = new URLSearchParams();
  if (filters.village) params.append("village", filters.village);
  if (filters.risk) params.append("risk", filters.risk);
  const res = await fetch(`${API_BASE}/mothers?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch mothers");
  return res.json();
}

export async function fetchMother(id) {
  const res = await fetch(`${API_BASE}/mothers/${id}`);
  if (!res.ok) throw new Error("Failed to fetch mother details");
  return res.json();
}

export async function registerMother(data) {
  const res = await fetch(`${API_BASE}/mothers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to register mother");
  return res.json();
}

export async function updateTablets(motherId, ifaInc = 0, calciumInc = 0) {
  const res = await fetch(
    `${API_BASE}/mothers/${motherId}/tablets?ifa_increment=${ifaInc}&calcium_increment=${calciumInc}`,
    { method: "POST" }
  );
  if (!res.ok) throw new Error("Failed to update tablets");
  return res.json();
}

export async function logKicks(motherId, data) {
  const res = await fetch(`${API_BASE}/mothers/${motherId}/kicks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to log kicks");
  return res.json();
}

export async function fetchKicks(motherId) {
  const res = await fetch(`${API_BASE}/mothers/${motherId}/kicks`);
  if (!res.ok) throw new Error("Failed to fetch kicks");
  return res.json();
}

export async function fetchAshaDashboard(ashaId = 1) {
  const res = await fetch(`${API_BASE}/asha/${ashaId}/dashboard`);
  if (!res.ok) throw new Error("Failed to fetch ASHA dashboard");
  return res.json();
}

export async function fetchAshas() {
  const res = await fetch(`${API_BASE}/asha`);
  if (!res.ok) throw new Error("Failed to fetch ASHA workers");
  return res.json();
}

export async function registerAsha(data) {
  const res = await fetch(`${API_BASE}/asha`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to register ASHA worker");
  return res.json();
}

export async function logANCVisit(data) {
  const res = await fetch(`${API_BASE}/visits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to record ANC visit");
  return res.json();
}

export async function predictHealthRisk(data) {
  const res = await fetch(`${API_BASE}/visits/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to predict health risk");
  return res.json();
}

export async function fetchMotherVisits(motherId) {
  const res = await fetch(`${API_BASE}/visits/mother/${motherId}`);
  if (!res.ok) throw new Error("Failed to fetch ANC visits");
  return res.json();
}

export async function triggerSOS(data) {
  const res = await fetch(`${API_BASE}/emergency/sos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to trigger SOS");
  return res.json();
}

export async function fetchEmergencyAlerts(ashaId = null) {
  const url = ashaId
    ? `${API_BASE}/emergency/alerts?asha_id=${ashaId}`
    : `${API_BASE}/emergency/alerts`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch emergency alerts");
  return res.json();
}

export async function acknowledgeAlert(alertId) {
  const res = await fetch(`${API_BASE}/emergency/alerts/${alertId}/acknowledge`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to acknowledge alert");
  return res.json();
}

export async function resolveAlert(alertId, notes = "") {
  const res = await fetch(`${API_BASE}/emergency/alerts/${alertId}/resolve?notes=${encodeURIComponent(notes)}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to resolve alert");
  return res.json();
}

export async function askSaheli(message, language = "en", gestationalWeek = 20) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      language,
      gestational_week: gestationalWeek,
    }),
  });
  if (!res.ok) throw new Error("Failed to communicate with AI Saheli");
  return res.json();
}

export async function logMotherDiet(motherId, dietData) {
  const res = await fetch(`${API_BASE}/mothers/${motherId}/diet`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dietData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to log daily meal intake");
  }
  return res.json();
}

export async function fetchMotherDietLogs(motherId) {
  const res = await fetch(`${API_BASE}/mothers/${motherId}/diet`);
  if (!res.ok) throw new Error("Failed to fetch diet logs");
  return res.json();
}

export async function fetchTodayMotherDiet(motherId) {
  const res = await fetch(`${API_BASE}/mothers/${motherId}/diet/today`);
  if (!res.ok) throw new Error("Failed to fetch today's diet log");
  return res.json();
}

// ============================================================================
// eSanjeevani Teleconsultation APIs
// ============================================================================

export async function fetchESanjeevaniDoctors(specialty = null) {
  const params = new URLSearchParams();
  if (specialty) params.append("specialty", specialty);
  const res = await fetch(`${API_BASE}/esanjeevani/doctors?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch on-duty gynecologists");
  return res.json();
}

export async function fetchMotherConsultations(motherId) {
  const res = await fetch(`${API_BASE}/esanjeevani/consultations/mother/${motherId}`);
  if (!res.ok) throw new Error("Failed to fetch eSanjeevani consultations");
  return res.json();
}

export async function fetchConsultationDetails(consultationId) {
  const res = await fetch(`${API_BASE}/esanjeevani/consultations/${consultationId}`);
  if (!res.ok) throw new Error("Failed to fetch consultation details");
  return res.json();
}

export async function createConsultation(consultationData) {
  const res = await fetch(`${API_BASE}/esanjeevani/consultations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(consultationData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to initiate eSanjeevani consultation");
  }
  return res.json();
}

export async function joinConsultation(consultationId) {
  const res = await fetch(`${API_BASE}/esanjeevani/consultations/${consultationId}/join`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to join teleconsultation session");
  return res.json();
}

export async function completeConsultation(consultationId, completionData = {}) {
  const res = await fetch(`${API_BASE}/esanjeevani/consultations/${consultationId}/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(completionData),
  });
  if (!res.ok) throw new Error("Failed to complete consultation");
  return res.json();
}

export async function cancelConsultation(consultationId) {
  const res = await fetch(`${API_BASE}/esanjeevani/consultations/${consultationId}/cancel`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to cancel consultation");
  return res.json();
}


