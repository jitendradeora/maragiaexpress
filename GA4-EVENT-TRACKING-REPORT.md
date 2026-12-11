# GA4 event tracking report

Maragià Express pushes custom events into the existing `dataLayer` for container `GTM-TGZRR83X`. This implementation does not create GTM tags, triggers, or a GA4 property. The client should map each event name below to a GTM Custom Event trigger and a GA4 Event tag.

Visible labels such as destination names, tour titles, and button text come from WordPress. The table lists the interaction that is tracked. `button_name`, `destination_name`, `tour_name`, `experience_name`, `article_name`, and `filter_name` carry the label rendered at click time.

`page_path` is the public route, without the local `/maragiaexpress` prefix. Personal data is never sent: no names, email addresses, phone numbers, or message text. `mailto:`, `tel:`, and WhatsApp URLs are omitted from `link_url`.

## Event names for GTM

Create one Custom Event trigger per name:

| Event name | GA4 type | When it fires |
|---|---|---|
| `page_view` | Recommended | Client-side route change only |
| `button_click` | Custom | CTA, social, FAQ, gallery, and utility buttons |
| `navigation_click` | Custom | Logo, menu, breadcrumbs, footer, and other internal links |
| `destination_click` | Custom | A link to one destination |
| `tour_click` | Custom | A link to one tour |
| `experience_click` | Custom | A link to one experience |
| `article_click` | Custom | A link to one journal article |
| `filter_click` | Custom | Listing filter or archive filter link |
| `pagination_click` | Custom | Previous or next page control |
| `form_start` | Custom | First interaction with a form |
| `generate_lead` | Recommended | One successful form submission |
| `phone_click` | Custom | A `tel:` link |
| `email_click` | Custom | A `mailto:` link |
| `whatsapp_click` | Custom | A WhatsApp link, when one is present |

Suggested data layer variables, read from the event:

`button_name`, `button_id`, `button_location`, `page_path`, `page_title`, `page_location`, `destination_name`, `tour_name`, `experience_name`, `article_name`, `filter_name`, `form_name`, `form_location`, `link_url`.

`button_id` is included only when the element has an id. `tour_name` is included on the tour enquiry conversion.

Before each event, the site pushes the parameter keys set to `null` and without an event name. That clears stale values in GTM. The trigger must be the Custom Event name, not every data layer message.

### Page views

The existing GTM container already records the first page load (`gtm.js`). This site does not push another `page_view` on that load. Each later App Router navigation pushes one `page_view` with `page_path`, `page_title`, and `page_location`.

Keep the GA4 Configuration tag’s landing page view. Add a Custom Event trigger for `page_view` for the virtual page views. Do not also send a page view on GTM History Change, or client navigations will be counted twice.

## Implemented events

