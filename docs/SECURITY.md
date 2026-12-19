# Security and privacy

Use HTTPS and a trusted API origin. The site sends sign-in details to that origin. Provider keys belong on the server. The frontend includes no staff passwords or AI credentials.

Track A issues a bearer token lasting up to 24 hours. The browser keeps it in session storage. Same-origin scripts can read this storage. Use a dedicated origin and serve trusted code only. Logout removes the tab identity, chat, text drafts and recent destinations. It cannot revoke other sessions. Theme and display preferences persist. Sign out and close the tab after a demonstration on a shared device.

Navigation filters help people find allowed tasks. The server must independently verify every role and record owner. Live authorisation remains unverified. Only test with authorised accounts and controlled data.

The HTML helper escapes plain values and preserves markup produced by its own tagged templates. AI text is displayed as text. CSV cells beginning with spreadsheet formula characters are escaped. The client checks file extensions and a 5 MB size limit. The server must enforce validation and authorisation. File downloads and API responses never enter the service worker cache.

Avoid real student details in screenshots, chat questions and public reports. Use test data when printing or exporting. Keep exported files outside the repository. If a write times out, reload the record to verify its state before trying again.
