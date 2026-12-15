# RAJ BUS LIVE

Mobile-first passenger information portal for Rajasthan Roadways.

## Public data integration

The website now queries the read-only public transit API documented at https://api.reclaim.city/docs/:

- Route planner: `GET https://api.reclaim.city/transit/v1/plan?system=rjrtc&from=...&to=...&time=HH:MM`
- Vehicle lookup: `GET https://api.reclaim.city/transit/v1/buses?system=rjrtc&bus=...`

The provider documents the RSRTC network as `rjrtc`, sourced from RSRTC's public Intalia VTS tracker and RSRTC run/timetable information. It is an independent, unofficial reconstruction, not an official RSRTC API. The static feed lists 1,964 routes and 2,000 stops, but only 96 observed trips; it is therefore partial and should not be presented as a complete timetable. Its source licence is listed as "none stated". Review the provider's current terms before redistributing bulk copies.

The public transit API is read-only, keyless and CORS-enabled. Provider documentation states a 120 requests/minute/address limit and 15-second caching. This app refreshes an actively searched vehicle every 30 seconds, not every 20 milliseconds.

## Data integrity

- Route and vehicle results are fetched directly from the documented public API and displayed in-page.
- The original API response is expandable for transparency.
- GPS fix age/timestamps are shown when supplied; an old fix must not be described as live.
- Timetable data is weekday-based where specified by the provider; journey availability must be confirmed with the depot.
- No fares, seat inventory, ticket booking or unprovided ETA are fabricated.
- No RSRTC endorsement is claimed. Official RSRTC API access remains a separate future integration.

## Official RSRTC resources

- Official timetable / booking portal: https://rsrtconline.rajasthan.gov.in/
- Official tracking portal: https://rsrtctracking.rajasthan.gov.in/
- DGM (IT): dgmit.rsrtc@rajasthan.gov.in · 0141-2360254
- Managing Director: md.rsrtc@rajasthan.gov.in · 0141-2369109
- Control room: 0141-2373044 / 9549456745
- Passenger helpdesk: helpdesk.rsrtc@rajasthan.gov.in

Independent passenger information portal. Not affiliated with RSRTC or the Government of Rajasthan.
