const chatBox = document.getElementById('chatBox');
const chatInput = document.getElementById('chatInput');
const ticketPreview = document.getElementById('ticketPreview');
const sendChat = document.getElementById('sendChat');

let chatState = {
  step: 'start',
  issue_type: '',
  location: '',
  duration: '',
  description: '',
  contact_permission: ''
};

const categoryKeywords = {
  'Facilities - Water': ['water', 'leak', 'tap', 'pipe', 'flood'],
  'Waste and Recycling': ['recycling', 'bin', 'waste', 'contaminated', 'landfill'],
  'Energy Efficiency': ['air conditioning', 'ac', 'lights', 'overnight', 'energy', 'heating'],
  'Sustainable Procurement': ['supplier', 'procurement', 'vendor', 'purchasing', 'sustainability policy'],
  'Accessibility and Inclusion': ['accessible', 'accessibility', 'entrance', 'blocked', 'wheelchair', 'lift'],
  'Governance and Conduct': ['policy', 'governance', 'conduct', 'compliance', 'audit']
};
const teamMap = {
  'Facilities - Water': 'Facilities Maintenance Team',
  'Waste and Recycling': 'Waste and Cleaning Team',
  'Energy Efficiency': 'Energy Management Team',
  'Sustainable Procurement': 'Procurement Governance Team',
  'Accessibility and Inclusion': 'Accessibility and Inclusion Office',
  'Governance and Conduct': 'ESG Governance Team',
  'General ESG': 'ESG Operations Desk'
};

