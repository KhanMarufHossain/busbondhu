# BusBondhu Product Guide

This guide explains the BusBondhu screens and how passengers, contributors, and administrators use them. It describes the product as it is currently presented in the frontend; it is not a promise that every Dhaka route or fare is available.

## What BusBondhu does

BusBondhu helps people explore bus journeys in Dhaka. It can show route options, bus changes, walking connections, a suggested final leg to the destination, distance information, and reported or estimated fares.

BusBondhu is **not** a live bus tracker. It does not show a vehicle's current location, arrival countdown, traffic conditions, or a guaranteed timetable.

## Getting around

- **Home / BusBondhu logo** opens the journey search.
- **About** explains the service and provides route-data downloads.
- **বাংলা / English** switches the passenger site's language. Many main labels are translated; some route names, instructions, and other content may remain in English.
- **Sign in** opens the sign-in screen. After signing in, the header shows the account name and **Sign out**.
- **Community** appears for signed-in contributors and administrators.
- **Admin** opens the separate administrator portal for an administrator account.
- **Install app** appears only when the browser offers installation.

The passenger site is designed for both desktop and mobile screens. If you have been given a hosted site address, use that same address for all the screens described below.

## Passenger features

### Find a journey

1. Open the home page.
2. In **From**, enter a starting stop or place. Choose one of the suggestions; typing a name without selecting a suggestion is not enough.
3. In **To**, search for and select a destination suggestion.
4. Use the swap control if you entered the places in the wrong order.
5. To choose a precise destination that is not listed as a bus stop, use **Choose exact destination on map**. Click the map to place a pin, then choose **Use this destination**.
6. Optionally select one of the example searches shown on the page.
7. Select **Find journeys**.

Place search supports English, Bangla, and common alternate spellings when those names are in the available place data. The map pin is for the destination; the starting place is selected from the suggestions.

### Compare journey results

The results page shows the chosen origin and destination, the number of matching options, and a card for each journey.

- Use **All**, **Direct**, or **With transfers** to filter the cards.
- Use **Rank journeys by** to prioritize a balanced option, fewer bus changes, or lower fare.
- Choose **Edit search** to change the origin or destination.
- Each card summarizes the route, bus transfers, bus distance when supplied, any suggested last-mile leg, fare information, and fare-confidence label.
- Choose **View journey** on a card to open its details.

If there are no results, try another nearby stop or a different ranking. A missing result does not necessarily mean that no real-world bus service exists; the available dataset has limited coverage.

### Read journey details

The journey details page may include:

- **Route map:** shows the supplied bus route geometry, walking transfers, and last-mile path when coordinates are available. Some journeys have no map path to draw.
- **Distance overview:** separates the overall journey distance, the distance covered by bus, and any remaining distance.
- **Journey steps:** explains where to board, where the bus goes, where to change buses, and how to continue to the destination.
- **Fare and confidence:** shows a fare or range when available and indicates whether it is reported, estimated, verified, or official.
- **Last-mile suggestion:** may suggest walking or another local mode for the remaining distance, with an estimated fare when available.
- **Bus details:** may include a reported women-reserved seating note or a bus-identification tip when the data includes one.

Treat route, fare, and last-mile information as guidance. Confirm it locally before traveling, especially when a fare is estimated or information has not been recently confirmed.

### Report a journey problem

1. Open a journey's details and choose **Report an issue**.
2. If asked, sign in first. The report form is available to signed-in users.
3. Choose the issue type, such as an incorrect bus route, fare, last-mile suggestion, map geometry, or another issue.
4. Add an optional description. For a fare issue, you can also enter the fare you paid.
5. Submit the report.

Reports are sent for review. They do **not** automatically change the published route or fare information, and they are not a request for emergency assistance.

### About and route downloads

Open **About** from the header to read about BusBondhu and download the available route data in JSON or CSV format. These downloads can help you inspect route information and associated stops. They are data exports, not a journey-planning screen or a guarantee of current service.

## Accounts and roles

### Create a passenger or contributor account

1. Choose **Sign in** in the header, then choose the link to create an account.
2. Enter a username, email, password, and password confirmation.
3. Choose **Passenger** or **Contributor** as the account type.
4. Submit the form and sign in.

Passwords must meet the minimum length shown on the form. Account registration does not offer an administrator role; administrators must be assigned through the administrator workflow.

Passengers can search without signing in. Signing in is needed to submit journey issue reports. Contributors can also access the Community page.

## Contributor features

Sign in with a contributor account and choose **Community** in the header.

### Look up and propose a bus fare

The **Look up a bus fare to propose** section lets you see fare information for one direct bus segment without looking up technical record numbers.

1. Choose **From stop** and **To stop**, then select **Find buses and fare records**.
2. Compare the direct bus options. Each result shows the bus name, the dataset's distance between those stops, the current fare, and its confidence label.
3. For an existing fare record, enter the proposed fare in BDT and explain how you verified it. Choose **Propose fare change**.
4. The proposal appears under **My proposals** and only changes the fare if an administrator approves it. If approved, it is labeled community-reported until verified.

