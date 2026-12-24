# Fairytale campaign analytics (RU / EN / HY)
Existing Umami Cloud site, same public website ID as the portfolio. Umami remains independent; its events contain no identification, email/personal data, raw referrer, hash or arbitrary query collection. DNT/GPC skip tracking. Campaign tags are allow-listed shared labels from the campaign plan.
- Page view + `fairytale_landing`: arrival.
- `fairytale_video_nav`, `fairytale_book_nav`, `fairytale_gift_open`: selections.
- `fairytale_video_started` (autoplay included), `fairytale_video_25/50/75/complete` (actual media ranges watched; complete = 95% coverage), `fairytale_sound_on`.
- `fairytale_book_open`, `fairytale_book_first_spread`, `fairytale_book_halfway` (5 distinct settled visible spreads), `fairytale_book_complete` (all 10 distinct settled visible spreads; ≥95%). `fairytale_examples_view`, `fairytale_letter_open`, `fairytale_prices_view` (legacy video-price visibility); `fairytale_video_price_view` and `fairytale_book_price_view` (each product price ≥50% visible).
- `fairytale_order_{video,book,general}_intent`: opening the corresponding order popup, not an order.
- `fairytale_order_{video,book,general}_{telegram,whatsapp,email}`: primary conversion proxy, measured only if the user selects a channel in the order popup. Contact/outbound clicks and chat-open separately. Prefilled text is never included in analytics.
- `fairytale_order_{video,book,general}_contact`: combined outbound order-channel click for each product (deduplicated across channels per document). No personal info; existing channel events and VK goal are unchanged.
- Language-specific page paths and language switch; only allowed UTM values forwarded on language switch.
- Use exact creative tags, NOT individual recipient or ad-platform click IDs. One event per document; blocked/opt-out browsers excluded. Telegram bot click is not a bot start, sent request or paid order; reconcile real paid orders manually. VK Ads pixel does not use Umami for optimisation; an ad click does not establish a real lead or purchase.

## Telegram order bot
- The order popup's Telegram link opens `@EyeFrameFairytaleBot` with only the allowlisted launch context `ft_<ru|en|hy>_<general|video|book>` and an optional static source category (`_vk`, `_listam`, `_tg`, `_wa`, `_ig`, `_direct`, or `_ref`) mapped from a single exact known campaign source. Unknown/duplicate sources and DNT/GPC omit the source. It does not include editable message text, click IDs, or other personal data. The customer enters the order details in the bot.
- The existing WhatsApp and email links keep the user's edited message locally until the user chooses to open that channel. Personal author contact links outside this popup remain unchanged. Both analytics services continue to measure the outbound Telegram click only, not bot start or submitted order.

## Optional VK Ads measurement
- Pixel ID `3831460` (account code confirmed by owner before publication); official [pixel API](https://www.target.my.com/help/articles/pixel).
- Loaded only on the three exact fairytale paths after explicit Allow in the localised notice. No noscript tracker, so refusing consent or disabling scripts cannot silently trigger the pixel. Browser DNT/GPC overrides consent. Visitors may turn off advertising analytics from the small settings control at the bottom-left of the screen; a loaded SDK is stopped by reloading without activation.
- VK pageview receives the validated page path, exact allowlisted UTM tags and, if present, one bounded three-part numeric `rb_clickid` ([VK click markup documentation](https://www.target.my.com/help/general/sites/click_links)); referrer explicitly empty, hashes excluded. Skip VK entirely for unexpected/duplicate parameters or unsafe incoming referrer. Validated click ID is forwarded between language pages only after consent and never to Umami.
- VK uses browser identifiers/cookies as described in the notice. Do not enable automatic goals that could examine message form fields or outbound links; use only the three explicit JS goal IDs. No child information, order message, destination/contact value or arbitrary URLs in our explicit goals. Vendor script loading is conditional and its network request uses no-referrer.
- `fairytale_video_75`: at least 75% actual played media ranges on this page, not seeking.
- `fairytale_order_intent`: visitor clicks an order CTA and opens the order popup, not an actual request.
- `fairytale_order_contact`: visitor clicks an actual WhatsApp, Telegram or email link inside the order popup, not proof of a sent message or payment.
- Deduplicate each goal within the document; no backfill of events before consent. Use these exact IDs in the VK cabinet, verify each event on the campaign manually. Do not mark them as purchases or completed leads. SDK and network tests intercept all actual tracking and contact destinations.

## VK landing links
Use the current RU price/landing, campaign fairytales-dec24:
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=movie-vk-9x16
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=movie-vk-4x5
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=book-vk-9x16
- https://eyeanton.github.io/new-year/fairytale/?utm_source=vk&utm_medium=cpc&utm_campaign=fairytales-dec24&utm_content=book-vk-4x5
