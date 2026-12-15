# RAJ BUS LIVE

Internal-first passenger dashboard for Rajasthan Roadways.

## Current experience
- Route search renders an on-page status/results panel; it does not redirect to the RSRTC booking portal.
- Vehicle lookup renders an on-page status panel; no fabricated GPS positions or ETAs.
- Service categories, passenger contacts, data-access contacts and network overview.
- Data-access email action addressed to RSRTC DGM (IT) and Managing Director.
- External website navigation has been removed from the primary passenger workflow.

## Live data integration status
This independent portal does not yet have RSRTC-authorized timetable, fare, availability or GPS API credentials. Therefore exact departures, fares, seat inventory and live vehicle coordinates are marked unavailable rather than guessed.

RSRTC's official Head Office directory lists DGM (IT) at dgmit.rsrtc@rajasthan.gov.in and Managing Director at md.rsrtc@rajasthan.gov.in. The portal requests read-only access, documentation, sandbox credentials, permitted refresh interval, attribution requirements and data-use terms.

## Planned authorized data model
Service ID, route ID, origin, destination, intermediate stops, scheduled departure/arrival, service class, fare, seat availability, vehicle ID, latitude, longitude, speed, heading, source timestamp and received_at.

Refresh only at the source's permitted cadence. Never poll every 20 ms.

## Official contacts
- DGM (IT): dgmit.rsrtc@rajasthan.gov.in · 0141-2360254
- Managing Director: md.rsrtc@rajasthan.gov.in · 0141-2369109
- RSRTC Control Room: 0141-2373044 / 9549456745
- Passenger helpdesk: helpdesk.rsrtc@rajasthan.gov.in

Independent public information portal. Not affiliated with RSRTC or the Government of Rajasthan.
