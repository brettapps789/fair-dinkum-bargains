function generateLeakReport(clientName, auditNotes) {
  const date = new Date().toLocaleDateString('en-AU');
  return `
# Sovereign Aussie Agent: Leak Report 🇦🇺
**Client:** ${clientName}
**Date:** ${date}

---

## 1. Executive Summary
Based on our initial audit, your business is currently suffering from significant "Operational Leaks." These are manual tasks that are not only stealing your time but also capping your ability to scale.

## 2. Identified Leaks
${auditNotes.map(note => `- ${note}`).join('\n')}

## 3. The Sovereign Solution
To plug these leaks, we recommend deploying the following Agent Workflows in the next 30 days:
1. **The Lead Concierge Agent:** Automate initial vetting and booking.
2. **The Content Multiplier Agent:** Turn one idea into a cross-platform campaign.
3. **The Sovereign Ops Agent:** Handle invoicing and project tracking autonomously.

## 4. Next Steps
Reply to our last email with "EXECUTE" to begin Phase 2 of your Sovereign Overhaul.

---
*Built with Sovereignty for brettapps.com*
`;
}

module.exports = { generateLeakReport };
