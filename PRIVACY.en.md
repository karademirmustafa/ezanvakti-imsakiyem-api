# İmsakiyem API Privacy Policy

**Effective December 27, 2026** · [Türkçe](https://ezanvakti.imsakiyem.com/privacy) · [API documentation](https://ezanvakti.imsakiyem.com/README.en.md)

This policy covers requests to **ezanvakti.imsakiyem.com**, operated by Mustafa Karademir. The API does not require an account, your name or your email address. Apps and websites using the API have their own privacy practices.

## Location

When an app sends latitude and longitude over HTTPS, we process them on the server to find the nearest prayer timetable. We cannot access your device's location independently. Apps can also request times by country, city and district selection without sending coordinates.

We do not write submitted coordinates, query strings or full request URLs to application access or error logs or the MongoDB log collection. For location queries, Redis stores a digest of the request as a key and results such as the matched district, distance and prayer times for up to **5 minutes**. Keys contain no plaintext coordinates. District coordinates in responses refer to district centres. Location responses carry `Cache-Control: no-store`.

## IP addresses and technical logs

The server sees the IP address during the connection. To prevent abuse, the application uses a temporary secret to derive an in-memory counter key from the IP address. The rate limit window is five minutes. We do not write the IP or counter key to application logs.

To monitor availability, diagnose errors and manage capacity, we may record the time, HTTP method, route template, requested location type (country, state or district, without location IDs), requested timetable period (daily, weekly, monthly, yearly or custom range), random server-generated request ID, status, duration, response size, cache result, error type and retry delay. We exclude request bodies, referrers, user agent strings and client-supplied tracking IDs from these logs.

## Retention

Application log file rotation and active MongoDB logs use a **14-day** retention period. MongoDB expires entries in the background based on request time. Cleanup may not occur at the exact expiration time.

Before December 27, 2026, technical logs could contain IP addresses and coordinates. The automatic deletion of active records does not apply to previous full database backups or offline archives. We cannot guarantee the same retention period for those copies.

## Hosting and disclosure

The API and active database are hosted by Hetzner in [Helsinki, Finland](https://docs.hetzner.com/cloud/general/locations/). Requests from other countries are transmitted to that region. We cannot guarantee that all historical backups are in the same country.

Hosting and network providers may process data needed for connectivity and service security. We do not sell API requests, use them for advertising profiles or send them to advertising networks. We serve timetables from our own database without forwarding location queries to Diyanet.

## Contact and deletion requests

Contact **Mustafa Karademir** at [karademirbayburt@gmail.com](mailto:karademirbayburt@gmail.com) for information, access, correction, deletion or objections. An approximate date and time with time zone and the response's `X-Request-ID`, if available, may help. Please do not send precise coordinates, passwords or identity documents. We may not be able to locate an individual request when it cannot be linked to a person.

For device data and location permissions, contact the app developer. We will update the effective date on this page when this policy changes.
