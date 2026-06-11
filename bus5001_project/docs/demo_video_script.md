# Q1 Demonstration Video Script (under 2 minutes)

Hello, this demonstration introduces the ESG Sustainability Support Assistant. The prototype supports one focused use case: sustainability incident reporting by employees.

The assistant starts by explaining that it can capture water leaks, energy waste, waste contamination, supplier sustainability concerns and accessibility barriers. I will test a water leak report. I select the water leak option and the assistant classifies the message as Facilities - Water. It then asks for the location, so I enter Building C, Level 1 kitchen. Next it asks how long the issue has been occurring, and I enter all morning. Finally it requests contact permission for human follow-up.

On the right side, the structured ticket preview shows the captured parameters: issue type, location, duration, contact permission, ticket type and status. Because an active water leak wastes resources and may create safety risk, the endpoint is a high-priority ticket to Facilities Maintenance.

The same design can be implemented in Dialogflow CX using intents, pages, form parameters, conditional routes, fallback responses and escalation logic. In production, the structured ticket could be sent to ServiceNow, Jira, Power Automate or an Azure queue for workflow tracking and ESG reporting.
