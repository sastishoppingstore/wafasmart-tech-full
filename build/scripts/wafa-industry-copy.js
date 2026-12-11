"use strict";

const section = (title, body, bullets = []) => ({ title, body, bullets });
const faq = (question, answer) => ({ question, answer });

module.exports = {
 travel: {
  title: "PKR 12,000 Starter Website for Travel Agencies",
  meta: "Show Umrah trips, tours and ticketing services on a travel agency website by WAFA Smart Tech. PKR 12,000 with hosting; domain not included.",
  intro: "Give travellers one link they can open to check what you arrange, what information they need to send, and how to reach the right desk. The WAFA Starter Website is an enquiry site with hosting included; it does not include a domain or a live booking engine.",
  sections: [
   section("Separate Umrah, tours and ticketing enquiries", [
    "When a customer asks for a package, the first question should not be which service they meant. Place the services you actually sell into clear categories, then give each category its own enquiry button in the agreed site layout. An Umrah customer can ask about dates and room sharing; a ticketing customer can send the departure and destination cities; a family planning a tour can mention travellers and preferred dates.",
    "If different counters handle individual trips and group quotations, make that clear next to the button. Customers can then share the right basic details without sending sensitive documents before your team has confirmed what is needed."
   ], ["Umrah: departure city, travel month, number of travellers and room preference.", "Tours: destination, dates, group size and any transport preference.", "Air tickets: route, travel dates and passenger count, not passport scans."]),
   section("Make every package clear before someone asks for a quote", [
    "Use a consistent layout for package information: who it suits, what is included, and what the traveller still needs to pay or confirm. Show whether transfers, meals or visa assistance are part of the particular example; do not assume every package includes them. Add a validity date to fixed rates, and label examples where hotel names, fares or departure dates may change.",
    "Rather than posting a poster as the only record, put the essential offer information in accessible page text. Travellers can scan it on a phone and your staff can verify the information before sharing a price."
   ]),
   section("Where the website ends and your agency begins", [
    "The site can help a traveller submit a request through an agreed contact route. That request is not an issued ticket, a confirmed hotel stay or a visa decision. Your team responds with current availability and a written quote. Live fare searches, supplier APIs, payment collection, voucher generation and customer portals require separate scoping."
   ], ["Prepare your approved logo and office details.", "Share your current service list and a package sample with inclusions and exclusions.", "Confirm the public WhatsApp number, branch and team responsible for replies."]),
  ],
  faq: [
   faq("Can I show sample Umrah packages without displaying a fixed price?", "Yes. Include sample itineraries in the agreed scope and clearly invite visitors to request current availability and a written quote."),
   faq("Can customers book international air tickets directly?", "The starter scope is a website with a contact route, not an airline inventory or checkout integration. Live fares and ticketing need a separate written scope."),
   faq("Is a domain included in PKR 12,000?", "No. The starter offer includes the website and hosting, not a domain. Ask for domain costs and hosting renewal terms in writing."),
  ],
 },
 hospital: {
  title: "PKR 12,000 Starter Website for Hospitals",
  meta: "Help visitors find hospital departments, OPD information and reception details. WAFA Smart Tech website and hosting for PKR 12,000; domain separate.",
  intro: "Design the public website around the first questions patients and attendants bring from their phones: which department to contact, when the desk is available and how to reach the facility. The starter offer is a public information website, not a clinical or patient-record system.",
  sections: [
   section("Let patients reach the right department", [
    "Use the names patients already hear on the phone. A visitor looking for a paediatric consultation should not have to read a long general About page to find the reception number. Start with the verified department list, then put the hours and enquiry route close to the service information. If a service is available only at selected branches or on selected days, say so where a visitor will see it.",
    "For an OPD schedule, ask a responsible staff member to approve the published timings and own future corrections. Static timing information is not a live availability schedule. Tell patients to confirm the details with reception before travelling."
   ], ["Keep the verified address, directions and reception number visible on phones.", "Name departments and doctors only with authorisation and accurate information.", "Separate routine enquiries from any emergency contact already approved by the facility."]),
   section("Build appointment enquiries without collecting records", [
    "An enquiry button should identify the department and where the message goes. It should not ask patients to upload reports, ID cards or medical histories to a public form. If the hospital wants a digital intake process, staff should define what is collected, who can access it and where records are kept before any system is quoted.",
    "Describe an appointment request as pending until reception confirms it. Avoid automatic confirmation wording unless there is actually an approved scheduling system supporting it."
   ]),
   section("Keep visitor information separate from hospital operations", [
    "The public site does not replace registration, billing, prescriptions, laboratory reporting or a patient portal. If the hospital later needs OPD tokens, doctor-wise rotas, roles or receipts, begin with a separate written requirements review. A live operational system has different data and reliability needs from a public brochure site."
   ], ["Send approved department names, OPD hours and branch details.", "Provide approved facility photographs where available; never use patient images without permission.", "Choose who checks addresses and schedules before the site goes live."]),
  ],
  faq: [
   faq("Will the website confirm appointments?", "No. Any agreed contact button sends a request to the public reception channel. Reception confirms any appointment separately."),
   faq("Does this include a hospital ERP or patient portal?", "No. Staff accounts, reports, OPD tokens, billing and medical records are separate requirements."),
   faq("Is the domain included?", "No. The PKR 12,000 starter offer includes a website and hosting only. Domain registration is separate."),
  ],
 },
 dental: {
  title: "PKR 12,000 Starter Website for Dental Clinics",
  meta: "Explain dental services, clinic hours and consultation enquiries with a WAFA Smart Tech website. PKR 12,000 includes hosting; domain is separate.",
  intro: "Most new patients want to know whether you offer the right consultation and when they can reach the clinic. Give them a clear service directory, approved clinician information and a contact route that does not promise a diagnosis or a booked visit.",
  sections: [
   section("Give service pages a clear purpose", [
    "List only treatments the clinic actually provides. Keep regular check-ups separate from treatment enquiries such as orthodontics, implants or cosmetic dentistry. For each offering, explain at a high level why someone might arrange a consultation and who at the clinic can answer questions. Avoid recommendations for an individual visitor until a clinician has assessed them.",
    "Clear labels help callers reach the right desk. Someone asking about braces may need an orthodontic consultation, while an existing patient may only need a review appointment. Use the contact text to distinguish those requests rather than making a visitor guess."
   ], ["Publish approved dentist names, titles and practice locations.", "Show clinic hours and confirm which branches provide each listed service.", "Use short enquiry prompts that avoid asking for dental reports or photos up front."]),
   section("Set expectations before promising a fixed treatment price", [
    "If the clinic publishes consultation fees, label them separately from treatment estimates. Explain which fees are verified and when the reception team last checked them. For a procedure where the estimate depends on assessment, ask the visitor to arrange a consultation rather than claiming one rate applies to every person.",
    "Use photos of the clinic, the practice team or an approved workspace when available. Patient photos and before-and-after illustrations require appropriate permission and should never imply a guaranteed result. If the clinic has not approved images, identifiable patient photos are not needed for an effective page."
   ]),
   section("Make the next step obvious on a phone", [
    "A visitor should be able to call or start an enquiry from the relevant service section. Keep address and opening hours close to these buttons so a new patient does not have to switch between pages. For an established patient, a short follow-up enquiry can reach the same team without duplicating records.",
    "A static site does not handle charts, x-rays, payments, reminders or treatment records. If the clinic wants session tracking or a dental management system later, define the workflow separately."
   ]),
  ],
  faq: [
   faq("Can visitors ask about braces or implants?", "Yes, where the service is approved and listed. The request goes to the clinic; suitability and treatment costs are determined after assessment."),
   faq("Can the site manage patient notes or x-rays?", "No. The starter product is a public website, not dental practice software."),
   faq("What is included for PKR 12,000?", "Website and hosting. The domain is not included; ask for an itemised quote if you need one."),
  ],
 },
 aesthetic: {
  title: "PKR 12,000 Starter Website for Aesthetic Clinics",
  meta: "Present approved skin and aesthetic services and guide visitors to consultations. WAFA Smart Tech website with hosting at PKR 12,000; domain separate.",
  intro: "A clinic website can explain what services are offered, which treatments require an assessment and how to request a consultation. Use clinic-approved copy and images, not miracle claims or examples presented as guaranteed outcomes.",
  sections: [
   section("Distinguish clinical assessments from promotional enquiries", [
    "Separate the initial consultation from the list of named services. A visitor may ask about laser hair reduction or skincare, but that does not mean the treatment is suitable for them. Give the visitor a route to speak to your team. Explain that the clinic confirms next steps after assessing their needs, rather than publishing a do-it-yourself recommendation.",
    "If the business also runs training or workshops, use a clearly separate enquiry route where this is part of the approved brief. A customer seeking a skin consultation should not accidentally join a training enquiry queue."
   ], ["Use provider-approved descriptions for every listed service.", "Show who performs or supervises treatment only with verified titles and authorisation.", "Publish approved opening hours, address and public contact details."]),
   section("Use honest image and offer policies", [
    "A branded service cover can show a reception desk, a clinic interface or a clean abstract composition without exposing sensitive patient information. For any real treatment examples, use only authorised media and approved captions. Do not use simulated results as if they happened, and avoid publishing identifiable images without permission.",
    "If your clinic runs a genuine limited offer, say what is included and when it ends. A discount on an initial visit is not the same as a discount on a full treatment programme. Label consultation fees, package promotions and any assessment requirement separately."
   ]),
   section("Guide people to reception without turning the website into a medical intake form", [
    "Use an appointment enquiry prompt that lets the visitor name a service and preferred time. The actual booking depends on staff confirmation. Do not request sensitive pictures, medical results or prescriptions through an open website form.",
    "If the clinic later wants protected records, automated deposits or service-specific scheduling rules, quote those features separately. Staff should be able to explain the handling of information before making any intake route public."
   ]),
  ],
  faq: [
   faq("Can I feature before-and-after images?", "Only if the clinic has the appropriate permissions and approves the content. Do not present outcomes as guarantees."),
   faq("Is a treatment booking engine included?", "No. An agreed enquiry route is distinct from confirmed bookings, deposits or treatment records."),
   faq("Does PKR 12,000 include a domain?", "No. This starter website includes hosting; the domain is separate."),
  ],
 },
 salon: {
  title: "PKR 12,000 Starter Website for Beauty Parlours",
  meta: "Create a beauty parlour website for bridal, hair and salon services with WAFA Smart Tech. PKR 12,000 for website and hosting; domain not included.",
  intro: "A beauty parlour website should answer what the salon offers, where clients visit and how to get a quote or appointment time. Give bridal enquiries their own path while keeping everyday services easy to browse from a phone.",
  sections: [
   section("Arrange the menu by the way customers shop", [
    "Put routine services such as cuts, styling or makeup into plain categories and list only services currently offered. Visitors getting ready for a wedding should see how to ask about bridal packages without reading through every everyday service. Keep basic service descriptions concise, and use a different label for a standard price and an estimate that depends on length, style or travel.",
    "If different branches or team members take different appointments, confirm how the website should route each request. Show the relevant branch information and describe whether home service is available before someone assumes it is part of the price."
   ], ["Bridal: event date, venue or branch, timing and number of people.", "Hair: service type, preferred branch and preferred time.", "Party makeup: number of appointments and preferred date."]),
   section("Show verified work without confusing it with a package", [
    "Select a small set of authorised images representative of the services you want to sell. Label the look or service, not a guaranteed outcome. Ask your photographer or team before reusing someone else's portfolio. If the salon has no approved photos yet, a branded service interface cover can explain the menu without implying it shows a real client.",
    "Use a written list of what's included in each package. For bridal work, be clear about whether travel, styling, extensions and trial sessions are included only when those facts are confirmed for that package. A website enquiry does not hold a date."
   ]),
   section("Let staff confirm availability and deposits", [
    "Design the usual enquiry so a customer can tell the team the service and date before asking for a slot. Replies, confirmation and any deposit are handled by your staff. An automatic calendar, staff rotas, deposit collection or inventory should be scoped separately when those workflows are ready.",
    "Before launch, confirm the public address, branch names, business hours and lead contact. Assign a person to remove expired offers and prices so customers do not have to discover changes at the reception desk."
   ]),
  ],
  faq: [
   faq("Could I take bridal enquiries through WhatsApp?", "An agreed WhatsApp link can open an enquiry for the customer to send. Your team must confirm availability and pricing."),
   faq("Does this include appointment payments or salon POS?", "No. Those require a separate written scope."),
   faq("Is a domain part of PKR 12,000?", "No. The starter includes the website and hosting only."),
  ],
 },
 property: {
  title: "PKR 12,000 Starter Website for Property Agencies",
  meta: "Show property listings and guide sellers, buyers and renters to the right enquiry. WAFA Smart Tech website and hosting at PKR 12,000; domain separate.",
  intro: "Make it easy for a buyer or renter to identify the right property and ask about a viewing. Give owners a separate route to discuss a listing without forcing all enquiries through one generic form.",
  sections: [
   section("Give each property enough context to qualify a lead", [
    "Put the listing type, city or neighbourhood, size, reference and an approved price or price enquiry on the card. If an example is not actually for sale or rent, label it as a sample. Avoid implying availability is live unless the agreed project includes a way for staff to keep it updated.",
    "A buyer should be able to mention a listing without retyping its full address, while a landlord needs a clear path to request a callback. Use reference codes and distinct enquiry text so the desk can quickly tell which conversation it should follow up."
   ], ["Buy or rent: listing reference, preferred viewing time and callback number.", "Sell or let: property type, area, general location and preferred contact time.", "Use authorised listing photos; do not reveal private access information."]),
   section("Keep prices, images and locations credible", [
    "Ask the agent to confirm the unit and area every time they provide a listing, especially where square feet, marla and kanal appear side by side. Match photos to the same property reference and note when marketing renders are illustrative. If a listing is sold or no longer available, remove it or mark it clearly.",
    "Do not claim a property or development is approved unless the agency supplies verified information and approves the wording. Where it is safer not to publish the exact home address, use an area description and let staff share viewing details directly."
   ]),
   section("Publish a catalogue without promising a portal", [
    "The starter website can explain the agency's focus and show an agreed set of example or current listings. It does not itself supply live inventory feeds, staff dashboards, automated viewings, document verification or payment. If those features are important, confirm exact workflows, responsibilities and the separate quote before promising them.",
    "Before launch, test the lead links on a phone with fictional details. The website should identify the right listing and send the visitor to the correct desk without claiming a viewing has already been arranged."
   ]),
  ],
  faq: [
   faq("Can the site display property listings?", "Yes, a selected catalogue can be agreed in writing. A self-service listing dashboard or live feed is separately scoped."),
   faq("Does a viewing enquiry reserve a time?", "No. The listing enquiry provides a contact route; the agency confirms any viewing separately."),
   faq("Is my property domain included?", "No. The PKR 12,000 entry package covers website and hosting, not domain registration."),
  ],
 },
 construction: {
  title: "PKR 12,000 Starter Website for Construction Companies",
  meta: "Show construction services and completed projects, and collect practical quote enquiries. WAFA Smart Tech website with hosting for PKR 12,000.",
  intro: "Help a potential customer work out if your company handles their project before they ask for a price. Use a focused service list, real approved project examples and a contact route for the first brief.",
  sections: [
   section("Define the scope you actually deliver", [
    "Distinguish construction, renovation, design and specialist services instead of implying each is part of every contract. If your company takes projects only in particular locations or above a certain size, say so plainly. A customer who wants an extension should be able to tell whether you do that work without reading a pitch written for a large tender.",
    "State where your role begins and ends. If you supply labour and materials, the enquiry form can ask about the customer’s desired scope. If architecture, approvals or related engineering are handled by someone else, do not imply your firm is providing them."
   ], ["Describe the city, project type and rough size for an initial enquiry.", "Ask about stage: concept, available drawings, renovation or construction.", "Make it clear when an in-person site assessment or drawings may be needed for a quote."]),
   section("Turn project photos into evidence", [
    "Instead of an unlabeled gallery, explain what each approved photograph shows. Name the project type, approximate location where it can be published and your role. Separate construction photos, completed handovers and architectural renders. Renders can help explain a proposed design, but should not be presented as completed work.",
    "Do not post client names, exact private addresses, permits or plan documents unless those details are approved for public use. Publish certifications or licenses only with current evidence and wording agreed by the company."
   ]),
   section("Use the website to collect a clearer first brief", [
    "An enquiry can ask for the project category, city, rough floor area and expected start month. These details help the company decide who should respond. The website should not issue an automatic estimate or imply a signed contract or guaranteed completion date.",
    "Site reports, estimating tools, tender workflows, client logins and progress dashboards each need a separately agreed scope. A public website is the starting point for presenting capabilities and receiving leads; it is not a replacement for a written construction proposal."
   ]),
  ],
  faq: [
   faq("Can the site show commercial and residential projects?", "Yes, if included in the agreed site scope and the company has permission to share the photos and descriptions."),
   faq("Will it calculate a firm quote from square footage?", "No. A written quote depends on your team’s assessment, materials, location and project scope."),
   faq("Does PKR 12,000 cover a domain or construction management software?", "No. It covers the starter website and hosting; a domain and management software are separate."),
  ],
 }
};