| Event Name | Event Type | Page URL / Route | Section | Element Name | Event Parameters | Trigger Condition |
|---|---|---|---|---|---|---|
| page_view | Recommended | Every route after the landing page | Document | Route change | page_path, page_title, page_location | One event after each client-side route change |
| navigation_click | Custom | All pages | Header | Logo | button_name, button_location, page_path, link_url | Click the header logo |
| navigation_click | Custom | All pages | Mobile menu | Apri il menu / Chiudi il menu | button_name, button_location, page_path | Click the menu button |
| navigation_click | Custom | All pages | Header / Mobile menu | Main menu link, current labels include Destinazioni, Tour, Esperienze, Su misura, Chi siamo, Diario, Contatti | button_name, button_location, page_path, link_url | Click a top-level menu link |
| navigation_click | Custom | All pages | Dropdown menu | Child menu link | button_name, button_location, page_path, link_url | Click a desktop dropdown link. The current primary menu has no child items, so none are rendered |
| navigation_click | Custom | All pages | Mobile menu | Submenu toggle | button_name, button_location, page_path | Click a mobile submenu toggle. None are rendered while the menu has no children |
| button_click | Custom | All pages | Header / Mobile menu | Header CTA, current label Organizza il tuo viaggio | button_name, button_location, page_path, link_url | Click the header call to action |
| button_click | Custom | `/` | Homepage hero | Primary hero button, current label Esplora le destinazioni | button_name, button_location, page_path, link_url | Click |
| button_click | Custom | `/` | Homepage hero | Secondary hero link, current label Progetta il tuo viaggio | button_name, button_location, page_path, link_url | Click |
| button_click | Custom | `/` | Homepage hero | Hero scroll link | button_name, button_location, page_path, link_url | Click the in-page scroll link when the CMS provides one |
| button_click | Custom | `/` | Homepage introduction | Introduction link, current label Scopri Maragià Express | button_name, button_location, page_path, link_url | Click |
| button_click | Custom | `/` | Homepage destinations | Section link, current label Esplora tutte le destinazioni | button_name, button_location, page_path, link_url | Click |
| destination_click | Custom | `/` | Homepage destinations | Destination card, current cards Rajasthan, Ladakh, India selvaggia | destination_name, button_location, page_path, link_url | Click a featured destination card |
| button_click | Custom | `/` | Homepage tours | Section link, current label Vedi tutti i tour | button_name, button_location, page_path, link_url | Click |
| tour_click | Custom | `/` | Homepage tours | Tour card, label Scopri il tour inside the card | tour_name, button_location, page_path, link_url | Click a featured tour card |
| experience_click | Custom | `/` | Homepage experiences | Experience row, current items Viaggi su misura, Cultura e patrimonio, Avventura e bicicletta, Festival e celebrazioni | experience_name, button_location, page_path, link_url | Click an experience row |
| button_click | Custom | `/` | Homepage feature | Feature button, current label Esplora il Rajasthan | button_name, button_location, page_path, link_url | Click |
| button_click | Custom | `/` | Homepage tailor made | Process button, current label Organizza un viaggio su misura | button_name, button_location, page_path, link_url | Click |
| button_click | Custom | `/` | Homepage journal | Section link, current label Esplora il diario di viaggio | button_name, button_location, page_path, link_url | Click |
| article_click | Custom | `/` | Homepage journal | Article card | article_name, button_location, page_path, link_url | Click a journal card |
| button_click | Custom | `/` | Homepage FAQ | FAQ index link, current label Leggi tutte le domande frequenti | button_name, button_location, page_path, link_url | Click |
| email_click | Custom | `/` | Homepage FAQ | scrivi al nostro team | button_name, button_location, page_path | Click the email link. The address is not sent |
| button_click | Custom | `/` | Homepage FAQ | FAQ question | button_name, button_location, page_path | Open or close a question |
| form_start | Custom | `/` | Homepage newsletter | Newsletter form | form_name, form_location, page_path | First focus or submit attempt. form_name is Newsletter |
| generate_lead | Recommended | `/` | Homepage newsletter | Iscriviti | form_name, form_location, page_path | API returns a saved newsletter subscription. One event per successful submit |
| navigation_click | Custom | `/` | Footer | Logo | button_name, button_location, page_path, link_url | Click the footer logo |
| button_click | Custom | `/` and inner pages | Social links | Instagram, Facebook, YouTube, Trustpilot, Google | button_name, button_location, page_path, link_url | Click a social profile |
| navigation_click | Custom | `/` and inner pages | Footer | Footer menu link. Current labels include Destinazioni, Tour, Esperienze, Viaggi su misura, Diario di viaggio, Chi è Maragià Express, Contatti, Termini e condizioni, Condizioni di pagamento, Cancellazione e rimborso, Domande frequenti, Informazioni utili | button_name, button_location, page_path, link_url | Click a footer link |
| phone_click | Custom | `/` and inner pages | Footer | Phone | button_name, button_location, page_path | Click the phone link. The number is not sent |
| email_click | Custom | `/` and inner pages | Footer | Email | button_name, button_location, page_path | Click the email link. The address is not sent |
| button_click | Custom | Inner pages | Back to top | Torna su | button_name, button_location, page_path | Click |
| navigation_click | Custom | Inner pages | Breadcrumbs | Home and parent crumb | button_name, button_location, page_path, link_url | Click a breadcrumb link. The current page crumb is text and is not tracked |
| filter_click | Custom | `/destinazioni`, `/area/[area]` | Destination filters | Tutte and each area. Current areas: India, Oltre l’India | filter_name, button_location, page_path, link_url | Click an area filter |
| destination_click | Custom | `/destinazioni`, `/area/[area]` | Destination listing | Destination card, label Scopri inside the card | destination_name, button_location, page_path, link_url | Click a destination card |
| pagination_click | Custom | `/destinazioni`, `/area/[area]` | Pagination | Precedente / Successiva | button_name, button_location, page_path, link_url | Click when more than one page exists. The current destination catalog is a single page, so the control is not rendered |
| tour_click | Custom | `/destinazioni/[slug]` | Related links | Related tour | tour_name, button_location, page_path, link_url | Click a related tour when the destination has one |
| experience_click | Custom | `/destinazioni/[slug]` | Related links | Related experience | experience_name, button_location, page_path, link_url | Click a related experience when the destination has one |
| button_click | Custom | `/destinazioni/[slug]`, `/esperienze/[slug]`, `/diario/[slug]`, `/about` | Call to action | Organizza il tuo viaggio, or the CMS call-to-action label | button_name, button_location, page_path, link_url | Click the closing call to action |
| experience_click | Custom | `/esperienze` | Experience listing | Experience card | experience_name, button_location, page_path, link_url | Click a card |
| pagination_click | Custom | `/esperienze` | Pagination | Precedente / Successiva | button_name, button_location, page_path, link_url | Click when more than one page exists |
| destination_click | Custom | `/esperienze/[slug]` | Related links | Related destination | destination_name, button_location, page_path, link_url | Click a related destination |
| tour_click | Custom | `/tour`, `/categoria-tour/[category]` | Tour listing | Tour card, label Scopri il tour | tour_name, button_location, page_path, link_url | Click a tour card. Verified with Il tour del Maragià |
| pagination_click | Custom | `/tour`, `/categoria-tour/[category]` | Pagination | Precedente / Successiva | button_name, button_location, page_path, link_url | Click when more than one page exists. The current tour catalog fits on one page |
| filter_click | Custom | Content outside the header and footer | Tour category archive | Category link to `/categoria-tour/[category]` | filter_name, button_location, page_path, link_url | Click. The tour listing has no on-page filter chips. Category headings are text. Menu links to a category archive are `navigation_click` |
| navigation_click | Custom | `/tour/[slug]` | Breadcrumbs | Home, Tour | button_name, button_location, page_path, link_url | Click |
| button_click | Custom | `/tour/[slug]` | Tour summary | Richiedi info | button_name, button_location, page_path, link_url | Click the in-page enquiry link |
| button_click | Custom | `/tour/[slug]` | Tour gallery | Immagine precedente, Immagine successiva, Mostra immagine | button_name, button_location, page_path | Click a gallery control |
| navigation_click | Custom | `/tour/[slug]` | Tour policies | Termini e condizioni, Condizioni di pagamento, Cancellazione e rimborso | button_name, button_location, page_path, link_url | Click |
| phone_click | Custom | `/tour/[slug]` | Tour enquiry | Phone | button_name, button_location, page_path | Click the phone link beside the form |
| form_start | Custom | `/tour/[slug]` | Tour enquiry | Tour enquiry form | form_name, form_location, page_path, tour_name | First field focus or submit attempt |
| generate_lead | Recommended | `/tour/[slug]` | Tour enquiry | Invia la richiesta | form_name, form_location, page_path, tour_name | API confirms the enquiry was saved. One event per successful submit |
| tour_click | Custom | `/tour/[slug]` | Related links | Related tour | tour_name, button_location, page_path, link_url | Click |
| destination_click | Custom | `/tour/[slug]` | Related links | Related destination | destination_name, button_location, page_path, link_url | Click when a related destination is shown |
| form_start | Custom | `/tailor-made` | Tailor made enquiry | Tailor made enquiry form | form_name, form_location, page_path | First field focus or submit attempt |
| generate_lead | Recommended | `/tailor-made` | Tailor made enquiry | Invia la richiesta | form_name, form_location, page_path | Successful submission only |
| button_click | Custom | `/about` | Call to action | CMS call to action | button_name, button_location, page_path, link_url | Click when the About page has a call to action |
| filter_click | Custom | `/diario`, `/category/[category]` | Journal filters | Tutti and each category | filter_name, button_location, page_path, link_url | Click a category filter |
| article_click | Custom | `/diario`, `/category/[category]` | Journal listing | Article card | article_name, button_location, page_path, link_url | Click an article card |
| pagination_click | Custom | `/diario`, `/category/[category]` | Pagination | Precedente / Successiva | button_name, button_location, page_path, link_url | Click when more than one page exists |
| article_click | Custom | `/diario/[slug]` | Article content or related articles | Article link, including Continua a leggere | article_name, button_location, page_path, link_url | Click a link to another article |
| button_click | Custom | `/diario/[slug]` | Call to action | Closing itinerary call to action | button_name, button_location, page_path, link_url | Click |
| filter_click | Custom | `/faq`, `/gruppo-faq/[group]` | FAQ filters | Tutte and each FAQ group | filter_name, button_location, page_path, link_url | Click a group filter |
| button_click | Custom | `/faq`, `/gruppo-faq/[group]` | FAQ | Question | button_name, button_location, page_path | Open or close a question |
| navigation_click | Custom | `/faq` | FAQ answer | Approfondisci, or the CMS link label | button_name, button_location, page_path, link_url | Click a link inside an answer. A link to a destination, tour, experience, or article uses that event instead |
| email_click | Custom | `/faq` | FAQ | Email | button_name, button_location, page_path | Click |
| phone_click | Custom | `/faq` | FAQ | Phone | button_name, button_location, page_path | Click |
| email_click | Custom | `/contact` | Contact offices | Office email | button_name, button_location, page_path | Click an office email. The address is not sent |
| phone_click | Custom | `/contact` | Contact details | Phone | button_name, button_location, page_path | Click |
| email_click | Custom | `/contact` | Contact details | Email | button_name, button_location, page_path | Click |
| button_click | Custom | `/contact` | Social links | Social profile | button_name, button_location, page_path, link_url | Click |
| form_start | Custom | `/contact` | Contact form | Contact form | form_name, form_location, page_path | First field focus or submit attempt. Verified on `/contact` |
| generate_lead | Recommended | `/contact` | Contact form | Invia la richiesta | form_name, form_location, page_path | Successful submission only. Verified: one event, and a second click on the same submit did not add another |
| email_click | Custom | `/privacy`, `/terms`, `/payment-policy`, `/cancellation-policy`, `/travel-information` | Policy | Email, including links inside the CMS text | button_name, button_location, page_path | Click |
| navigation_click | Custom | Policy and CMS pages | Page content | CMS text link or page call to action that is not a content card | button_name, button_location, page_path, link_url | Click. Links to a destination, tour, experience, or article use that content event |
| button_click | Custom | `/404` | Not found | Torna alla home | button_name, button_location, page_path, link_url | Click |
| whatsapp_click | Custom | Any page that contains one | The section that contains the link | WhatsApp | button_name, button_location, page_path | Click a `wa.me` or WhatsApp link. No WhatsApp link is rendered today |