The distance is based on the route's stored stop sequence, not a live GPS measurement. This lookup finds direct bus segments; it does not calculate one fare for a multi-bus trip. For a journey with transfers, open the full journey options and consider each bus segment separately.

If a result is marked **Estimated** and has no saved fare, there is no existing fare to update. You can report the fare you actually paid from the journey details page; that submits a report for review and does not itself change the fare. The current UI does not let contributors create a brand-new fare record.

### Propose a data change

The Community page provides forms for proposing changes to BusBondhu's route data and for suggesting an alternate name for a stop.

For **Submit a data proposal**:

1. Choose a **Data type**: stops, routes, or route stops.
2. Search for and select the stop, route, or route stop you want to update. For a route stop, first select its bus route, then search within that route's stops.
3. Fill in the labeled fields you want to change. Leave the other fields blank; the form shows different fields for each data type.
4. Add an optional reason and choose **Submit proposal**.

For **Submit a stop name or landmark alias**:

1. Search for and select the stop, then enter the **Alternate name**.
2. Choose whether the name is Banglish/phonetic, Bangla, or English.
3. Add an optional reason and choose **Submit alias**.

An approved alias becomes searchable. A submitted alias still needs administrator approval.

Search suggestions show the matching stop or route names; choose a suggestion rather than typing a name and leaving it unselected. Fare changes use **Look up a bus fare to propose**.

The form uses regular text, number, date, and choice fields—no JSON or record numbers are needed. Fill only the fields you want changed.

### About downloads

The JSON and CSV downloads on **About** are optional read-only reference copies, not templates to edit and upload. BusBondhu has no upload/import control for these files. Community forms search by stop and route names directly.

### Track and vote on proposals

- **Open proposals** shows proposals that are available for community review.
- **My proposals** shows proposals you submitted and their current status.
- Proposal cards may show the data type, selected record name, proposed values, reason, submitter, conflict notice, vote count, weighted score, and status.
- Use the vote controls only when enabled. The interface requires a reputation score of at least 10 to vote; you cannot vote on your own proposal or vote more than once.
- Use **How community moderation works** for the product's moderation explanation.

Submitting or voting on a proposal does not immediately publish a data change. Administrators review proposals before they are applied.

## Administrator features

Administrators use a separate portal so that review and account-management actions are distinct from passenger journey search.

1. Open the **Admin** link if it appears for your administrator account, or open the administrator portal at **/admin-portal.html** on the same BusBondhu site.
2. Sign in with an administrator account.
3. Use the portal navigation to open the overview, issue reports, proposal review, account roles, or audit history.

An ordinary passenger or contributor account cannot use the administrator tools. Do not share administrator credentials.

### Dashboard and review work

- **Overview** presents summary metrics for the administrator's work queues and data.
- **Issue reports** lists passenger-submitted reports. Review each report card and choose **Mark resolved** when appropriate.
- **Review proposals** lists contributor proposals. Review the submitted data and rationale, then approve or reject the proposal using the available actions. Approval may apply a data change.
- **Account roles** lets an administrator review accounts and change their role among the available passenger, contributor, and administrator roles.
- **Audit history** records administrative actions and the related before-and-after information. Where offered, rollback reverses a previously approved change; review the target carefully before using it.

Administrative decisions affect shared product data or access. Confirm the record, proposed values, and intended account before applying an action.

## Language, installation, and offline use

The passenger header language control switches between English and Bangla. Names supplied by contributors and some detailed route text may not be translated.

On supported browsers, **Install app** offers an installable BusBondhu experience. Installation availability depends on the browser and how the site is served.

The installed site can retain its application shell and some previously loaded public information. Offline use is limited: a new search, uncached journey, map tiles, or account action may still need an internet connection. Do not rely on BusBondhu as a complete offline journey planner.

## Live data versus presentation demo

- In the regular connected experience, the site loads place and journey information from the BusBondhu service. The home page indicates that it is connected.
- If the header or page says **Presentation demo**, the site is showing illustrative sample content. Demo journeys and fares are not verified real-world guidance, and demo account or contribution actions do not persist to the live service.

Always follow the status shown in the site and verify real travel information locally. BusBondhu's current pilot coverage is limited, route availability can change, and fares may be estimated, outdated, or not yet field-verified.

## Quick paths

| What you want to do | Where to go |
|---|---|
| Search for a bus journey | Home page |
| See route steps, map, and fare confidence | Choose **View journey** on a result |
| Report an incorrect journey detail | Journey details → **Report an issue** |
| Create an account | Sign in → create-account link |
| Suggest or review community data | Sign in as a contributor → **Community** |
| Review reports, proposals, roles, or audit history | Administrator portal |
| Read about the service or download route data | **About** |
