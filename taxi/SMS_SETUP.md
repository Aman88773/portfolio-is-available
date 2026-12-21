# Phone verification (draft)

Phone verification is off by default. When unconfigured, asking for a code
reports that SMS sign-in has not been set up; it does not claim to send SMS.

Before enabling for production:

1. Set up the project's [Supabase Phone Auth](https://supabase.com/docs/guides/auth/phone-login)
   and an SMS provider approved by the owner that can deliver to Kazakhstan
   (+7). Test with provider test numbers first. Review the provider's billing,
   registration requirements, SMS budgets, and Supabase rate limits/anti-abuse
   protections before any public rollout. Nothing here activates a provider.
2. Deploy site-specific configuration via the two values in sms-config.js: the
   hosted Supabase project URL and its public sb_publishable key. Never put
   provider credentials, a Supabase secret, or a service role key in this file
   or any other frontend asset. Increment the app service-worker cache
   version whenever this file changes. For Android, rebuild the web assets and
   package again.
3. Run npm ci and npm run check inside taxi. Mock tests do not send texts.
   Then test the connected setup on web and Android with an authorized +7 test
   number before rollout. Validate rejected/expired codes, throttling, and
   an offline device in addition to a successful sign-in.

The provider verifies possession of the phone number. The app then updates the
existing device-local profile. It does not use the provider session for app-wide
authorization or sync accounts across devices. Existing local profiles are not
migrated. A driver role is not a verified driver. This change does not transmit
identity or license photos to the registration webhook. Production driver
verification and protected storage for sensitive documents are separate work.