Header and footer links that point at a specific destination, tour, experience, or article stay `navigation_click`, because they are menu actions. The same URL inside a card, related list, or article body uses `destination_click`, `tour_click`, `experience_click`, or `article_click`.

## Forms

| Form | Route | form_name | form_location | form_start | generate_lead |
|---|---|---|---|---|---|
| Newsletter | `/` | Newsletter | Homepage newsletter | First field interaction | Saved subscription |
| Contact | `/contact` | Contact | Contact page | First field interaction | Saved enquiry |
| Tailor made | `/tailor-made` | Tailor made enquiry | Tailor made page | First field interaction | Saved enquiry |
| Tour enquiry | `/tour/[slug]` | Tour enquiry | Tour detail | First field interaction | Saved enquiry, plus `tour_name` |

`generate_lead` runs only after the contact API responds that the enquiry was saved. A missing security check, a validation error, a network error, or a rejected response does not send it. The submit button itself is not a click event, so a failed attempt cannot look like a conversion. Repeating submit on the same form cannot send a second conversion. Starting another request creates a new form, and a later success can send one new conversion. The hidden spam field does not send a conversion.

Existing validation, Turnstile, and the `/api/contact` request are unchanged.

## Not tracked, and why

- There is no Book now button and no separate View details button. The whole card is the link, and the visible card text is Scopri or Scopri il tour.
- There is no floating WhatsApp button and no WhatsApp link in the header, footer, or contact block. `whatsapp_click` is ready if a link is added.
- The current primary menu has no child links, so dropdown rows are not on the page.
- Tour categories are section headings, not filter buttons. There is no on-page tour filter bar.
- Destination, tour, experience, and journal pagination is wired, but each current listing fits on one page, so the previous and next links are not rendered.
- The skip link, the hidden spam field, and the submit button are intentionally not click events.
- Breadcrumb text for the current page is not a link.
- Why Maragià Express, process steps, and policy paragraphs have no control of their own. Links inside them are tracked.

