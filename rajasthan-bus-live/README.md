# RAJ BUS LIVE

Passenger-friendly Rajasthan Roadways information portal.

## Current capabilities
- Responsive route planner that hands passengers to the official RSRTC ticketing/search portal.
- Direct links to the official Rajasthan VLTS / Public Information System, RSRTC bus enquiry, stop enquiry, and bus summary.
- Official passenger support numbers and depot information links.
- Explicit data provenance and no fabricated live bus positions or ETAs.

## Live data integration status
The Rajasthan Transport Department's public-information service describes bus route search and tracking. RSRTC procurement documents also describe vehicle tracking, ETA/ETD, passenger apps and APIs. However, this public website implementation does not possess an authorized RSRTC GPS/API credential or a documented open endpoint. Therefore it links to the official tracker instead of scraping or fabricating private live data.

To activate first-party live tracking inside this portal, RSRTC must provide an authorized API/partner feed and usage terms. The backend should then normalize vehicle ID, service/waybill, route, latitude, longitude, speed, heading, ETA/ETD, received_at and source timestamp. Poll at the feed's permitted cadence (or use server-sent events/webhooks); do not poll every 20 ms.

## Official sources
- RSRTC ticketing and schedules: https://rsrtconline.rajasthan.gov.in/
- RSRTC bus enquiry: https://rsrtconline.rajasthan.gov.in/busenquiry.do?method=getBusServiceAvailability
- RSRTC stop enquiry: https://rsrtconline.rajasthan.gov.in/busenquiry.do?method=getBusStops
- Rajasthan VLTS / Public Information System: https://vlts.rajasthan.gov.in/
- RSRTC department profile: https://transport.rajasthan.gov.in/rsrtc/
- RSRTC passenger support: https://transport.rajasthan.gov.in/content/transportportal/en/RSRTC/directory/contactus.html

Independent public information portal. Not affiliated with RSRTC or the Government of Rajasthan.