const fs = require('fs');
const path = require('path');

const LEADS_FILE = path.resolve(__dirname, '../data/leads.json');

// Ensure leads.json exists
if (!fs.existsSync(LEADS_FILE)) {
  fs.writeFileSync(LEADS_FILE, JSON.stringify([]));
}

function scoreLead(revenue, hoursWasted) {
  let score = 0;
  
  // Revenue Scoring
  if (revenue === '$50k+') score += 40;
  else if (revenue === '$15k-$50k') score += 30;
  else if (revenue === '$5k-$15k') score += 15;
  
  // Hours Wasted Scoring
  if (hoursWasted === '20+') score += 40;
  else if (hoursWasted === '10-20') score += 25;
  else if (hoursWasted === '5-10') score += 10;

  if (score >= 60) return 'High Priority';
  if (score >= 30) return 'Medium Priority';
  return 'Low Priority';
}

function storeLead(leadData) {
  const leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf-8'));
  const newLead = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    status: 'New',
    ...leadData
  };
  leads.push(newLead);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
  return newLead;
}

function listLeads() {
  return JSON.parse(fs.readFileSync(LEADS_FILE, 'utf-8'));
}

module.exports = { scoreLead, storeLead, listLeads };
