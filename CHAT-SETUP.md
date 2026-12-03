# Refillwell chat support

The Chat button opens support on every page. A name, valid email address and phone number are required before a ticket starts. The catalog assistant uses local text retrieval and catalog facts. It does not send conversations to an external AI model.

Choose **Connect to an agent** to join the queue. The **/support-desk/** page shows waiting tickets and lets an authorized agent reply and close conversations. The customer and agent panels refresh automatically while open. Minimizing the widget keeps the conversation open. **End chat** closes the ticket and requests the transcript.

## Local testing

Use Node 24. From the extracted refillwell directory:

    npm ci
    npm run build
    npm run dev -- --local-agent

Open http://127.0.0.1:4173/ for the customer and http://127.0.0.1:4173/support-desk/ for the agent. Local agent mode is opt-in for direct loopback testing. Hosted support requires the authorized signed-in account.

## Transcript delivery

Configure these server-side runtime settings and redeploy. Local preview reads them from the terminal environment.

| Variable | Value |
| --- | --- |
| CHAT_AGENT_EMAIL | contact@refillswell.com |
| CHAT_CONTACT_EMAIL | contact@refillswell.com |
| CHAT_FROM_EMAIL | A verified Resend sender, currently configured as contact@refillswell.com on the demo |
| RESEND_API_KEY | Resend sending key, stored as a server secret |

After an agent or customer ends the chat, the system sends the transcript to the customer and a BCC to the contact inbox. The subject contains the ticket ID. A successful provider response means submitted, not confirmed inbox delivery. Without email configuration or after a failed attempt, the transcript stays pending. The agent can retry it from the support desk.