## Verification

Checked in the browser against the local app, with the live WordPress content and the existing GTM container loaded.

- Landing on `/` pushed `gtm.js`, `gtm.dom`, and `gtm.load` only. No extra `page_view`.
- Open menu pushed one `navigation_click` for Apri il menu, location Mobile menu.
- Destinazioni in the mobile menu pushed one `navigation_click` with `link_url` `/destinazioni`, then one `page_view` for `/destinazioni`.
- India filter pushed one `filter_click` with `filter_name` India, then one `page_view` for `/area/india` with title `India | Maragià Express`.
- The Rajasthan card pushed one `destination_click` with `destination_name` Rajasthan, then one `page_view` for `/destinazioni/rajasthan`.
- The tour card Il tour del Maragià pushed one `tour_click` with `link_url` `/tour/maharajas-tour`, then one `page_view` for that tour.
- Footer phone pushed `phone_click` with button name Phone. The number was not in the data layer.
- Footer email pushed `email_click` with button name Email. The address was not in the data layer.
- Instagram pushed `button_click` with the profile URL.
- Torna su pushed `button_click`.
- Contact form focus pushed one `form_start` for Contact / Contact page.
- Submit without the security check showed the existing error and pushed no `generate_lead`.
- A saved response pushed one `generate_lead` and showed the existing thank-you message. The typed name, email, and message were not in the data layer.
- A rejected response after Invia un’altra richiesta added no conversion.
- Two submit calls on the same successful attempt added only one conversion.

`npx tsc --noEmit` completed with no errors.

## Files

- `src/lib/analytics.ts` — data layer helper, click classification, form events, and virtual page views
- `src/components/Analytics.tsx` — listens for route changes and clicks on every page
- `app/layout.tsx` — mounts the listener beside the existing GTM snippet
- `src/components/HomePage.tsx` — newsletter success event
- `src/components/InnerPages.tsx` — contact, tailor-made, and tour enquiry success events
