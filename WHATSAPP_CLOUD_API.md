# WhatsApp Cloud API: private test setup

This optional Node.js 22+ server connects `buildWhatsAppReply` to Meta's WhatsApp Cloud API. Neither the Telegram service nor the web server changes. No account or deployment is configured by this change.

## Before starting

1. In Meta for Developers, open the intended Business app and add WhatsApp if not present. Begin with Meta's test number and add only recipients who have agreed to participate. Copy its **Phone number ID**, not the displayed phone number.
2. Choose a Graph API version supported by your Meta app. Use a HTTPS host that runs this Node process continuously. Configure all variables in its private settings; do not put tokens in this repository or share them in messages.

| Variable | Value |
| --- | --- |
| `WHATSAPP_TEST_MODE` | `true` explicitly enables this standalone test listener. |
| `WHATSAPP_APP_SECRET` | Meta app secret. |
| `WHATSAPP_VERIFY_TOKEN` | Separate random value, at least 24 characters. Enter the same value in the Meta webhook UI. |
| `WHATSAPP_ACCESS_TOKEN` | Meta token with `whatsapp_business_messaging` access to the test number. |
| `WHATSAPP_PHONE_NUMBER_ID` | ID for the intended WhatsApp sender. |
| `WHATSAPP_GRAPH_API_VERSION` | Graph API version from the Meta dashboard, in `vNN.0` form. |
| `WHATSAPP_TEST_SENDERS` | One to five approved test numbers, comma-separated, including country code, digits only. |
| `PORT` | Host-provided port, or 3090 by default. |

3. Start with `node whatsapp_cloud_server.js`. Configure the Meta callback as `https://YOUR_TEST_HOST/webhooks/whatsapp` and subscribe to the WhatsApp Business Account `messages` field (ensure the app is subscribed to the intended account). Do not enable any automatic public reply flow.
4. After setup and explicit authorization to test, an approved tester can send a normal WhatsApp text to the test number. Confirm that exactly one reply arrives and review the host logs for non-sensitive failure messages. `node --test scripts/whatsapp-cloud.test.js` runs five local tests without real credentials, deployment, or actual messages.

The endpoint validates Meta's signature over the raw body, filters to the configured number and allowed senders and does not process attachments or delivery statuses. No outbound messages are initiated; only recent incoming texts can trigger a reply. Automatic replies remain test-only. Dedupe is bounded and in-memory, and is lost on restart; use durable idempotency, a queue, operational monitoring and a separately approved rollout before live use. Possible upstream acceptance on a timeout is ambiguous and no automatic retry is attempted. Review the existing reply text before enabling public contact.

Official references: [Meta WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/), [Meta webhook setup and signature verification](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/).