function addMessage(sender, text) {
  const row = document.createElement('div');
  row.className = `msg ${sender}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  row.appendChild(bubble);
  chatBox.appendChild(row);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function detectIssue(text) {
  const t = text.toLowerCase();
  for (const [category, words] of Object.entries(categoryKeywords)) {
    if (words.some(w => t.includes(w))) return category;
  }
  return 'General ESG';
}

function ticketType() {
  const t = `${chatState.issue_type} ${chatState.duration} ${chatState.description}`.toLowerCase();
  if (t.includes('access') || t.includes('blocked') || t.includes('unsafe')) {
    return 'Priority escalation to ESG Operations and Accessibility Office';
  }
  if (t.includes('leak') || t.includes('water') || t.includes('all morning')) {
    return 'High priority ticket to Facilities Maintenance';
  }
  return 'Standard ESG operations ticket';
}

function updateTicket() {
  const ticket = {
    issue_type: chatState.issue_type,
    location: chatState.location,
    duration: chatState.duration,
    description: chatState.description,
    contact_permission: chatState.contact_permission,
    ticket_type: ticketType(),
    status: chatState.step === 'done' ? 'Logged for human review' : 'Draft in progress'
  };
  ticketPreview.textContent = JSON.stringify(ticket, null, 2);
}

function chatbotReply(text) {
  if (chatState.step === 'start') {
    chatState.issue_type = detectIssue(text);
    chatState.description = text;
    chatState.step = 'location';
    return `Thanks. I have classified this as: ${chatState.issue_type}.\nWhere is the issue located? Please include building, floor or area.`;
  }
  if (chatState.step === 'location') {
    chatState.location = text;
    chatState.step = 'duration';
    return 'How long has this issue been happening? Example: just now, all morning, two days, or unknown.';
  }
  if (chatState.step === 'duration') {
    chatState.duration = text;
    chatState.step = 'permission';
    return 'Do you give permission for the responsible ESG or facilities team to contact you for follow-up? Please answer yes or no.';
  }
  if (chatState.step === 'permission') {
    chatState.contact_permission = text.toLowerCase().startsWith('y') ? 'Yes' : 'No';
    chatState.step = 'done';
    updateTicket();
    return `Your ESG issue has been recorded.\nNext step: ${ticketType()}.\nA human reviewer will validate the details before action is closed.`;
  }
  return 'The ticket is already complete. Start a new report by refreshing the page.';
}

function sendChatMessage(message) {
  if (!message.trim()) return;
  addMessage('user', message.trim());
  const reply = chatbotReply(message.trim());
  addMessage('bot', reply);
  updateTicket();
  chatInput.value = '';
}

sendChat.addEventListener('click', () => sendChatMessage(chatInput.value));
chatInput.addEventListener('keydown', event => { if (event.key === 'Enter') sendChatMessage(chatInput.value); });
document.querySelectorAll('[data-msg]').forEach(button => button.addEventListener('click', () => sendChatMessage(button.dataset.msg)));
addMessage('bot', 'Hello. I am the ESG Sustainability Support Assistant. I can help report water leaks, energy waste, waste contamination, supplier policy concerns or accessibility barriers. What would you like to report?');
updateTicket();

function containsAny(text, words) { return words.some(w => text.includes(w)); }
function classifyCategory(message) {
  const text = message.toLowerCase();
  let best = 'General ESG';
  let bestScore = 0;
  for (const [category, words] of Object.entries(categoryKeywords)) {
    const score = words.filter(w => text.includes(w)).length;
    if (score > bestScore) { best = category; bestScore = score; }
  }
  return best;
}
function classifyUrgency(message, category) {
  const text = message.toLowerCase();
  const critical = ['unsafe', 'blocked', 'flood', 'injury', 'hazard'];
  const high = ['leak', 'running all morning', 'two days', 'overnight', 'not meet', 'breach'];
  const medium = ['contaminated', 'checking', 'supplier', 'policy', 'recycling'];
  if (containsAny(text, critical) && category === 'Accessibility and Inclusion') return 'CRITICAL';
  if (containsAny(text, critical) && (text.includes('unsafe') || text.includes('flood'))) return 'CRITICAL';
  if (containsAny(text, high)) return 'HIGH';
  if (containsAny(text, medium)) return 'MEDIUM';
  return 'LOW';
}
function sentiment(message) {
  const text = message.toLowerCase();
  const negative = ['blocked', 'running', 'leak', 'contaminated', 'unsafe', 'urgent', 'problem', 'issue', 'all morning', 'two days'];
  if (containsAny(text, negative)) return 'NEGATIVE';
  if (text.includes('thank') || text.includes('great') || text.includes('working')) return 'POSITIVE';
  return 'NEUTRAL';
}
function triage(message) {
  const category = classifyCategory(message);
  const urgency = classifyUrgency(message, category);
  const sensitive = ['supplier', 'conduct', 'governance', 'accessibility', 'accessible', 'personal', 'health'];
  const follow = ['MEDIUM', 'HIGH', 'CRITICAL'].includes(urgency) ? 'Y' : 'N';
  let reason = 'No immediate escalation required; record for trend monitoring.';
  if (category === 'Accessibility and Inclusion' || urgency === 'CRITICAL') reason = 'Potential safety, accessibility or compliance risk requires human review.';
  else if (urgency === 'HIGH') reason = 'Operational issue may cause waste, service disruption or policy breach.';
  else if (follow === 'Y') reason = 'Follow-up required to confirm corrective action and close the issue.';
  return {
    issue_category: category,
    urgency: urgency,
    sentiment: sentiment(message),
    followup_required: follow,
    recommended_team: teamMap[category] || 'ESG Operations Desk',
    escalation_reason: reason,
    data_sensitivity_risk: containsAny(message.toLowerCase(), sensitive) ? 'MEDIUM' : 'LOW',
    brief_summary: message.length > 95 ? message.substring(0, 92) + '...' : message
  };
}
function runTriage() {
  const message = document.getElementById('triageInput').value.trim();
  const output = triage(message);
  document.getElementById('triageOutput').textContent = JSON.stringify(output, null, 2);
  document.getElementById('baselineOutput').textContent = JSON.stringify({
    baseline_category: classifyCategory(message),
    baseline_urgency: classifyUrgency(message, classifyCategory(message)),
    baseline_limit: 'Keyword rules do not explain context, sentiment or sensitivity risk.'
  }, null, 2);
}
document.getElementById('runTriage').addEventListener('click', runTriage);
document.querySelectorAll('.sample').forEach(button => button.addEventListener('click', () => {
  document.getElementById('triageInput').value = button.dataset.text;
  runTriage();
}));
runTriage();
